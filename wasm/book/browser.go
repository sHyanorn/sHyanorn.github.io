//go:build js

package main

import (
	"unsafe"

	"github.com/sHyanorn/matching-engine/book"
)

// The page's worker calls these. Times are in milliseconds, which the log
// keeps as nanoseconds.
var (
	live     *market
	crowd    *traders
	rebuilt  *market    // the one a replay is filling
	replayed *book.Book // the last book a timed replay built
	out      = make([]int32, 0, frameCap)
	events   []book.Event

	flooded *book.Book
	flood   traders
	trades  int32
)

func ns(ms float64) int64 { return int64(ms * 1e6) }

//go:wasmexport start
func start() { live, crowd = open() }

// step sends one made-up command and returns the wait before the next, or 0
// once the log is full.
//
//go:wasmexport step
func step(now float64) int32 {
	if !live.send(crowd.command(live, ns(now))) {
		return 0
	}
	return crowd.wait()
}

//go:wasmexport place
func place(side, price, qty int32, now float64) int32 {
	if !live.place(book.Side(side), book.Price(price), book.Qty(qty), ns(now)) {
		return 0
	}
	return 1
}

//go:wasmexport cancel
func cancel(id int32, now float64) {
	live.send(book.Command{Kind: book.CommandCancel, OrderID: book.OrderID(id), Timestamp: ns(now)})
}

// frame writes what the page shows, with the commands from number from on,
// and returns where it is.
//
//go:wasmexport frame
func frame(from int32) unsafe.Pointer {
	m := live
	if rebuilt != nil {
		m = rebuilt
	}
	out = m.frame(out[:0], int(from))
	return unsafe.Pointer(unsafe.SliceData(out))
}

// crash throws the book away, and all that the page knew of it. The log
// stays, as it would on the engine's disk.
//
//go:wasmexport crash
func crash() {
	log := live.log
	live = newMarket(log)
	rebuilt = newMarket(log[:0:0])
}

// replay applies the whole log to a new book.
//
//go:wasmexport replay
func replay() {
	replayed = book.New()
	for i := range live.log {
		events = replayed.Apply(live.log[i], events[:0])
	}
}

//go:wasmexport replayedHash
func replayedHash() int64 { return int64(hash(replayed)) }

// rebuild replays the log up to command number to in the book on the page,
// which takes the place of the lost one at the end.
//
//go:wasmexport rebuild
func rebuild(to int32) {
	for i := len(rebuilt.log); i < int(to); i++ {
		rebuilt.do(live.log[i])
		rebuilt.log = live.log[:i+1]
	}
	if int(to) == len(live.log) {
		rebuilt.log = live.log
		live, rebuilt = rebuilt, nil
	}
}

// send puts n made-up limit orders, within ten steps of one price, through a
// second book and returns the trades since the first.
//
//go:wasmexport send
func send(n int32) int32 {
	if flooded == nil {
		flooded, flood = book.New(), traders{state: seed}
	}
	first := book.OrderID(flooded.LastSeq() + 1)
	for i := range book.OrderID(n) {
		r := flood.next()
		events = flooded.Apply(book.Command{
			Kind: book.CommandNewOrder, OrderID: first + i, Side: book.Side(1 + r&1),
			Type: book.Limit, TIF: book.GTC,
			Price: basePrice - 10 + book.Price(r>>1%21), Qty: 1 + book.Qty(r>>8%100),
			Timestamp: int64(first + i),
		}, events[:0])
		for j := range events {
			if events[j].Kind == book.EventTrade {
				trades++
			}
		}
	}
	return trades
}

// logged is where the log is. The page never asks: it is for the test that
// replays the log outside the browser.
//
//go:wasmexport logged
func logged() unsafe.Pointer { return unsafe.Pointer(unsafe.SliceData(live.log)) }

func main() { select {} }
