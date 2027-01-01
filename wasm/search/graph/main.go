// Command graph builds the word vectors' graph beforehand (docs/DECISIONS.md
// D026): it takes longer than a visitor should wait.
//
//	go run ./graph ../../src/search/words/words.bin.gz ../../src/search/words/graph.bin.gz
package main

import (
	"bytes"
	"compress/gzip"
	"io"
	"log"
	"os"

	"github.com/sHyanorn/vecindex/hnsw"
	"github.com/sHyanorn/vecindex/vec"
)

const dim = 128

func main() {
	if err := run(os.Args[1], os.Args[2]); err != nil {
		log.Fatal(err)
	}
}

func run(words, out string) error {
	f, err := os.Open(words)
	if err != nil {
		return err
	}
	defer f.Close()
	z, err := gzip.NewReader(f)
	if err != nil {
		return err
	}
	file, err := io.ReadAll(z)
	if err != nil {
		return err
	}
	// The names end at a zero byte; one dimension after another follows.
	columns := file[bytes.IndexByte(file, 0)+1:]
	n := len(columns) / dim
	rows := make([]float32, len(columns))
	for i, v := range columns {
		rows[i%n*dim+i/n] = float32(int8(v))
	}
	if err := vec.Normalize(rows, dim); err != nil {
		return err
	}
	x, err := hnsw.Build(rows, dim, hnsw.Config{
		M: 10, EfConstruction: 400, Seed: 1, Workers: 1, Metric: hnsw.L2,
	})
	if err != nil {
		return err
	}
	g, err := os.Create(out)
	if err != nil {
		return err
	}
	w, err := gzip.NewWriterLevel(g, gzip.BestCompression)
	if err != nil {
		return err
	}
	if _, err := x.WriteAligned(w); err != nil {
		return err
	}
	if err := w.Close(); err != nil {
		return err
	}
	return g.Close()
}
