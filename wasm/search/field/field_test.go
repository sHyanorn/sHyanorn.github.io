package field

import (
	"math/rand/v2"
	"slices"
	"testing"
	"time"

	"github.com/sHyanorn/vecindex/vec"
)

// scattered returns a field over n points drawn from a seed, half of them in
// one corner, and the generator for queries.
func scattered(t *testing.T, n int) (*Field, *rand.Rand) {
	t.Helper()
	r := rand.New(rand.NewPCG(1, 2))
	points := make([]float32, 2*n)
	for i := range points {
		points[i] = r.Float32() * 1000
		if i < n {
			points[i] /= 10
		}
	}
	f, err := New(points, 8, 60, 24)
	if err != nil {
		t.Fatal(err)
	}
	return f, r
}

// sorted returns the squared distances from the query to all points, nearest
// first, computed here and not by the package.
func sorted(f *Field) []float32 {
	var all []float32
	for i := 0; i < len(f.points); i += 2 {
		dx, dy := f.points[i]-f.query[0], f.points[i+1]-f.query[1]
		all = append(all, dx*dx+dy*dy)
	}
	slices.Sort(all)
	return all
}

func TestAllFindsTheNearest(t *testing.T) {
	f, r := scattered(t, 2000)
	for range 50 {
		f.At(r.Float32()*1000, r.Float32()*1000)
		if got, want := f.All(), sorted(f)[:Nearest]; !slices.Equal(got[:], want) {
			t.Fatalf("query %v: got %v, want %v", f.query, got, want)
		}
	}
}

func TestLookFindsTheNearestAndKeepsItsTrail(t *testing.T) {
	f, r := scattered(t, 5000)
	missed := 0
	for range 200 {
		f.At(r.Float32()*1000, r.Float32()*1000)
		nearest, trail := f.Look()
		if !slices.Equal(nearest, f.Search()[:Nearest]) {
			t.Fatal("a search that keeps its trail answers as one that does not")
		}
		if len(trail) > 500 {
			t.Fatalf("looked at %d of 5,000 points", len(trail))
		}
		once := slices.Clone(trail)
		slices.Sort(once)
		if len(slices.Compact(once)) != len(trail) {
			t.Fatal("a point is in the trail twice")
		}
		for _, h := range nearest {
			if !slices.Contains(trail, h.ID) {
				t.Fatalf("point %d was found and not looked at", h.ID)
			}
		}
		missed += f.Missed(nearest)
	}
	if missed > 10 {
		t.Errorf("missed %d of 2,000", missed)
	}
}

func TestMissedCountsWhatIsNotThere(t *testing.T) {
	f, _ := scattered(t, 2000)
	f.At(500, 500)
	nearest, _ := f.Look()
	if got := f.Missed(nearest); got != 0 {
		t.Fatalf("the whole answer misses %d", got)
	}
	far := int32(0)
	for i := range int32(2000) {
		if f.dist(i) > f.dist(far) {
			far = i
		}
	}
	wrong := slices.Clone(nearest)
	wrong[2], wrong[7] = vec.Hit{ID: far}, vec.Hit{ID: far}
	if got := f.Missed(wrong); got != 2 {
		t.Errorf("two far points in the answer: missed %d, want 2", got)
	}
	if got := f.Missed(nearest[:6]); got != 4 {
		t.Errorf("an answer of six: missed %d, want 4", got)
	}
}

func TestEachDividesByTheCalls(t *testing.T) {
	calls := 0
	took := Each(func() { calls++; time.Sleep(time.Millisecond) }, 20*time.Millisecond)
	if calls < 10 || took < time.Millisecond || took > 10*time.Millisecond {
		t.Errorf("%d calls, %v each", calls, took)
	}
}
