//go:build !js

package main

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"os"
	"unsafe"

	"github.com/sHyanorn/matching-engine/book"
)

// Usage: go run . opening > ../../src/live/opening.json
//
//	go run . replay < log.bin
//
// Both print a frame as a JSON array.
func main() {
	log.SetFlags(0)
	if len(os.Args) != 2 {
		log.Fatal("usage: book opening | book replay < log.bin")
	}
	var m *market
	switch os.Args[1] {
	case "opening":
		m, _ = open()
	case "replay":
		raw, err := io.ReadAll(os.Stdin)
		if err != nil {
			log.Fatal(err)
		}
		size := int(unsafe.Sizeof(book.Command{}))
		if len(raw) == 0 || len(raw)%size != 0 {
			log.Fatalf("log of %d bytes: want a multiple of %d", len(raw), size)
		}
		m = newMarket(nil)
		for i := 0; i < len(raw); i += size {
			var c book.Command
			copy(unsafe.Slice((*byte)(unsafe.Pointer(&c)), size), raw[i:])
			m.send(c)
			if err := m.book.CheckInvariants(); err != nil {
				log.Fatalf("command %d: %v", i/size, err)
			}
		}
	default:
		log.Fatalf("unknown command %q", os.Args[1])
	}
	text, err := json.Marshal(m.frame(nil, 0))
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(text))
}
