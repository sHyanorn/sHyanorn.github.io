// Command book runs the matching core of matching-engine behind the demo on
// its project page. Built for the browser it exports the functions in
// browser.go; built for the machine it writes the page's opening state and
// replays a log taken from a browser (native.go).
package main

import (
	"unsafe"

	"github.com/sHyanorn/matching-engine/book"
)

const (
	// visitor owns the visitor's orders. Made-up traders place theirs for
	// nobody (0), so they trade with one another.
	visitor = 1

	// openingCommands is how much of the log is there when the page opens.
	openingCommands = 4096
	// logLimit ends a book left open: about three hours at the traders' pace.
	logLimit = 1 << 16

	// shown is the number of prices on each side of the page's book.
	shown = 10

	tapeLen = 8
	mineLen = 24
)

// order is the life of one of the visitor's orders, as the events told it.
type order struct {
	id         book.OrderID
	side       book.Side
	kind       book.OrderType
	price      book.Price
	qty, done  book.Qty
	left       book.Qty // resting, or what was canceled
	lowest     book.Price
	highest    book.Price
	state      int32
	reason     book.Reason
	place, of  int32 // in the queue, from 1, filled in by frame
	before     book.Qty
	hasResting bool
}

const (
	stateResting = 1 + iota
	stateTraded
	stateCanceled
	stateRejected
)

type trade struct {
	seq   uint64
	price book.Price
	qty   book.Qty
	taker book.Side
	own   bool
}

// market is the book and what the page shows around it. Everything in it
// follows from the log, so replaying the log rebuilds all of it.
type market struct {
	book   *book.Book
	log    []book.Command
	nextID book.OrderID
	// centre is the highest price of the buyers' rows; the sellers' rows
	// start one above it. It moves only when the best prices force it to.
	centre book.Price
	tape   []trade // newest last
	mine   []order // oldest first
	events []book.Event
}

func newMarket(log []book.Command) *market {
	return &market{book: book.New(), log: log, nextID: 1, centre: basePrice}
}

// do applies c and follows its events. It does not log.
func (m *market) do(c book.Command) {
	if c.Kind == book.CommandNewOrder {
		m.nextID = c.OrderID + 1
		if c.Owner == visitor {
			if len(m.mine) == mineLen {
				m.forget()
			}
			m.mine = append(m.mine, order{id: c.OrderID, side: c.Side, kind: c.Type, price: c.Price, qty: c.Qty})
		}
	}
	m.events = m.book.Apply(c, m.events[:0])
	for i := range m.events {
		m.follow(&m.events[i])
	}
	if bid := m.best(book.Buy); bid > m.centre {
		m.centre = bid
	}
	if ask := m.best(book.Sell); ask != 0 && ask <= m.centre {
		m.centre = ask - 1
	}
}

// send logs c, then applies it, in the real engine's order.
func (m *market) send(c book.Command) bool {
	if len(m.log) == logLimit {
		return false
	}
	m.log = append(m.log, c)
	m.do(c)
	return true
}

// forget drops the oldest of the visitor's orders that has left the book, or
// the oldest of all.
func (m *market) forget() {
	at := 0
	for i := range m.mine {
		if m.mine[i].state != stateResting {
			at = i
			break
		}
	}
	m.mine = append(m.mine[:at], m.mine[at+1:]...)
}

func (m *market) own(id book.OrderID) *order {
	for i := range m.mine {
		if m.mine[i].id == id {
			return &m.mine[i]
		}
	}
	return nil
}

func (o *order) traded(e *book.Event) {
	o.done += e.Qty
	if o.lowest == 0 || e.Price < o.lowest {
		o.lowest = e.Price
	}
	o.highest = max(o.highest, e.Price)
	if o.hasResting {
		o.left -= e.Qty
	}
	if o.done == o.qty {
		o.state = stateTraded
	}
}

func (m *market) follow(e *book.Event) {
	taker := m.own(e.OrderID)
	switch e.Kind {
	case book.EventTrade:
		maker := m.own(e.MakerID)
		if taker != nil {
			taker.traded(e)
		}
		if maker != nil {
			maker.traded(e)
		}
		if len(m.tape) == tapeLen {
			m.tape = append(m.tape[:0], m.tape[1:]...)
		}
		m.tape = append(m.tape, trade{e.Seq, e.Price, e.Qty, e.Side, taker != nil || maker != nil})
	case book.EventRested:
		if taker != nil {
			taker.state, taker.left, taker.hasResting = stateResting, e.Qty, true
		}
	case book.EventCanceled:
		if taker != nil {
			taker.state, taker.left, taker.reason = stateCanceled, e.Qty, e.Reason
		}
	case book.EventRejected:
		// A cancel that comes too late is rejected too, and changes nothing.
		if taker != nil && taker.state == 0 {
			taker.state, taker.reason = stateRejected, e.Reason
		}
	}
}

func (m *market) best(s book.Side) book.Price {
	var one [1]book.Level
	for _, l := range m.book.Depth(s, 1, one[:0]) {
		return l.Price
	}
	return 0
}

// hash is FNV-1a over every field of every resting order, in the order the
// book holds them, and the number of its last event.
func hash(b *book.Book) uint64 {
	h := uint64(14695981039346656037)
	add := func(v uint64) {
		for range 8 {
			h = (h ^ v&0xff) * 1099511628211
			v >>= 8
		}
	}
	for _, o := range b.Orders(nil) {
		add(uint64(o.ID))
		add(uint64(o.Side) | uint64(o.Type)<<8 | uint64(o.TIF)<<16 | uint64(o.Owner)<<32)
		add(uint64(o.Price))
		add(uint64(o.Qty))
		add(uint64(o.Filled))
		add(uint64(o.Remaining))
		add(uint64(o.Timestamp))
		add(o.RestedSeq)
	}
	add(b.LastSeq())
	return h
}

// A frame is what the page draws, as 32-bit integers: the header, then the
// price levels, the orders, the trades, the visitor's orders and the
// commands the page has not seen yet. src/live/frame.ts reads it.
const (
	headerLen = 12
	frameCap  = 1 << 17
)

func (m *market) frame(out []int32, from int) []int32 {
	var levels [2 * shown]book.Level
	sides := [2]book.Side{book.Buy, book.Sell}
	var resting []book.Order
	resting = m.book.Orders(resting)

	out = append(out, make([]int32, headerLen)...)
	nLevels, nOrders := 0, 0
	for _, s := range sides {
		for _, l := range m.book.Depth(s, shown, levels[:0]) {
			if m.onPage(s, l.Price) {
				out = append(out, int32(s), int32(l.Price), int32(l.Qty), int32(l.Orders))
				nLevels++
			}
		}
	}
	for i := range m.mine {
		m.mine[i].place, m.mine[i].of, m.mine[i].before = 0, 0, 0
	}
	var place int32
	var before, total book.Qty
	for i, o := range resting {
		if i == 0 || o.Price != resting[i-1].Price || o.Side != resting[i-1].Side {
			place, before = 0, 0
		}
		place++
		total += o.Remaining
		if o.Owner == visitor {
			if mine := m.own(o.ID); mine != nil {
				mine.place, mine.before = place, before
			}
		}
		before += o.Remaining
		if m.onPage(o.Side, o.Price) {
			own := int32(0)
			if o.Owner == visitor {
				own = 1
			}
			out = append(out, int32(o.ID), int32(o.Price), int32(o.Remaining), own)
			nOrders++
		}
	}
	for _, t := range m.tape {
		own := int32(0)
		if t.own {
			own = 1
		}
		out = append(out, int32(t.seq), int32(t.price), int32(t.qty), int32(t.taker), own)
	}
	for _, o := range m.mine {
		out = append(out, int32(o.id), int32(o.side), int32(o.kind), int32(o.price), int32(o.qty),
			int32(o.done), int32(o.left), o.state, int32(o.reason), int32(o.lowest), int32(o.highest),
			o.place, int32(o.before))
	}
	nCommands := 0
	for _, c := range m.log[min(from, len(m.log)):] {
		own := int32(0)
		if c.Owner == visitor {
			own = 1
		}
		out = append(out, int32(c.Qty)<<1|own)
		nCommands++
	}
	h := hash(m.book)
	copy(out, []int32{
		int32(len(out)), int32(m.centre), int32(len(resting)), int32(total), int32(len(m.log)),
		int32(nLevels), int32(nOrders), int32(len(m.tape)), int32(len(m.mine)), int32(nCommands),
		int32(h >> 32), int32(h),
	})
	return out
}

func (m *market) onPage(s book.Side, p book.Price) bool {
	if s == book.Buy {
		return p > m.centre-shown
	}
	return p <= m.centre+shown
}

// place is a new order of the visitor's. A market order takes what is there
// and cancels the rest; a limit order waits.
func (m *market) place(side book.Side, price book.Price, qty book.Qty, now int64) bool {
	c := book.Command{
		Kind: book.CommandNewOrder, OrderID: m.nextID, Owner: visitor, Side: side,
		Type: book.Limit, TIF: book.GTC, Price: price, Qty: qty, Timestamp: now,
	}
	if price == 0 {
		c.Type, c.TIF = book.Market, book.IOC
	}
	return m.send(c)
}

// bytes is the log as it lies in memory, which is the same in the browser
// and on amd64.
func bytes(log []book.Command) []byte {
	if len(log) == 0 {
		return nil
	}
	return unsafe.Slice((*byte)(unsafe.Pointer(&log[0])), uintptr(len(log))*unsafe.Sizeof(log[0]))
}
