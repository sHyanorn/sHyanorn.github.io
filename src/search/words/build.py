# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.6.0", "scipy==1.18.1", "openTSNE==1.0.4", "safetensors==0.8.0"]
# ///
"""Writes words.bin.gz, wide.bin and tall.bin from words.txt and the model (D026).

    uv run --script src/search/words/build.py <model directory>

The directory holds model.safetensors and vocab.txt of minishlab/potion-base-8M.
Afterwards `go run ./graph` in wasm/search writes the graph again.
"""

import gzip
import io
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from openTSNE import TSNE
from safetensors.numpy import load_file
from scipy.ndimage import gaussian_filter
from scipy.optimize import linear_sum_assignment
from scipy.spatial import cKDTree

HERE = Path(__file__).parent
DIM, TOP = 128, 7
CELL = 4  # px of a square of the density map

# For each screen: the field's size, the box that the headline takes, over how
# many px words thin out around it, how far the bands of the density are
# smoothed, and the share of the height over which the foot fades. In px.
SCREENS = {
    "wide": ((1440, 640), (30, 130, 690, 395), 90, 16, 0.09),
    "tall": ((390, 735), (-60, 125, 450, 335), 105, 8, 0.06),
}


def vectors(words: list[str], model: Path) -> np.ndarray:
    """Each word's row of the table on its first 128 components, in steps of -7 to 7."""
    vocabulary = (model / "vocab.txt").read_text(encoding="utf8").split("\n")
    row = {word: i for i, word in enumerate(vocabulary)}
    table = load_file(model / "model.safetensors")["embeddings"]
    rows = table[[row[word] for word in words]].astype(np.float64)
    rows /= np.linalg.norm(rows, axis=1, keepdims=True)
    _, _, axes = np.linalg.svd(rows - rows.mean(0), full_matrices=False)
    turned = rows @ axes[:DIM].T
    step = TOP / np.quantile(np.abs(turned), 0.9995)
    return np.clip(np.round(turned * step), -TOP, TOP).astype(np.int8)


def bands(count: int) -> np.ndarray:
    """Steps of the map that draws the made-up points (cloud.ts), as shares of the field."""
    out = np.empty((count, 2))
    x = y = 0.1
    for i in range(count):
        x, y = (
            np.sin(1.1 * y) - 1.03 * np.cos(1.1 * x),
            np.sin(-1.32 * x) + 1.54 * np.cos(-1.32 * y),
        )
        out[i] = x, y
    return (out + [1.88, 1.97]) / [3, 4.17]


def spots(name: str, n: int) -> np.ndarray:
    """n places for words: dense along the bands, none at the headline, pushed apart."""
    (width, height), (left, top, right, bottom), soft, smooth, foot = SCREENS[name]
    rng = np.random.default_rng(4)
    columns, lines = width // CELL, height // CELL
    points = bands(300_000)
    density = np.histogram2d(
        points[:, 1] * height,
        points[:, 0] * width,
        bins=(lines, columns),
        range=((0, height), (0, width)),
    )[0]
    density = gaussian_filter(density, smooth / CELL)
    density /= density.mean()
    yy, xx = np.mgrid[0:lines, 0:columns] * CELL + CELL / 2
    away = np.hypot(
        np.maximum(np.maximum(left - xx, xx - right), 0),
        np.maximum(np.maximum(top - yy, yy - bottom), 0),
    )
    wanted = (0.5 + np.minimum(density, 4)) * np.clip(away / soft, 0, 1) ** 1.5
    wanted = wanted * np.clip((height - yy) / (height * foot), 0, 1)
    wanted /= wanted.sum()

    cell = rng.choice(wanted.size, n, p=wanted.ravel())
    out = np.stack(
        [
            (cell % columns + rng.random(n)) * CELL,
            (cell // columns + rng.random(n)) * CELL,
        ],
        1,
    )
    room = 1 / np.sqrt(wanted.ravel() * n / CELL / CELL + 1e-9)
    for _ in range(60):
        at = np.clip(out[:, 1] // CELL, 0, lines - 1) * columns + np.clip(
            out[:, 0] // CELL, 0, columns - 1
        )
        radius = np.minimum(room[at.astype(int)] * 0.86, 16)
        pairs = cKDTree(out).query_pairs(16, output_type="ndarray")
        run = out[pairs[:, 0]] - out[pairs[:, 1]]
        gap = np.linalg.norm(run, axis=1) + 1e-6
        want = (radius[pairs[:, 0]] + radius[pairs[:, 1]]) / 2
        close = gap < want
        pairs, run, gap, want = pairs[close], run[close], gap[close], want[close]
        push = (run / gap[:, None]) * ((want - gap) * 0.3)[:, None]
        np.add.at(out, pairs[:, 0], push)
        np.add.at(out, pairs[:, 1], -push)
        out = np.clip(out, [4, 4], [width - 4, height - 4])
    return out


def rank(values: np.ndarray) -> np.ndarray:
    """Each value's place in the order, from 0 to 1."""
    order = np.argsort(values, kind="stable")
    return np.argsort(order, kind="stable") / len(values)


def places(name: str, plane: np.ndarray) -> bytes:
    """Gives every word a spot so that the squared moves from its t-SNE place add up to the least."""
    size = np.array(SCREENS[name][0])
    free = spots(name, len(plane))
    home = np.stack([rank(plane[:, 0]), rank(plane[:, 1])], 1) * size
    moves = home[:, None].astype(np.float32) - free[None].astype(np.float32)
    words, chosen = linear_sum_assignment((moves**2).sum(2))
    out = np.empty_like(free)
    out[words] = free[chosen]
    shares = np.clip(out / size, 0, 1) * 65535
    return shares.round().astype("<u2").tobytes()


def main() -> None:
    words = (HERE / "words.txt").read_text().split()
    steps = vectors(words, Path(sys.argv[1]))

    # One dimension after another packs smaller than one word after another.
    packed = io.BytesIO()
    with gzip.GzipFile(filename="", mode="wb", compresslevel=9, fileobj=packed, mtime=0) as f:
        f.write("\n".join(words).encode() + b"\0" + steps.T.tobytes())
    (HERE / "words.bin.gz").write_bytes(packed.getvalue())

    unit = steps.astype(float)
    unit /= np.linalg.norm(unit, axis=1, keepdims=True)
    plane = np.asarray(
        TSNE(
            perplexity=60, metric="cosine", n_jobs=4, random_state=1, initialization="pca"
        ).fit(unit)
    )
    with ProcessPoolExecutor(2) as pool:
        for name, data in zip(SCREENS, pool.map(places, SCREENS, [plane] * 2)):
            (HERE / f"{name}.bin").write_bytes(data)


if __name__ == "__main__":
    main()
