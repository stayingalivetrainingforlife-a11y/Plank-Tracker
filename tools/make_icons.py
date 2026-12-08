#!/usr/bin/env python3
"""Generate the PWA PNG icons from scratch (no dependencies).

The connector-based push cannot carry binary files, so this script is committed
and a GitHub Action runs it once on main to produce icons/*.png.
"""
import os
import struct
import zlib

SIZES = {"icon-180": 180, "icon-192": 192, "icon-512": 512, "icon-512-maskable": 512}
BG = (11, 18, 32)
FG = (34, 211, 238)
DIM = (51, 65, 85)
HEAD = (165, 243, 252)


def png_bytes(size, pixels):
    raw = b"".join(b"\x00" + bytes(pixels[y * size * 4:(y + 1) * size * 4]) for y in range(size))

    def chunk(tag, data):
        body = tag + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body))

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")


def draw(size):
    s = size / 512.0
    px = bytearray(size * size * 4)

    def put(x, y, c):
        if 0 <= x < size and 0 <= y < size:
            i = (y * size + x) * 4
            px[i:i + 4] = bytes(c + (255,))

    def disc(cx, cy, r, c):
        for yy in range(int(cy - r - 1), int(cy + r + 2)):
            for xx in range(int(cx - r - 1), int(cx + r + 2)):
                if (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r:
                    put(xx, yy, c)

    def seg(x1, y1, x2, y2, width, c):
        half = width / 2.0
        for yy in range(int(min(y1, y2) - half - 1), int(max(y1, y2) + half + 2)):
            for xx in range(int(min(x1, x2) - half - 1), int(max(x1, x2) + half + 2)):
                dx, dy = x2 - x1, y2 - y1
                length_sq = dx * dx + dy * dy or 1
                t = max(0.0, min(1.0, ((xx - x1) * dx + (yy - y1) * dy) / length_sq))
                proj_x, proj_y = x1 + t * dx, y1 + t * dy
                if (xx - proj_x) ** 2 + (yy - proj_y) ** 2 <= half * half:
                    put(xx, yy, c)

    for y in range(size):
        for x in range(size):
            put(x, y, BG)
    seg(40 * s, 436 * s, 472 * s, 436 * s, 16 * s, DIM)
    disc(150 * s, 205 * s, 62 * s, HEAD)
    seg(190 * s, 224 * s, 396 * s, 254 * s, 52 * s, FG)
    seg(196 * s, 228 * s, 200 * s, 400 * s, 46 * s, FG)
    seg(200 * s, 400 * s, 330 * s, 400 * s, 46 * s, FG)
    seg(392 * s, 250 * s, 452 * s, 262 * s, 40 * s, FG)
    return px


def main():
    out_dir = os.path.join(os.path.dirname(__file__), "..", "icons")
    os.makedirs(out_dir, exist_ok=True)
    for name, size in SIZES.items():
        path = os.path.join(out_dir, f"{name}.png")
        with open(path, "wb") as f:
            f.write(png_bytes(size, draw(size)))
        print(f"wrote {path}")


if __name__ == "__main__":
    main()
