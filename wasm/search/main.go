//go:build js

// Command search runs package field in a browser tab. It sets one object on
// the worker's global scope and waits for calls.
package main

import (
	"runtime/debug"
	"syscall/js"
	"time"
	"unsafe"

	"github.com/sHyanorn/shyanorn.github.io/wasm/search/field"
)

var f *field.Field

// bytesOf views a slice as the bytes that a typed array holds.
func bytesOf[T float32 | int32](s []T) []byte {
	if len(s) == 0 {
		return nil
	}
	return unsafe.Slice((*byte)(unsafe.Pointer(&s[0])), len(s)*4)
}

// build takes the points as the bytes of a Float32Array, M, efConstruction and
// ef, and returns an error's text or null.
func build(_ js.Value, args []js.Value) any {
	points := make([]float32, args[0].Length()/4)
	js.CopyBytesToGo(bytesOf(points), args[0])
	var err error
	if f, err = field.New(points, args[1].Int(), args[2].Int(), args[3].Int()); err != nil {
		return err.Error()
	}
	return nil
}

// search moves the query to x and y and writes the nearest points, nearest
// first, then the trail, as the bytes of an Int32Array. It returns the
// trail's length.
func search(_ js.Value, args []js.Value) any {
	f.At(float32(args[0].Float()), float32(args[1].Float()))
	nearest, trail := f.Look()
	out := make([]int32, 0, field.Nearest+len(trail))
	for _, h := range nearest {
		out = append(out, h.ID)
	}
	js.CopyBytesToJS(args[2], bytesOf(append(out, trail...)))
	return len(trail)
}

// measure times the query's search and the same comparison with every point,
// for at least the given milliseconds each, and counts what the search
// missed. It writes two times in nanoseconds and the count as the bytes of an
// Int32Array.
func measure(_ js.Value, args []js.Value) any {
	atLeast := time.Duration(args[1].Float() * float64(time.Millisecond))
	nearest, _ := f.Look()
	js.CopyBytesToJS(args[0], bytesOf([]int32{
		int32(field.Each(func() { f.Search() }, atLeast)),
		int32(field.Each(func() { f.All() }, atLeast)),
		int32(f.Missed(nearest)),
	}))
	return nil
}

// version is the version of vecindex that this program was built with.
func version() string {
	if info, ok := debug.ReadBuildInfo(); ok {
		for _, m := range info.Deps {
			if m.Path == "github.com/sHyanorn/vecindex" {
				return m.Version
			}
		}
	}
	return ""
}

func main() {
	js.Global().Set("vecindex", map[string]any{
		"version": version(),
		"build":   js.FuncOf(build),
		"search":  js.FuncOf(search),
		"measure": js.FuncOf(measure),
	})
	select {}
}
