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
func scattered(t testing.TB, n int) (*Field, *rand.Rand) {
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

// byLibrary returns the ten nearest points by the library's own distance, all
// points scored one at a time and sorted.
func byLibrary(f *Field) []vec.Hit {
	all := make([]vec.Hit, len(f.points)/2)
	for i := range all {
		d := vec.L2Sq32(f.query[:], f.points[2*i:2*i+2])
		all[i] = vec.Hit{ID: int32(i), Score: -float64(d)}
	}
	slices.SortFunc(all, func(a, b vec.Hit) int {
		if vec.Better(a, b) {
			return -1
		}
		return 1
	})
	return all[:Nearest]
}

func TestAllIsTheLibrarysTenToTheBit(t *testing.T) {
	// 2,003 points leave a rest of three after the last four; the copies tie.
	f, r := scattered(t, 2003)
	copy(f.points[2*1500:2*1510], f.points[2*40:2*50])
	f, err := New(f.points, 8, 60, 24)
	if err != nil {
		t.Fatal(err)
	}
	for i := range 2003 {
		f.At(r.Float32()*1000, r.Float32()*1000)
		if i%2 == 0 {
			f.At(f.points[2*i], f.points[2*i+1])
		}
		if got, want := f.All(), byLibrary(f); !slices.Equal(got[:], want) {
			t.Fatalf("query %v:\ngot  %v\nwant %v", f.query, got, want)
		}
	}
}

func TestAllGivesATieToTheLowerID(t *testing.T) {
	// Twelve points, all 5 from the query: the tenth place is a tie too.
	f, err := New([]float32{5, 0, 0, 5, -5, 0, 0, -5, 3, 4, 4, 3, -3, 4, -4, 3, 3, -4, 4, -3, -3, -4, -4, -3}, 8, 60, 24)
	if err != nil {
		t.Fatal(err)
	}
	if got, want := f.All(), byLibrary(f); !slices.Equal(got[:], want) {
		t.Errorf("got %v, want %v", got, want)
	}
}

// BenchmarkAll and BenchmarkSearch give the two times that the page shows, when
// run in WebAssembly.
func BenchmarkAll(b *testing.B) {
	f, r := scattered(b, 20000)
	for b.Loop() {
		f.At(r.Float32()*1000, r.Float32()*1000)
		f.All()
	}
}

func BenchmarkSearch(b *testing.B) {
	f, r := scattered(b, 20000)
	for b.Loop() {
		f.At(r.Float32()*1000, r.Float32()*1000)
		f.Search()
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
