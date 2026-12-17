#!/usr/bin/env python3
"""
Generate crisp, supersampled PNG icons (16, 32, 48, 128) for iStudy
using pure Python standard library (zero external dependencies).
"""

import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICON_DIR = os.path.join(ROOT, "extension", "icons")
DOCS_ASSETS = os.path.join(ROOT, "docs", "assets")


def write_png(path, width, height, rgba_bytes):
    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        raw.extend(rgba_bytes[y * stride : (y + 1) * stride])

    png = bytearray(b"\x89PNG\r\n\x1a\n")
    png.extend(chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)))
    png.extend(chunk(b"IDAT", zlib.compress(bytes(raw), 9)))
    png.extend(chunk(b"IEND", b""))

    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)


def sd_rounded_rect(x, y, cx, cy, hw, hh, r):
    qx = abs(x - cx) - hw + r
    qy = abs(y - cy) - hh + r
    outside = math.hypot(max(qx, 0.0), max(qy, 0.0))
    inside = min(max(qx, qy), 0.0)
    return outside + inside - r


def sd_circle(x, y, cx, cy, r):
    return math.hypot(x - cx, y - cy) - r


def blend(dst, src):
    sr, sg, sb, sa = src
    dr, dg, db, da = dst
    out_a = sa + da * (1.0 - sa)
    if out_a <= 1e-6:
        return (0.0, 0.0, 0.0, 0.0)
    r = (sr * sa + dr * da * (1.0 - sa)) / out_a
    g = (sg * sa + dg * da * (1.0 - sa)) / out_a
    b = (sb * sa + db * da * (1.0 - sa)) / out_a
    return (r, g, b, out_a)


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))


def render_icon(size):
    """Render 128x128 coordinate space with 4x4 supersampling."""
    ss = 4 if size <= 48 else 2
    buf = bytearray(size * size * 4)

    bg_col = hex_rgb("#09090B")
    border_col = hex_rgb("#27272A")
    white = hex_rgb("#FFFFFF")
    green = hex_rgb("#22C55E")
    blue = hex_rgb("#3B82F6")
    amber = hex_rgb("#F59E0B")
    violet = hex_rgb("#8B5CF6")
    rose = hex_rgb("#F43F5E")

    dots = [
        (41.0, 36.0, 8.5, green),
        (71.0, 40.0, 7.5, green),
        (93.0, 40.0, 7.5, green),
        (71.0, 64.0, 7.5, blue),
        (93.0, 64.0, 7.5, amber),
        (71.0, 88.0, 7.5, violet),
        (93.0, 88.0, 7.5, rose),
    ]

    for py in range(size):
        for px in range(size):
            acc_r = acc_g = acc_b = acc_a = 0.0
            for sy in range(ss):
                for sx in range(ss):
                    u = (px + (sx + 0.5) / ss) / size * 128.0
                    v = (py + (sy + 0.5) / ss) / size * 128.0

                    col = (0.0, 0.0, 0.0, 0.0)

                    # Rounded black card
                    d_bg = sd_rounded_rect(u, v, 64.0, 64.0, 60.0, 60.0, 28.0)
                    if d_bg <= 0.0:
                        col = (bg_col[0], bg_col[1], bg_col[2], 1.0)
                        if d_bg >= -2.5:
                            col = blend(col, (border_col[0], border_col[1], border_col[2], 0.9))

                    # White stem of 'i'
                    d_stem = sd_rounded_rect(u, v, 41.0, 76.0, 7.5, 22.5, 7.5)
                    if d_stem <= 0.0:
                        col = blend(col, (white[0], white[1], white[2], 1.0))

                    # Colored mastery circles
                    for cx, cy, r, c_rgb in dots:
                        if sd_circle(u, v, cx, cy, r) <= 0.0:
                            col = blend(col, (c_rgb[0], c_rgb[1], c_rgb[2], 1.0))

                    acc_r += col[0] * col[3]
                    acc_g += col[1] * col[3]
                    acc_b += col[2] * col[3]
                    acc_a += col[3]

            n = float(ss * ss)
            a = acc_a / n
            if a > 1e-6:
                r = (acc_r / n) / a
                g = (acc_g / n) / a
                b = (acc_b / n) / a
            else:
                r = g = b = 0.0

            idx = (py * size + px) * 4
            buf[idx] = max(0, min(255, int(round(r * 255))))
            buf[idx + 1] = max(0, min(255, int(round(g * 255))))
            buf[idx + 2] = max(0, min(255, int(round(b * 255))))
            buf[idx + 3] = max(0, min(255, int(round(a * 255))))

    return bytes(buf)


def main():
    for sz in (16, 32, 48, 128):
        data = render_icon(sz)
        out = os.path.join(ICON_DIR, f"icon-{sz}.png")
        write_png(out, sz, sz, data)
        print(f"Generated {out} ({sz}x{sz})")

    # Also copy 128px icon into docs/assets for Apple touch icon / favicon PNG
    os.makedirs(DOCS_ASSETS, exist_ok=True)
    with open(os.path.join(ICON_DIR, "icon-128.png"), "rb") as src, open(
        os.path.join(DOCS_ASSETS, "icon-128.png"), "wb"
    ) as dst:
        dst.write(src.read())
    with open(os.path.join(ICON_DIR, "icon.svg"), "rb") as src, open(
        os.path.join(DOCS_ASSETS, "icon.svg"), "wb"
    ) as dst:
        dst.write(src.read())
    print("Copied icons into docs/assets/")


if __name__ == "__main__":
    main()
