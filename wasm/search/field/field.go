// Package field searches points of the plane with vecindex, for the home
// page's first screen (docs/DECISIONS.md D025).
package field

import (
	"math"
	"time"

	"github.com/sHyanorn/vecindex/hnsw"
	"github.com/sHyanorn/vecindex/vec"
)

// Nearest is how many points an answer holds.
const Nearest = 10

// dim is the number of values in a point.
const dim = 2

// Field is a graph over points, and the query it is asked.
type Field struct {
	points []float32
	// pairs holds the same points for All.
	pairs [][dim]float32
	graph *hnsw.Index
	ef    int
	query [dim]float32
	// trail holds the points that the last Look looked at, each once, in
	// order; seen[i] is the number of the last Look that looked at point i.
	trail []int32
	seen  []uint32
	round uint32
}

// New builds the graph over points, x and y in turn.
func New(points []float32, m, efConstruction, ef int) (*Field, error) {
	graph, err := hnsw.Build(points, dim, hnsw.Config{
		M: m, EfConstruction: efConstruction, Seed: 1, Workers: 1, Metric: hnsw.L2,
	})
	if err != nil {
		return nil, err
	}
	pairs := make([][dim]float32, graph.Len())
	for i := range pairs {
		pairs[i] = [dim]float32(points[i*dim:])
	}
	return &Field{points: points, pairs: pairs, graph: graph, ef: ef, seen: make([]uint32, graph.Len())}, nil
}

// At moves the query.
func (f *Field) At(x, y float32) { f.query = [dim]float32{x, y} }

// dist is the squared distance from the query to a point, as the library
// computes it for the search.
func (f *Field) dist(i int32) float32 {
	at := int(i) * dim
	return vec.L2Sq32(f.query[:], f.points[at:at+dim])
}

// Search is the search alone, for timing.
func (f *Field) Search() []vec.Hit { return f.graph.SearchFunc(f.dist, f.ef, nil) }

// Look searches, and returns the nearest points, nearest first, and the trail,
// which the next Look overwrites.
func (f *Field) Look() (nearest []vec.Hit, trail []int32) {
	f.round++
	f.trail = f.trail[:0]
	hits := f.graph.SearchFunc(func(i int32) float32 {
		if f.seen[i] != f.round {
			f.seen[i] = f.round
			f.trail = append(f.trail, i)
		}
		return f.dist(i)
	}, f.ef, nil)
	return hits[:min(Nearest, len(hits))], f.trail
}

// All compares the query with every point and returns the nearest ones, nearest
// first, ties to the lower ID, scored as the search scores them. It is what the
// search's time stands beside, so it is the fastest loop found for points of
// two values (docs/DECISIONS.md D025): no calls, and one look at four points
// for whether any is nearer than the last of the ten.
func (f *Field) All() [Nearest]vec.Hit {
	x, y := f.query[0], f.query[1]
	var ids [Nearest]int32
	var top [Nearest]float32
	for i := range top {
		top[i] = math.MaxFloat32
	}
	last := top[Nearest-1]
	for i := 0; i < len(f.pairs); i += 4 {
		if i+4 <= len(f.pairs) {
			q := (*[4][dim]float32)(f.pairs[i:])
			x0, y0, x1, y1 := q[0][0]-x, q[0][1]-y, q[1][0]-x, q[1][1]-y
			x2, y2, x3, y3 := q[2][0]-x, q[2][1]-y, q[3][0]-x, q[3][1]-y
			if x0*x0+y0*y0 >= last && x1*x1+y1*y1 >= last && x2*x2+y2*y2 >= last && x3*x3+y3*y3 >= last {
				continue
			}
		}
		for j := i; j < min(i+4, len(f.pairs)); j++ {
			dx, dy := f.pairs[j][0]-x, f.pairs[j][1]-y
			d := dx*dx + dy*dy
			if d >= last {
				continue
			}
			at := Nearest - 1
			for ; at > 0 && top[at-1] > d; at-- {
				top[at], ids[at] = top[at-1], ids[at-1]
			}
			top[at], ids[at] = d, int32(j)
			last = top[Nearest-1]
		}
	}
	var nearest [Nearest]vec.Hit
	for i := range nearest {
		nearest[i] = vec.Hit{ID: ids[i], Score: -float64(top[i])}
	}
	return nearest
}

// Missed counts the true nearest points that an answer does not hold: the
// places it leaves empty or gives to a point farther than the last true one.
func (f *Field) Missed(nearest []vec.Hit) int {
	last := f.All()[Nearest-1]
	missed := Nearest
	for _, h := range nearest {
		if -float64(f.dist(h.ID)) >= last.Score {
			missed--
		}
	}
	return missed
}

// Each returns how long one call of fn takes. Browsers round their clock to as
// much as a millisecond, so it calls fn until atLeast has passed and divides.
func Each(fn func(), atLeast time.Duration) time.Duration {
	for n := 1; ; n *= 2 {
		start := time.Now()
		for range n {
			fn()
		}
		if took := time.Since(start); took >= atLeast {
			return took / time.Duration(n)
		}
	}
}
