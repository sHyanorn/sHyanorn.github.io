package main

import "github.com/sHyanorn/matching-engine/book"

const (
	basePrice = 10_000
	seed      = 6443
)

// traders make up the orders that keep the book moving. The same seed gives
// the same commands for the same book: nothing here reads a clock or uses
// floating point, whose rounding differs between processors.
type traders struct {
	state uint64
	// resting is reused from one command to the next.
	resting []book.Order
}

// next is SplitMix64.
func (t *traders) next() uint64 {
	t.state += 0x9e3779b97f4a7c15
	z := t.state
	z = (z ^ z>>30) * 0xbf58476d1ce4e5b9
	z = (z ^ z>>27) * 0x94d049bb133111eb
	return z ^ z>>31
}

func (t *traders) below(n int) int { return int(t.next() >> 33 % uint64(n)) }

// wave is a triangle wave of the given period and height around zero.
func wave(at, period, height int) int {
	x := at % period
	if x > period/2 {
		x = period - x
	}
	return height*4*x/period - height
}

// worth is what the traders think the price should be, in 1/64 of a price
// step: it wanders a few steps either way.
func worth(commands int) int {
	return basePrice*64 + 32 + wave(commands+115, 290, 170) + wave(commands+77, 1310, 90)
}

func (t *traders) size() book.Qty { return book.Qty(3 + t.below(15) + t.below(20)) }

// command makes up the next command for m.
func (t *traders) command(m *market, now int64) book.Command {
	t.resting = m.book.Orders(t.resting[:0])
	bid, ask := m.best(book.Buy), m.best(book.Sell)
	if bid == 0 {
		bid = m.centre
	}
	if ask == 0 {
		ask = m.centre + 1
	}
	target := worth(len(m.log))
	// lean is how far the price sits below what it is worth, in 1/64 steps.
	lean := target - int(bid+ask)*32

	const takes = 20
	cancels := 30 + (len(t.resting)-wanted)/2
	roll := t.below(100)
	switch {
	case roll < takes:
		side := book.Sell
		if t.below(256) < 128+min(max(lean, -80), 80) {
			side = book.Buy
		}
		qty := t.size()
		if t.below(9) == 0 {
			qty += book.Qty(30 + t.below(50))
		}
		return book.Command{
			Kind: book.CommandNewOrder, OrderID: m.nextID, Side: side,
			Type: book.Market, TIF: book.IOC, Qty: qty, Timestamp: now,
		}
	case roll < takes+cancels:
		if id := t.leaving(m, lean); id != 0 {
			return book.Command{Kind: book.CommandCancel, OrderID: id, Timestamp: now}
		}
	}

	// A gap between the sides closes from the one the price leans to.
	side, price := book.Side(1+t.below(2)), book.Price(t.near())
	if ask-bid > 1 && t.below(100) < 75 {
		side, price = book.Buy, -1
		if lean < 0 {
			side = book.Sell
		}
	}
	if side == book.Buy {
		price = bid - price
	} else {
		price = ask + price
	}
	return book.Command{
		Kind: book.CommandNewOrder, OrderID: m.nextID, Side: side,
		Type: book.Limit, TIF: book.GTC, Price: price, Qty: t.size(), Timestamp: now,
	}
}

// near is a distance from the best price: half of the orders join the first two
// prices, and the rest spread over the page.
func (t *traders) near() int {
	if t.below(2) == 0 {
		return t.below(2)
	}
	return t.below(11)
}

// wanted is the number of resting orders the traders keep the book near.
const wanted = 130

// leaving picks the resting order of a made-up trader to cancel: one far from
// the price first, then often one the price is moving against, else any.
func (t *traders) leaving(m *market, lean int) book.OrderID {
	pick := func(wants func(o *book.Order) bool) book.OrderID {
		var id book.OrderID
		n := 0
		for i := range t.resting {
			o := &t.resting[i]
			if o.Owner != 0 || !wants(o) {
				continue
			}
			n++
			if t.below(n) == 0 {
				id = o.ID
			}
		}
		return id
	}
	if id := pick(func(o *book.Order) bool {
		return o.Price > m.centre+shown+2 || o.Price < m.centre-shown-1
	}); id != 0 {
		return id
	}
	if t.below(100) < 45 && (lean > 40 || lean < -40) {
		best, side := m.best(book.Sell), book.Sell
		if lean < 0 {
			best, side = m.best(book.Buy), book.Buy
		}
		if id := pick(func(o *book.Order) bool { return o.Side == side && o.Price == best }); id != 0 {
			return id
		}
	}
	// Then one from a crowded level, so that no wall builds up.
	crowded := map[book.Price]int{}
	for i := range t.resting {
		crowded[t.resting[i].Price]++
	}
	if id := pick(func(o *book.Order) bool { return crowded[o.Price] > 8 }); id != 0 {
		return id
	}
	return pick(func(*book.Order) bool { return true })
}

// wait is the time to the next command in milliseconds, 160 on average.
func (t *traders) wait() int32 { return int32(60 + t.below(100) + t.below(100)) }

// open fills a book with the commands that came before the visitor.
func open() (*market, *traders) {
	m := newMarket(make([]book.Command, 0, logLimit))
	t := &traders{state: seed}
	for i := range int64(openingCommands) {
		m.send(t.command(m, i*160_000_000))
	}
	return m, t
}
