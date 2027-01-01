# The words

`words.bin.gz` holds 5,445 common English words and, for each, 128 values from -7 to 7. `graph.bin.gz` is the HNSW graph over them, written by `go run ./graph` in `wasm/search`. `wide.bin` and `tall.bin` hold each word's place on a wide and on a tall screen, two uint16 shares a word.

`uv run --script src/search/words/build.py <model directory>` writes all but the graph from `words.txt`; it takes about a minute and gives the same bytes again. The model directory holds `model.safetensors` and `vocab.txt`.

- Vectors: `minishlab/potion-base-8M` on Hugging Face, whose model card says `license: mit`. Each is the word's row of the embedding table, scaled to unit length, turned onto its first 128 principal components and rounded to steps of a seventh of the 99.95th percentile of their sizes.
- Words: whole lower-case words of the model's vocabulary that WordNet 3.0 lists, without inflected forms of a word already there, read one by one. Left out: names of people and places, and words that are sexual, violent, insulting, political or religious, or about illness.
- Places: t-SNE (openTSNE, perplexity 60, cosine, seed 1), then each word moved to one of 5,445 spots that leave room for the headline, so that the squared moves add up to the least.

The vectors are under this licence:

MIT License

Copyright (c) 2024 Thomas van Dongen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
