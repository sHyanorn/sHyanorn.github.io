// Command search runs vecindex in a browser tab for the home page's first
// screen (docs/DECISIONS.md D025). It sets one object on the worker's global
// scope and waits for calls.
//
// Rows are points of the plane, or word vectors scaled to unit length, and
// both are compared by squared distance, which on unit vectors orders rows as
// the cosine does.
package main

import (
	"runtime/debug"
	"syscall/js"
	"time"
	"unsafe"

	"github.com/sHyanorn/vecindex/hnsw"
	"github.com/sHyanorn/vecindex/vec"
)

// nearest is how many rows an answer holds.
const nearest = 10

var (
	rows []float32
	dim  int
	x    *hnsw.Index
	// query is compared with every row but self, the row it was taken from,
	// or -1.
	query []float32
	self  int32
	ef    int
	// trail holds the rows a search looked at, each once, in order; seen[i] is
	// the number of the last search that looked at row i.
	trail []int32
	seen  []uint32
	round uint32
)

func dist(row int32) float32 {
	at := int(row) * dim
	return vec.L2Sq32(query, rows[at:at+dim])
}

func skip(row int32) bool { return row == self }

// look searches once and keeps the trail.
func look() []vec.Hit {
	round++
	trail = trail[:0]
	hits := x.SearchFunc(func(row int32) float32 {
		if seen[row] != round {
			seen[row] = round
			trail = append(trail, row)
		}
		return dist(row)
	}, ef, skip)
	return hits[:min(nearest, len(hits))]
}

// all compares the query with every row and returns the distances of the
// nearest ones in increasing order.
func all() [nearest]float32 {
	var top [nearest]float32
	for i := range top {
		top[i] = 1e30
	}
	for row := range int32(len(rows) / dim) {
		if skip(row) {
			continue
		}
		d := dist(row)
		if d >= top[nearest-1] {
			continue
		}
		at := nearest - 1
		for ; at > 0 && top[at-1] > d; at-- {
			top[at] = top[at-1]
		}
		top[at] = d
	}
	return top
}

// each returns how long one call of f takes, in nanoseconds. Browsers round
// their clock to as much as a millisecond, so it calls f until atLeast has
// passed and divides.
func each(f func(), atLeast time.Duration) int32 {
	for n := 1; ; n *= 2 {
		start := time.Now()
		for range n {
			f()
		}
		if took := time.Since(start); took >= atLeast {
			return int32(took / time.Duration(n))
		}
	}
}

func bytesOf[T any](s []T) []byte {
	if len(s) == 0 {
		return nil
	}
	return unsafe.Slice((*byte)(unsafe.Pointer(&s[0])), len(s)*int(unsafe.Sizeof(s[0])))
}

// start takes the rows as the bytes of float32 values, the values in a row,
// ef, whether to scale the rows to unit length, and either a graph that
// WriteAligned wrote over them or M and efConstruction to build one with. It
// returns an error's text or null.
func start(_ js.Value, args []js.Value) any {
	rows = make([]float32, args[0].Length()/4)
	js.CopyBytesToGo(bytesOf(rows), args[0])
	dim = args[1].Int()
	ef = args[2].Int()
	if args[3].Bool() {
		if err := vec.Normalize(rows, dim); err != nil {
			return err.Error()
		}
	}
	var err error
	if graph := args[4]; !graph.IsNull() {
		// View reads the graph in place, as int32 values.
		buf := bytesOf(make([]int32, (graph.Length()+3)/4))[:graph.Length()]
		js.CopyBytesToGo(buf, graph)
		x, err = hnsw.View(buf, rows, dim)
	} else {
		x, err = hnsw.Build(rows, dim, hnsw.Config{
			M:              args[5].Int(),
			EfConstruction: args[6].Int(),
			Seed:           1,
			Workers:        1,
			Metric:         hnsw.L2,
		})
	}
	if err != nil {
		return err.Error()
	}
	query = make([]float32, dim)
	self = -1
	seen = make([]uint32, x.Len())
	return nil
}

// at sets the query to a point of the plane.
func at(_ js.Value, args []js.Value) any {
	query[0], query[1] = float32(args[0].Float()), float32(args[1].Float())
	return nil
}

// like sets the query to a row, which the answer then leaves out.
func like(_ js.Value, args []js.Value) any {
	self = int32(args[0].Int())
	copy(query, rows[int(self)*dim:])
	return nil
}

// search answers the query into the bytes of an Int32Array: the nearest rows,
// nearest first, then the trail. It returns the trail's length.
func search(_ js.Value, args []js.Value) any {
	hits := look()
	out := make([]int32, nearest, nearest+len(trail))
	for i := range out {
		out[i] = -1
	}
	for i, h := range hits {
		out[i] = h.ID
	}
	js.CopyBytesToJS(args[0], bytesOf(append(out, trail...)))
	return len(trail)
}

// measure times the query's search and the same comparison with every row,
// for at least the given milliseconds each, and counts the rows that the
// search missed: those of its answer farther than the last true one. It
// writes the two times in nanoseconds and the count as an Int32Array's bytes.
func measure(_ js.Value, args []js.Value) any {
	atLeast := time.Duration(args[1].Float() * float64(time.Millisecond))
	out := []int32{
		each(func() { x.SearchFunc(dist, ef, skip) }, atLeast),
		each(func() { all() }, atLeast),
		nearest,
	}
	last := all()[nearest-1]
	for _, h := range look() {
		if dist(h.ID) <= last {
			out[2]--
		}
	}
	js.CopyBytesToJS(args[0], bytesOf(out))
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
		"start":   js.FuncOf(start),
		"at":      js.FuncOf(at),
		"like":    js.FuncOf(like),
		"search":  js.FuncOf(search),
		"measure": js.FuncOf(measure),
	})
	select {}
}
