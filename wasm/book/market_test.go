package main

import (
	"encoding/json"
	"os"
	"slices"
	"testing"

	"github.com/sHyanorn/matching-engine/book"
)

// play sends n made-up commands, with one of the visitor's now and then.
func play(m *market, t *traders, n int) {
	for i := range n {
		now := int64(openingCommands+i) * 160_000_000
		switch {
		case i%40 == 7:
			m.place(book.Side(1+i/40%2), m.centre+book.Price(i/40%7)-3, 50, now)
		case i%200 == 33:
			m.place(book.Side(1+i/200%2), 0, 100, now)
		case i%90 == 60:
			for _, o := range m.mine {
				if o.state == stateResting {
					m.send(book.Command{Kind: book.CommandCancel, OrderID: o.id, Timestamp: now})
					break
				}
			}
		default:
			m.send(t.command(m, now))
		}
	}
}

func TestReplayRebuildsEverythingOnThePage(t *testing.T) {
	m, crowd := open()
	play(m, crowd, 5000)
	again := newMarket(nil)
	for _, c := range m.log {
		again.send(c)
	}
	if hash(again.book) != hash(m.book) {
		t.Error("replaying the log gives another book")
	}
	if !slices.Equal(again.frame(nil, 0), m.frame(nil, 0)) {
		t.Error("replaying the log gives another frame")
	}
}

func TestBookStaysSoundAndOnThePage(t *testing.T) {
	m, crowd := open()
	for range 200 {
		play(m, crowd, 25)
		if err := m.book.CheckInvariants(); err != nil {
			t.Fatal(err)
		}
		bid, ask := m.best(book.Buy), m.best(book.Sell)
		if bid > m.centre || ask <= m.centre {
			t.Fatalf("centre %d outside the best prices %d and %d", m.centre, bid, ask)
		}
	}
}

func TestOwnOrderFollowsItsEvents(t *testing.T) {
	m := newMarket(nil)
	sell := func(price book.Price, qty book.Qty) {
		m.send(book.Command{Kind: book.CommandNewOrder, OrderID: m.nextID, Side: book.Sell, Type: book.Limit, TIF: book.GTC, Price: price, Qty: qty})
	}
	sell(101, 5)
	sell(102, 10)
	m.place(book.Buy, 102, 20, 0) // takes both, 5 left at 102
	m.place(book.Buy, 102, 7, 0)  // second in the queue
	m.frame(nil, 0)
	first, second := m.mine[0], m.mine[1]
	if first.done != 15 || first.left != 5 || first.lowest != 101 || first.highest != 102 || first.place != 1 {
		t.Errorf("first: %+v", first)
	}
	if second.done != 0 || second.left != 7 || second.place != 2 {
		t.Errorf("second: %+v", second)
	}
	sell(102, 8)
	m.place(book.Sell, 102, 9, 0) // meets the visitor's own order
	m.frame(nil, 0)
	first, second = m.mine[0], m.mine[1]
	if first.state != stateTraded || second.done != 3 || second.left != 4 || second.place != 1 {
		t.Errorf("after the trade: %+v %+v", first, second)
	}
	if own := m.mine[2]; own.state != stateCanceled || own.reason != book.ReasonSelfTrade || own.left != 9 {
		t.Errorf("against itself: %+v", own)
	}
	m.place(book.Sell, 0, 9, 0)
	if own := m.mine[3]; own.state != stateCanceled || own.price != 0 {
		t.Errorf("market order: %+v", own)
	}
}

func TestLogEnds(t *testing.T) {
	m, crowd := open()
	for m.send(crowd.command(m, 0)) {
	}
	if len(m.log) != logLimit || cap(m.log) != logLimit {
		t.Errorf("log of %d commands, room for %d", len(m.log), cap(m.log))
	}
	if m.place(book.Buy, 1, 1, 0) {
		t.Error("an order was taken after the end of the log")
	}
}

func TestPageOpensOnThisBook(t *testing.T) {
	raw, err := os.ReadFile("../../src/live/opening.json")
	if err != nil {
		t.Fatal(err)
	}
	var page []int32
	if err := json.Unmarshal(raw, &page); err != nil {
		t.Fatal(err)
	}
	m, _ := open()
	if !slices.Equal(page, m.frame(nil, 0)) {
		t.Error("src/live/opening.json is out of date: go run . opening > ../../src/live/opening.json")
	}
}

func TestOrdersThatRestAreNeverForgotten(t *testing.T) {
	m := newMarket(nil)
	place := func(price book.Price) { m.place(book.Buy, price, 1, 0) }
	for range 5 {
		place(0) // nobody sells: canceled at once
	}
	for i := range book.Price(3 * mineLen) {
		place(100 + i%7)
	}
	if len(m.mine) != 3*mineLen {
		t.Fatalf("%d orders remembered, want the %d that rest", len(m.mine), 3*mineLen)
	}
	for _, o := range m.mine {
		if _, rests := m.book.Order(o.id); !rests {
			t.Errorf("order %d is remembered and does not rest", o.id)
		}
	}
	for _, o := range slices.Clone(m.mine) {
		m.send(book.Command{Kind: book.CommandCancel, OrderID: o.id})
	}
	place(0)
	if len(m.mine) != mineLen {
		t.Errorf("%d orders remembered once all are over, want %d", len(m.mine), mineLen)
	}
}
