"""Draw the wide panoramic pixel-art Istanbul skyline used by the app and the docs.

Spans two continents in 720x168 crisp multi-layer pixel art: Valens Aqueduct, Balat
terraces, Suleymaniye Mosque, Grand Bazaar domes, Eminonu balik ekmek boat, Hagia Sophia,
Topkapi Palace spire, Byzantine sea walls, layered Karakoy and Beyoglu apartments, Galata
Tower, simit cart and cats, gliding red Istiklal tram, 8-tower Levent DevFest skyline with
aviation beacons, Dolmabahce Palace and Clock Tower, Ortakoy Mosque, GDG-lit 15 July Martyrs
Bridge with two-way traffic, steaming Sehir Hatlari ferry, gliding sailboat, breaching
dolphins, night water reflections, underwater Marmaray train, Maiden's Tower lighthouse,
Kuzguncuk waterfront yalis, Uskudar tea garden and mosque, Camlica Mosque and TV Tower,
Haydarpasa Historic Train Station, and Kadikoy with Moda Ferry Pier.

    uv run scripts/draw/make_skyline.py
"""

import math
import random
from pathlib import Path

W, H = 720, 168
WATER = 132  # 36 rows of Bosphorus water, reflections, dolphins, and underwater Marmaray tunnel
OX = 180  # scene coordinates run from -180 (Balat/Aqueduct) to +540 (Kadikoy/Moda Pier)
ROOT = Path(__file__).resolve().parents[2]

C = {
    "sky": None,
    "cloud": "#ffffff",
    "cloud2": "#cfe9fb",
    "mist": "#b7cfe6",
    "mist2": "#9eb8d6",
    "water": "#2b7bd6",
    "water2": "#4b9be8",
    "water3": "#1f62b8",
    "water_deep": "#144991",
    "tunnel": "#0d356e",
    "tunnel_rim": "#3a83d6",
    "foam": "#ffffff",
    "stone": "#e3d5b8",
    "stone2": "#c9b793",
    "stone3": "#a8956f",
    "stone4": "#8d7b59",
    "marble": "#f4f1ea",
    "marble2": "#dcd6c8",
    "roofgrey": "#3d5080",
    "roofgrey2": "#2c3c66",
    "win": "#3a3a4a",
    "red": "#c94a35",
    "red2": "#a83a2a",
    "wall1": "#f2c14e",
    "wall2": "#f6f1e6",
    "wall3": "#e9895b",
    "wall4": "#7fb3e6",
    "wall5": "#f4d9a8",
    "wall6": "#d97b93",
    "wall7": "#8cc7a1",
    "wall8": "#c7a3d9",
    "wood": "#b97a4b",
    "wood2": "#8f5a34",
    "tree": "#3f9b4a",
    "tree2": "#2f7d3b",
    "tree3": "#5bb85f",
    "tree4": "#256632",
    "bridge": "#46598c",
    "bridge2": "#33456f",
    "cable": "#5c6fa3",
    "hull": "#ffffff",
    "hull2": "#d6dde8",
    "deck": "#2b2f3a",
    "funnel": "#f2c14e",
    "flag": "#e30a17",
    "dome": "#9aa5b8",
    "dome2": "#7d889c",
    "minaret": "#e8e1d2",
    "cap": "#5d6b85",
    "gull": "#5d6b85",
    "gull2": "#f2c14e",
    "ochre": "#d9926a",
    "ochre2": "#b9714c",
    "lead": "#8f9bb0",
    "lead2": "#717d93",
    "glass": "#7fb3e6",
    "glass2": "#a7d3f7",
    "boat": "#e9e4d8",
    "boat2": "#c94a35",
    "gold": "#e5b84b",
    "net": "#5d6b85",
    "sun": "#ffe066",
    "sun2": "#ffbe3b",
    "moon": "#fff3b0",
    "star": "#e8f3ff",
    "gdg_b": "#4285f4",
    "gdg_r": "#ea4335",
    "gdg_y": "#fbbc04",
    "gdg_g": "#34a853",
    "levent": "#8fa3c4",
    "levent2": "#6b80a6",
    "levent3": "#51658c",
    "tram": "#d92b2b",
    "tram2": "#f6f1e6",
    "cat": "#1e2433",
    "cat_ginger": "#e0873c",
    "steam": "#eef6ff",
    "marmaray": "#e9f0f8",
    "marmaray_b": "#2980e6",
    "dolphin": "#7fa8d4",
    "fish": "#73d2de",
    "tea": "#c4452b",
    "haydar": "#e5cfa8",
    "haydar2": "#bfa37a",
    "car_w": "#fff5cc",
    "car_r": "#ff4d4d",
    "lamp": "#ffe484",
    "lamp_post": "#2d3748",
}

layers: dict[str, dict[tuple[int, int], str]] = {}
lights: dict[str, dict[tuple[int, int], str]] = {}
grid = layers.setdefault("base", {})
LIT = "#ffd66b"


def use(name):
    global grid
    grid = layers.setdefault(name, {})


def px(x, y, c):
    x += OX
    if 0 <= x < W and 0 <= y < H and c:
        grid[(x, y)] = C[c]
        if c == "win":
            name = next(k for k, v in layers.items() if v is grid)
            lights.setdefault(name, {})[(x, y)] = LIT


def rect(x, y, w, h, c):
    for i in range(x, x + w):
        for j in range(y, y + h):
            px(i, j, c)


def roof(x, y, w, c, c2=None):
    for k in range((w + 1) // 2):
        rect(x + k, y - k, w - 2 * k, 1, c if k % 2 == 0 or not c2 else c2)


def house(x, base, w, h, wall, windows=True, roof_c="red", roof_c2="red2", awning=None, cumba=False):
    rect(x, base - h, w, h, wall)
    # subtle side shadow
    rect(x + w - 1, base - h, 1, h, "stone3" if wall in ("wall2", "wall5", "marble") else "stone4")
    # cumba (traditional Istanbul overhanging bay window)
    if cumba and w >= 7 and h >= 12:
        rect(x - 1, base - h + 3, w + 2, 5, wall)
        rect(x - 1, base - h + 8, w + 2, 1, "wood2")
    roof(x - 1, base - h - 1, w + 2, roof_c, roof_c2)
    # tiny chimney on taller houses
    if h >= 14 and w >= 8:
        rect(x + w - 3, base - h - 4, 2, 3, "red2")
    if windows:
        for wy in range(base - h + 2, base - 3, 4):
            for wx in range(x + 1, x + w - 2, 3):
                px(wx, wy, "win")
                px(wx, wy + 1, "win")
    # ground-floor striped cafe / shop awning
    if awning and w >= 6:
        for ax in range(x, x + w):
            px(ax, base - 4, awning if (ax - x) % 2 == 0 else "hull")
        rect(x + 1, base - 3, max(2, w - 3), 3, "win")


def yali(x, base, w, h, wall="wall2", trim="wood"):
    """Ottoman Bosphorus waterfront mansion (yali) with boathouse arch and trim."""
    rect(x, base - h, w, h, wall)
    rect(x, base - h, w, 1, trim)
    rect(x, base - h // 2, w, 1, trim)
    rect(x - 1, base - h - 1, w + 2, 1, "roofgrey")
    roof(x, base - h - 2, w, "red", "red2")
    # pediment gable in the center
    mid = x + w // 2
    roof(mid - 3, base - h - 1, 7, wall, trim)
    for wy in (base - h + 2, base - h // 2 + 2):
        for wx in range(x + 2, x + w - 2, 3):
            rect(wx, wy, 2, 2, "win")
    # stone boathouse arch at water edge
    rect(mid - 2, base - 3, 4, 3, "bridge2")


def mansard_building(x, base, w, h, wall="stone"):
    """Tall Beyoglu/Karakoy historic apartment block with slate mansard roof."""
    rect(x, base - h, w, h, wall)
    rect(x, base - h, w, 1, "stone3")
    rect(x + 1, base - h - 3, w - 2, 3, "roofgrey")
    rect(x + 2, base - h - 4, w - 4, 1, "roofgrey2")
    # dormer windows in mansard roof
    for dx in range(x + 2, x + w - 2, 4):
        px(dx, base - h - 2, "win")
    for wy in range(base - h + 2, base - 3, 4):
        for wx in range(x + 1, x + w - 2, 3):
            rect(wx, wy, 2, 2, "win")


def tree(x, base, r):
    for dx in range(-r, r + 1):
        for dy in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r + 1:
                px(x + dx, base - r + dy, "tree" if (dx + dy) % 3 else "tree2")
    px(x - 1, base - r - 1, "tree3")


def cypress(x, base, h=12):
    for k in range(h):
        w = 3 if 2 <= k < h - 3 else 1
        rect(x - w // 2, base - k, w, 1, "tree2" if k % 2 else "tree4")


def streetlamp(x, base):
    use("base")
    rect(x, base - 5, 1, 5, "lamp_post")
    px(x - 1, base - 5, "lamp_post")
    px(x + 1, base - 5, "lamp_post")
    px(x, base - 6, "stone")
    use("night_glow")
    px(x, base - 6, "lamp")
    px(x - 1, base - 6, "sun2")
    px(x + 1, base - 6, "sun2")
    px(x, base - 7, "sun2")
    use("base")


def cloud(x, y, w):
    rect(x + 2, y, w - 4, 1, "cloud")
    rect(x, y + 1, w, 2, "cloud")
    rect(x + 3, y - 1, w // 3, 1, "cloud")
    rect(x, y + 3, w, 1, "cloud2")


GULL_UP = ["XX.....XX", ".XXX.XXX.", "...XoX..."]
GULL_DOWN = [".........", ".XXXoXXX.", "X.......X"]


def gull(x, y, shape=GULL_UP):
    for dy, row in enumerate(shape):
        for dx, ch in enumerate(row):
            if ch != ".":
                px(x + dx, y + dy, "gull" if ch == "X" else "gull2")


# --- 1. sky: golden sun, crescent moon & stars, drifting clouds, hot air balloon, seagulls --------
use("sun")
for dx in range(-7, 8):
    for dy in range(-7, 8):
        d2 = dx * dx + dy * dy
        if d2 <= 25:
            px(340 + dx, 20 + dy, "sun")
        elif d2 <= 42 and (dx + dy) % 2 == 0:
            px(340 + dx, 20 + dy, "sun2")

use("nightsky")
for dx in range(-5, 6):
    for dy in range(-5, 6):
        if dx * dx + dy * dy <= 23 and (dx - 3) ** 2 + (dy + 1) ** 2 > 14:
            px(342 + dx, 19 + dy, "moon")
for sx, sy in (
    (-168, 10),
    (-142, 18),
    (-114, 9),
    (-86, 17),
    (-56, 11),
    (-24, 15),
    (8, 8),
    (44, 19),
    (80, 10),
    (118, 16),
    (150, 26),
    (184, 11),
    (222, 19),
    (262, 9),
    (298, 22),
    (370, 13),
    (404, 24),
    (442, 11),
    (478, 18),
    (512, 10),
    (532, 22),
    (-154, 31),
    (-68, 28),
    (104, 29),
    (242, 31),
    (424, 30),
    (496, 30),
    (14, 30),
    (276, 34),
):
    px(sx, sy, "star")

# Distant subtle haze hills behind both continents for atmospheric depth
use("haze")
for xx in range(-OX, 118):
    hh = int(102 - 14 * math.sin((xx + OX) / 90.0) - 8 * math.cos((xx + 40) / 45.0))
    for yy in range(max(78, hh), 124):
        px(xx, yy, "mist" if yy < hh + 4 else "mist2")
for xx in range(256, W - OX):
    hh = int(96 - 16 * math.sin((xx - 256) / 85.0) - 6 * math.cos((xx - 300) / 40.0))
    for yy in range(max(74, hh), 126):
        px(xx, yy, "mist" if yy < hh + 4 else "mist2")

CLOUDS = [
    (-156, 14, 24),
    (-78, 20, 18),
    (26, 12, 26),
    (148, 9, 20),
    (204, 25, 16),
    (256, 13, 24),
    (368, 11, 22),
    (452, 20, 24),
    (508, 12, 18),
]
for i, c in enumerate(CLOUDS):
    use(f"cloud{i}")
    cloud(*c)

# Charming GDG-striped pixel hot air balloon drifting lazily high over the Bosphorus
use("balloon")
BX, BY = 186, 32
for dy, (bw, bc) in enumerate(
    (
        (5, "gdg_r"),
        (9, "gdg_y"),
        (11, "gdg_b"),
        (11, "gdg_g"),
        (11, "gdg_r"),
        (9, "gdg_y"),
        (7, "gdg_b"),
        (5, "gdg_g"),
        (3, "stone3"),
    )
):
    rect(BX - bw // 2, BY + dy, bw, 1, bc)
px(BX - 1, BY + 9, "cap")
px(BX + 1, BY + 9, "cap")
rect(BX - 1, BY + 10, 3, 2, "wood2")

GULLS = [(-132, 42), (-46, 44), (66, 34), (176, 46), (114, 62), (344, 48), (436, 40), (506, 48)]
for i, (gx, gy) in enumerate(GULLS):
    use(f"gull{i}a")
    gull(gx, gy)
    use(f"gull{i}b")
    gull(gx, gy, GULL_DOWN)

use("base")

# --- 2. European waterfront base & Historic Peninsula (-180..-4) ----------------------------------
rect(-OX, 120, OX + 125, WATER - 120, "stone2")
rect(-OX, 128, OX + 126, 4, "stone3")
# subtle stone quay brick highlights
for qx in range(-OX + 2, 124, 6):
    rect(qx, 129, 3, 1, "stone")

# Lush Historic Peninsula hills behind Balat & Suleymaniye
for xx in range(-180, -82):
    ridge = int(108 - 18 * math.sin(max(0.0, min(1.0, (xx + 180) / 98)) * math.pi))
    for yy in range(ridge, 122):
        px(xx, yy, "tree2" if (xx + yy) % 3 == 0 else "tree")

# Valens Aqueduct (Bozdogan Kemeri) Roman double-tier stone arches (-178..-138)
rect(-178, 86, 40, 2, "stone")
rect(-178, 88, 40, 1, "stone3")
rect(-178, 95, 40, 2, "stone2")
for ax in range(-176, -138, 6):
    rect(ax, 88, 2, 22, "stone2")
    rect(ax + 1, 88, 1, 22, "stone3")
    px(ax + 2, 89, "stone2")
    px(ax + 5, 89, "stone2")
    px(ax + 2, 97, "stone2")
    px(ax + 5, 97, "stone2")

# Suleymaniye Mosque crowning the peninsula (-136..-94)
rect(-132, 82, 36, 15, "minaret")
rect(-134, 96, 40, 5, "stone2")  # courtyard stone wall
for wx in range(-129, -98, 4):
    rect(wx, 86, 2, 4, "win")
for k in range(12):
    w = int(2 * math.sqrt(max(0, 144 - k * k)))
    rect(-114 - w // 2, 81 - k, w, 1, "dome" if k % 3 else "dome2")
for k in range(6):
    w = int(2 * math.sqrt(max(0, 36 - k * k)))
    rect(-126 - w // 2, 81 - k, w, 1, "dome2")
    rect(-102 - w // 2, 81 - k, w, 1, "dome2")
rect(-114, 65, 1, 5, "cap")
px(-114, 64, "funnel")
for mx, mh in ((-138, 44), (-133, 36), (-95, 36), (-90, 44)):
    top = 96 - mh
    rect(mx, top, 3, mh, "minaret")
    rect(mx - 1, top + 10, 5, 1, "cap")
    rect(mx - 1, top + 19, 5, 1, "cap")
    for k in range(5):
        rect(mx + (1 if k > 1 else 0), top - 1 - k, 3 - (2 if k > 1 else 0), 1, "cap")

# Grand Bazaar (Kapalicarsi) cluster of small terracotta domes below Suleymaniye (-134..-90)
rect(-134, 108, 42, 12, "stone")
for gbx in range(-130, -94, 7):
    for k in range(3):
        rect(gbx + k, 107 - k, 6 - 2 * k, 1, "ochre" if k % 2 == 0 else "ochre2")
    rect(gbx + 1, 112, 3, 3, "win")
for gbx in range(-132, -92, 8):
    for ax in range(gbx, gbx + 6):
        px(ax, 117, "gdg_r" if ax % 2 == 0 else "hull")

# Dense 2-tier colorful Balat & Fener houses stepping down to the Golden Horn (-178..-132)
balat_upper = ["wall6", "wall4", "wall1", "wall7", "wall3", "wall8"]
bx = -178
for i in range(6):
    bw = 7 if i % 2 else 8
    house(bx, 110, bw, 13 + (i % 3) * 2, balat_upper[i], cumba=(i % 2 == 0))
    bx += bw
# Laundry lines strung between Balat upper houses!
for lx in range(-170, -142, 12):
    rect(lx, 101, 7, 1, "net")
    px(lx + 1, 102, "gdg_r")
    px(lx + 3, 102, "hull")
    px(lx + 5, 102, "gdg_b")

balat_lower = ["wall1", "wall6", "wall3", "wall4", "wall5", "wall7", "wall2"]
bx = -179
for i in range(7):
    bw = 7 if i % 2 else 8
    house(bx, 123, bw, 12 + (i % 3) * 3, balat_lower[i], awning=("gdg_b" if i % 3 == 0 else "tram"), cumba=(i % 2 == 1))
    bx += bw
for tx in (-176, -146, -135, -88):
    cypress(tx, 122, 14)

# --- 3. Hagia Sophia, Topkapi Palace & Byzantine Sea Walls (-86..-4) ------------------------------
rect(-76, 94, 48, 28, "ochre")
# Warm stone masonry stripes
for sy in (98, 106, 114):
    rect(-76, sy, 48, 1, "ochre2")
for bx in (-76, -65, -41, -31):
    rect(bx, 90, 3, 32, "ochre2")
for wx in range(-72, -31, 4):
    rect(wx, 100, 2, 4, "win")
    rect(wx, 109, 2, 4, "win")
for k in range(11):
    w = int(2 * math.sqrt(max(0, 15**2 - (k * 1.35) ** 2)))
    rect(-52 - w // 2, 93 - k, w, 1, "lead" if k % 3 else "lead2")
rect(-53, 79, 2, 4, "cap")
px(-52, 78, "funnel")
for cx in (-68, -36):
    for k in range(6):
        w = int(2 * math.sqrt(max(0, 6.5**2 - (k * 1.3) ** 2)))
        rect(cx - w // 2, 93 - k, w, 1, "lead2")
for mx, top, c in ((-83, 62, "minaret"), (-78, 67, "ochre2"), (-27, 67, "minaret"), (-22, 62, "minaret")):
    rect(mx, top, 3, 122 - top, c)
    rect(mx - 1, top + 12, 5, 1, "cap")
    rect(mx - 1, top + 22, 5, 1, "cap")
    for k in range(5):
        rect(mx + (1 if k > 1 else 0), top - 1 - k, 3 - (2 if k > 1 else 0), 1, "cap")

# Topkapi Palace cypress grove, stone pavilions & Tower of Justice (Adalet Kulesi) (-20..-2)
for tx in (-18, -11, -4):
    cypress(tx, 121, 15)
tree(-14, 121, 5)
tree(-7, 121, 4)
rect(-16, 106, 12, 14, "marble")
for wx in (-14, -10, -6):
    rect(wx, 110, 2, 4, "win")
# Adalet Kulesi pointed spire rising above Topkapi
rect(-12, 86, 5, 20, "stone")
rect(-13, 85, 7, 1, "stone3")
for k in range(8):
    rect(-12 + k // 2, 84 - k, 5 - k // 2 * 2 if 5 - k // 2 * 2 > 0 else 1, 1, "roofgrey")
px(-10, 75, "gold")

# Byzantine Sea Walls with crenellations & arched water gate along Historic Peninsula (-84..-2)
rect(-84, 121, 82, 7, "stone2")
rect(-84, 126, 82, 2, "stone3")
for cx in range(-84, -2, 4):
    rect(cx, 119, 2, 2, "stone")
# arched water gate
rect(-55, 122, 6, 6, "bridge2")
rect(-54, 121, 4, 1, "bridge2")

# --- 4. European shore (-2..136): Karakoy, Galata, Beyoglu, Levent, Dolmabahce & Ortakoy ----------
# Expanded 8-tower Levent / Maslak skyscraper skyline (DevFest 2026!)
LEVENT_TOWERS = [
    (52, 8, 34, "levent", "levent2", False),
    (61, 9, 44, "levent2", "levent3", False),
    (71, 10, 56, "levent", "levent2", True),  # Wyndham Grand Levent + GDG crest!
    (82, 8, 48, "levent2", "levent3", False),
    (91, 7, 60, "glass", "levent", False),  # Istanbul Sapphire spire!
    (99, 9, 42, "levent", "levent2", False),
    (109, 7, 35, "levent2", "levent3", False),
]
for lx, lw, lh, lc, lc2, has_gdg in LEVENT_TOWERS:
    top_y = 114 - lh
    rect(lx, top_y, lw, lh, lc)
    rect(lx + lw - 2, top_y, 2, lh, lc2)
    # glass curtain-wall diagonal highlight
    for dy in range(2, lh - 4, 6):
        px(lx + 1, top_y + dy, "glass2")
        if lw > 7:
            px(lx + 2, top_y + dy + 1, "glass2")
    for wy in range(top_y + 3, 110, 4):
        for wx in range(lx + 1, lx + lw - 2, 2):
            px(wx, wy, "win")
    if has_gdg:
        # GDG 4-color LED rooftop sign
        rect(lx + 1, top_y - 2, 8, 2, "deck")
        rect(lx + 1, top_y - 2, 2, 1, "gdg_b")
        rect(lx + 3, top_y - 2, 2, 1, "gdg_r")
        rect(lx + 5, top_y - 2, 2, 1, "gdg_y")
        rect(lx + 7, top_y - 2, 2, 1, "gdg_g")
# Sapphire pointed glass needle spire
rect(94, 44, 2, 10, "levent2")
px(94, 42, "cap")
px(94, 43, "cap")
# Blinking red aviation beacons atop the two tallest Levent towers
use("aviation")
px(75, 55, "car_r")
px(94, 41, "car_r")
use("base")

# Back tier: historic Beyoglu & Cihangir Art Nouveau mansard apartment blocks (-2..92)
mansard_building(-2, 112, 11, 18, "wall5")
mansard_building(33, 112, 12, 20, "stone")
mansard_building(46, 112, 11, 17, "wall2")
mansard_building(58, 112, 10, 16, "wall3")
mansard_building(69, 112, 12, 18, "wall5")
mansard_building(82, 112, 10, 15, "wall6")

# Front tier: dense colorful Karakoy & Beyoglu waterfront houses with cafe awnings
walls = ["wall1", "wall2", "wall3", "wall4", "wall6", "wall7", "wall5", "wall2", "wall1", "wall3"]
awnings = ["tram", "gdg_b", "gdg_g", "gdg_y", "gdg_r"]
x = -2
random.seed(19122026)
idx = 0
while x < 90:
    w = random.choice([7, 8, 9])
    h = random.choice([12, 14, 16])
    if not 15 <= x <= 32:
        house(x, 122, w, h, walls[idx % len(walls)], awning=awnings[idx % len(awnings)], cumba=(idx % 3 == 0))
        idx += 1
    x += w
for tx in (14, 34, 62, 86):
    tree(tx, 121, 3)

# Galata Tower (17..31): rich stone masonry, observation gallery, conical slate cap & flag
rect(18, 66, 13, 56, "stone")
rect(18, 66, 2, 56, "stone2")
rect(29, 66, 2, 56, "stone2")
# stone course rings
for ry in (78, 92, 106):
    rect(18, ry, 13, 1, "stone3")
for wy in (72, 84, 98, 110):
    for wx in (21, 24, 27):
        rect(wx, wy, 1, 3, "win")
rect(16, 64, 17, 2, "stone3")
for wx in range(17, 32, 2):
    rect(wx, 59, 1, 5, "win")
rect(17, 58, 15, 1, "stone3")
for k in range(14):
    rect(17 + k // 2, 57 - k, 15 - k, 1, "roofgrey" if k % 3 else "roofgrey2")
rect(24, 41, 1, 3, "cap")
rect(25, 41, 3, 2, "flag")

# Dolmabahce Palace marble waterfront facade & Clock Tower (90..115)
rect(90, 108, 24, 14, "marble")
rect(90, 107, 24, 1, "marble2")
rect(98, 104, 8, 4, "marble")  # central palace crown
roof(97, 103, 10, "marble2", "stone3")
for wx in range(92, 113, 3):
    rect(wx, 112, 2, 4, "win")
    rect(wx, 117, 2, 3, "win")
# Dolmabahce Clock Tower rising cleanly behind the palace
rect(101, 86, 6, 18, "marble")
rect(102, 81, 4, 5, "stone")
rect(103, 76, 2, 5, "cap")
px(103, 89, "sun")
px(104, 89, "sun")

# Ortakoy Mosque (Buyuk Mecidiye Camii) right on the European Bosphorus pier (115..135)!
rect(114, 121, 22, 11, "stone2")  # Ortakoy stone waterfront plaza
rect(118, 107, 14, 14, "marble")
rect(118, 106, 14, 1, "marble2")
for wx in (120, 124, 128):
    rect(wx, 111, 2, 6, "win")
for k in range(6):
    w = int(2 * math.sqrt(max(0, 36 - k * k)))
    rect(125 - w // 2, 105 - k, w, 1, "dome" if k % 2 else "dome2")
px(125, 98, "gold")
# Iconic slender twin minarets of Ortakoy Mosque right under the bridge!
for mx in (116, 132):
    rect(mx, 86, 2, 35, "marble")
    rect(mx - 1, 95, 4, 1, "stone3")
    rect(mx, 82, 2, 4, "cap")
    px(mx, 81, "cap")

# Iconic Eminonu / Karakoy red-and-white simit cart + two street cats (tuxedo & ginger tabby)
rect(4, 122, 6, 3, "tram")
rect(5, 120, 4, 2, "glass")
rect(3, 118, 8, 1, "tram")
for sx in (4, 6, 8, 10):
    px(sx, 118, "tram2")
px(5, 125, "deck")
px(8, 125, "deck")
# Tuxedo cat beside simit cart
rect(12, 123, 2, 3, "cat")
px(12, 124, "hull")
px(12, 122, "cat")
px(13, 122, "cat")
px(14, 125, "cat")
# Ginger tabby cat sitting on the stone quay near Beyoglu
rect(44, 124, 3, 2, "cat_ginger")
px(44, 123, "cat_ginger")
px(46, 123, "cat_ginger")
px(47, 125, "cat_ginger")

# Gliding nostalgic red Istiklal tram along the European promenade
use("tram")
TX, TY = 48, 125
rect(TX, TY - 4, 15, 4, "tram")
rect(TX + 1, TY - 5, 13, 1, "tram2")
for twx in (TX + 2, TX + 5, TX + 8, TX + 11):
    rect(twx, TY - 3, 2, 2, "win")
px(TX + 7, TY - 6, "deck")
px(TX + 15, TY - 2, "sun")
px(TX + 2, TY, "deck")
px(TX + 12, TY, "deck")
use("base")

# --- 5. 15 July Martyrs Bosphorus Bridge (132..256) -----------------------------------------------
L, R, TOP, DECK = 138, 250, 72, 111
for tx in (L, R):
    rect(tx, TOP, 4, WATER - TOP, "bridge")
    rect(tx + 3, TOP, 1, WATER - TOP, "bridge2")
    for cy in (TOP + 5, TOP + 18, TOP + 30, DECK - 5):
        rect(tx - 1, cy, 6, 2, "bridge2")
rect(118, DECK, 154, 3, "bridge")
rect(118, DECK + 3, 154, 1, "bridge2")
for xx in range(L + 2, R + 3):
    t = (xx - (L + 2)) / (R - L)
    yy = int(TOP + 2 + (DECK - TOP - 6) * (1 - (2 * t - 1) ** 2))
    px(xx, yy, "cable")
    if xx % 4 == 0:
        rect(xx, yy + 1, 1, DECK - yy - 1, "cable")
for side, sx, ex in ((-1, 118, L), (1, R + 4, 272)):
    for xx in range(sx, ex):
        t = (xx - sx) / max(1, ex - sx)
        yy = int(DECK - 2 - (DECK - TOP - 4) * (t if side < 0 else 1 - t))
        px(xx, yy, "cable")

# GDG 4-color LED illumination along the Bosphorus Bridge cables and towers (two alternating banks)
gdg_cycle = ["gdg_b", "gdg_r", "gdg_y", "gdg_g"]
for idx, xx in enumerate(range(L + 4, R + 1, 6)):
    t = (xx - (L + 2)) / (R - L)
    yy = int(TOP + 2 + (DECK - TOP - 6) * (1 - (2 * t - 1) ** 2))
    c = gdg_cycle[idx % 4]
    use("bridge_led_a" if idx % 2 == 0 else "bridge_led_b")
    px(xx, yy, c)
    px(xx, DECK, c)
use("bridge_led_a")
px(L + 1, TOP - 1, "gdg_r")
px(R + 1, TOP - 1, "gdg_b")
use("bridge_led_b")
px(L + 2, TOP - 1, "gdg_y")
px(R + 2, TOP - 1, "gdg_g")

# Moving two-way pixel traffic cars crossing the Bosphorus Bridge deck!
use("cars_e")
for cx in (142, 178, 214):
    rect(cx, DECK - 2, 4, 2, "tram" if cx == 178 else "wall1")
    px(cx + 4, DECK - 1, "car_w")
use("cars_w")
for cx in (160, 200, 234):
    rect(cx, DECK - 2, 4, 2, "wall4" if cx == 200 else "hull")
    px(cx - 1, DECK - 1, "car_r")
use("base")

# --- 6. Asian shore (256..540): Kuzguncuk, Uskudar, Camlica, Haydarpasa & Kadikoy-Moda ------------
random.seed(1453)
for xx in range(256, W - OX):
    ridge_shape = math.sin(min(1.0, (xx - 256) / 76) * math.pi / 2) * (1.0 - 0.38 * max(0.0, (xx - 400) / 140))
    top = int(116 - 28 * ridge_shape)
    for yy in range(top, WATER):
        px(
            xx,
            yy,
            random.choice(["tree", "tree", "tree2", "tree3"])
            if yy < top + 3
            else random.choice(["tree2", "tree2", "tree", "tree4"]),
        )

# Asian waterfront stone quay from Kuzguncuk & Uskudar to Kadikoy-Moda
rect(256, 124, W - OX - 256, WATER - 124, "stone2")
rect(256, 129, W - OX - 256, 3, "stone3")
for qx in range(258, W - OX - 2, 7):
    rect(qx, 130, 3, 1, "stone")

# Uskudar Mosque crowning the left Asian hill (282..320)
rect(284, 82, 34, 15, "minaret")
rect(282, 96, 38, 4, "stone2")
for wx in range(287, 316, 4):
    rect(wx, 86, 2, 4, "win")
for k in range(10):
    w = int(2 * math.sqrt(max(0, 100 - k * k)))
    rect(301 - w // 2, 81 - k, w, 1, "dome" if k % 4 else "dome2")
for k in range(5):
    w = int(2 * math.sqrt(max(0, 25 - k * k)))
    rect(290 - w // 2, 81 - k, w, 1, "dome2")
    rect(312 - w // 2, 81 - k, w, 1, "dome2")
rect(301, 68, 1, 4, "cap")
px(301, 67, "funnel")
for mx in (280, 321):
    rect(mx, 54, 3, 42, "minaret")
    rect(mx - 1, 66, 5, 1, "cap")
    for k in range(5):
        rect(mx + (1 if k > 1 else 0), 53 - k, 3 - (2 if k > 1 else 0), 1, "cap")

# Camlica Mosque silhouette on the middle-high Asian crest (342..372)
rect(346, 83, 24, 11, "marble")
for wx in range(348, 369, 4):
    rect(wx, 87, 2, 3, "win")
for k in range(8):
    w = int(2 * math.sqrt(max(0, 64 - k * k)))
    rect(358 - w // 2, 82 - k, w, 1, "dome" if k % 3 else "dome2")
px(358, 73, "gold")
for mx in (342, 372):
    rect(mx, 64, 2, 30, "marble")
    rect(mx - 1, 73, 4, 1, "cap")
    rect(mx, 60, 2, 4, "cap")

# Camlica TV Tower soaring above the Asian crest (384..398)
rect(389, 44, 4, 48, "minaret")
rect(392, 44, 1, 48, "stone2")
rect(386, 46, 10, 12, "glass")
rect(386, 46, 10, 1, "minaret")
rect(386, 51, 10, 1, "minaret")
rect(386, 57, 10, 1, "minaret")
rect(387, 40, 8, 4, "minaret")
rect(390, 25, 2, 15, "cap")
use("aviation")
px(390, 24, "car_r")
px(391, 24, "car_r")
use("base")

# UPPER TIER Asian hillside neighborhoods (Kuzguncuk, Uskudar, Acibadem) filling the green hills!
hill_upper = [
    (266, 110, 8, 12, "wall6"),
    (275, 111, 9, 13, "wall2"),
    (286, 111, 8, 12, "wall1"),
    (296, 112, 9, 13, "wall5"),
    (307, 112, 8, 12, "wall4"),
    (317, 111, 9, 13, "wall3"),
    (328, 110, 8, 12, "wall7"),
    (338, 109, 9, 13, "wall2"),
    (349, 109, 8, 12, "wall6"),
    (359, 110, 9, 13, "wall1"),
    (370, 111, 8, 12, "wall5"),
    (380, 112, 9, 13, "wall4"),
    (392, 112, 8, 12, "wall3"),
    (402, 113, 9, 13, "wall8"),
    (413, 114, 8, 12, "wall2"),
]
for i, (hx, hb, hw, hh, hc) in enumerate(hill_upper):
    house(hx, hb, hw, hh, hc, cumba=(i % 2 == 0))

# Interspersed cypresses and plane trees between hillside tiers
for tx in (263, 284, 326, 368, 400, 420):
    cypress(tx, 114, 13)
for tx in (274, 315, 348, 389, 412):
    tree(tx, 113, 4)

# LOWER TIER Asian waterfront: Ottoman yalis (wooden seaside mansions) & Kuzguncuk townhouses!
yali(278, 125, 16, 14, "wall2", "wood")
house(296, 125, 9, 14, "wall6", awning="gdg_r", cumba=True)
house(306, 125, 8, 12, "wall1", awning="gdg_b")
yali(316, 125, 16, 15, "wall5", "red2")
house(334, 125, 9, 13, "wall4", awning="gdg_g", cumba=True)
house(345, 125, 8, 14, "wall3", awning="tram")
yali(355, 125, 15, 14, "wall7", "wood2")
house(372, 125, 9, 13, "wall1", awning="gdg_y")
house(383, 125, 9, 15, "wall2", awning="gdg_b", cumba=True)
house(394, 125, 8, 13, "wall6", awning="tram")
house(404, 125, 9, 14, "wall5", awning="gdg_g")
house(414, 125, 8, 12, "wall3")

# Uskudar waterfront tea garden (257..276) with red-white umbrellas, tea glasses & two cats!
rect(258, 125, 7, 3, "stone")
rect(259, 123, 5, 2, "wall2")
px(260, 122, "tea")
px(262, 122, "tea")
# Striped tea garden umbrella
rect(267, 122, 1, 5, "wood2")
rect(264, 120, 7, 2, "tram")
px(265, 120, "hull")
px(267, 120, "hull")
px(269, 120, "hull")
# Two Uskudar street cats watching the Bosphorus
rect(272, 125, 2, 2, "cat")
px(272, 124, "cat")
rect(275, 125, 2, 2, "cat_ginger")
px(276, 124, "cat_ginger")

# Haydarpasa Historic Train Station on its stone waterfront pier (424..470)!
rect(422, 124, 50, 8, "stone2")  # Haydarpasa stone quay pier
rect(426, 100, 42, 24, "haydar")
rect(426, 120, 42, 4, "haydar2")
rect(426, 109, 42, 1, "haydar2")
for wx in range(430, 465, 4):
    rect(wx, 103, 2, 4, "win")
    rect(wx, 112, 2, 5, "win")
# Iconic twin corner towers with steep slate roofs
rect(424, 94, 7, 30, "haydar")
rect(463, 94, 7, 30, "haydar")
for tx in (424, 463):
    rect(tx + 2, 98, 3, 4, "win")
    rect(tx + 2, 107, 3, 5, "win")
    for k in range(8):
        rect(tx + k // 2, 93 - k, max(1, 7 - k), 1, "roofgrey" if k % 2 else "roofgrey2")
    px(tx + 3, 84, "gold")
# Central neoclassical clock pediment
rect(441, 93, 12, 7, "haydar2")
roof(440, 92, 14, "roofgrey", "roofgrey2")
rect(446, 95, 2, 2, "sun")

# Kadikoy & Moda terraced houses (474..538) + Moda Historic Ferry Pier!
house(476, 114, 9, 13, "wall4", cumba=True)
house(487, 114, 9, 14, "wall1")
house(498, 115, 9, 13, "wall6", cumba=True)
house(509, 116, 9, 12, "wall7")
house(520, 116, 10, 13, "wall5")
tree(474, 124, 4)
cypress(516, 124, 13)
house(475, 125, 9, 14, "wall6", awning="gdg_r", cumba=True)
house(486, 125, 9, 15, "wall1", awning="gdg_b")
house(497, 125, 9, 13, "wall4", awning="gdg_y")
house(508, 125, 9, 14, "wall2", awning="gdg_g")

# Moda Historic Ferry Pier projecting into the water on the far right (519..538)
rect(519, 125, 19, 4, "stone3")
rect(522, 114, 13, 11, "marble")
for wx in (524, 528, 532):
    rect(wx, 117, 2, 4, "win")
roof(521, 113, 15, "roofgrey", "roofgrey2")
px(528, 105, "gold")

# Mini Kadikoy-Moda nostalgic tram parked/gliding on the Asian promenade
use("tram_asia")
rect(488, 123, 12, 4, "tram")
rect(489, 122, 10, 1, "tram2")
for twx in (490, 493, 496):
    rect(twx, 124, 2, 2, "win")
px(494, 121, "deck")
px(487, 125, "sun")
use("base")

# Warm waterfront streetlamps along BOTH European and Asian quays!
for lx in (-164, -134, -98, -62, -24, 2, 36, 76, 112, 266, 304, 344, 386, 424, 470, 504, 535):
    streetlamp(lx, 126 if lx > 200 else 124)

# --- 7. Bosphorus water, reflections, dolphins, fish & underwater Marmaray tunnel -----------------
rect(-OX, WATER, W, H - WATER, "water")
rect(-OX, 152, W, H - 152, "water3")
rect(-OX, 156, W, H - 156, "water_deep")

# Marmaray immersed sea-bed tunnel connecting Europe and Asia under the Bosphorus
rect(-OX, 158, W, 7, "tunnel")
rect(-OX, 157, W, 1, "tunnel_rim")
rect(-OX, 165, W, 1, "tunnel_rim")
for tx in range(-OX + 4, W - OX, 12):
    px(tx, 161, "gdg_b")
    px(tx + 1, 161, "water2")
# Sirkeci & Uskudar glowing tunnel station indicators
for stx in (-44, 290):
    rect(stx, 159, 6, 1, "gdg_y")

use("marmaray")
MX, MY = 150, 159
rect(MX, MY, 42, 4, "marmaray")
rect(MX, MY + 3, 42, 1, "marmaray_b")
for mwx in range(MX + 3, MX + 39, 4):
    rect(mwx, MY + 1, 2, 1, "sun")
px(MX + 42, MY + 1, "sun")
px(MX - 1, MY + 1, "gdg_r")

# Tiny deep-water Bosphorus fish swimming above the Marmaray tunnel
use("fish")
for fx, fy in ((40, 154), (274, 153), (446, 154)):
    rect(fx, fy, 3, 1, "fish")
    px(fx - 1, fy - 1, "fish")
    px(fx - 1, fy + 1, "fish")

# Playful Bosphorus dolphins breaching in the foreground water
use("dolphin")
for DX, DY in ((168, 144), (324, 146)):
    rect(DX, DY, 4, 1, "dolphin")
    rect(DX - 1, DY + 1, 6, 1, "dolphin")
    px(DX + 1, DY - 1, "dolphin")
    px(DX - 2, DY + 2, "foam")
    px(DX + 5, DY + 2, "foam")

# Surface ripples & sparkles
use("ripples")
random.seed(7)
for _ in range(240):
    xx, yy = random.randrange(W) - OX, random.randrange(WATER + 1, 152)
    rect(xx, yy, random.choice([3, 4, 6]), 1, random.choice(["water2", "water2", "water3"]))
SPARKLES = []
while len(SPARKLES) < 40:
    xx, yy = random.randrange(4, W - 4), random.randrange(WATER + 2, 151)
    if not 214 + OX <= xx <= 250 + OX:
        SPARKLES.append((xx, yy, random.choice([2, 3])))

# Shimmering night/sunset water reflections under landmarks & GDG bridge lights!
use("water_reflect")
for rx, rc in (
    (-114, "sun"),
    (-52, "sun2"),
    (24, "sun"),
    (74, "gdg_b"),
    (125, "sun"),
    (154, "gdg_b"),
    (174, "gdg_r"),
    (194, "gdg_y"),
    (214, "gdg_g"),
    (230, "sun"),
    (301, "sun2"),
    (390, "gdg_r"),
    (447, "sun"),
    (528, "sun2"),
):
    for ry, rw in ((134, 6), (137, 4), (140, 5), (143, 3), (146, 2)):
        rect(rx - rw // 2 + (ry % 2), ry, rw, 1, rc)

# Kiz Kulesi (Maiden's Tower) on its rocky islet (216..246)
use("islet")
rect(216, 139, 30, 4, "stone3")
rect(218, 137, 26, 2, "stone2")
rect(223, 120, 10, 17, "stone")
rect(225, 124, 2, 3, "win")
rect(229, 124, 2, 3, "win")
rect(222, 119, 12, 1, "stone3")
rect(225, 112, 6, 7, "stone")
for k in range(6):
    rect(225 + k // 2, 111 - k, 6 - k, 1, "roofgrey")
rect(234, 131, 6, 6, "wall2")
roof(233, 130, 8, "red")
px(228, 104, "flag")
px(229, 104, "flag")
px(228, 105, "flag")

use("beacon")
rect(227, 113, 2, 2, "sun")
px(226, 113, "sun2")
px(229, 113, "sun2")

# Three waterfront boats: Eminonu golden balik ekmek boat, Ayasofya fishing boat, Kadikoy boat
use("boat")
# Ornate golden Eminonu Balik Ekmek boat (-114, 140)
EBX, EBY = -114, 140
rect(EBX, EBY, 18, 2, "gold")
rect(EBX + 1, EBY + 2, 16, 1, "red")
rect(EBX + 2, EBY + 3, 14, 1, "red2")
rect(EBX + 3, EBY - 4, 12, 4, "gold")
rect(EBX + 2, EBY - 5, 14, 1, "red")
for ewx in (EBX + 5, EBX + 9, EBX + 12):
    rect(ewx, EBY - 3, 2, 2, "win")
# Tiny smoke puff from the grilled fish boat
px(EBX + 14, EBY - 7, "steam")
px(EBX + 15, EBY - 8, "cloud")

# Fishing boats (Eminonu & Haydarpasa)
for BX, BY in ((-48, 142), (402, 142)):
    rect(BX, BY, 16, 2, "boat")
    rect(BX + 1, BY + 2, 14, 1, "boat2")
    rect(BX + 2, BY + 3, 12, 1, "boat2")
    rect(BX + 9, BY - 4, 5, 4, "boat")
    rect(BX + 10, BY - 3, 2, 2, "win")
    rect(BX + 4, BY - 3, 1, 3, "deck")
    px(BX + 4, BY - 4, "funnel")
    for k in range(6):
        px(BX + 5 + k, BY - 4 - k // 2, "net")
    rect(BX + 11, BY - 1, 1, 6, "net")

# White-sailed Bosphorus sailboat gliding smoothly between the bridge and Asia!
use("sail")
SX, SY = 176, 138
rect(SX, SY, 14, 2, "hull")
rect(SX + 1, SY + 2, 12, 1, "gdg_b")
rect(SX + 6, SY - 11, 1, 11, "wood2")
for k in range(9):
    rect(SX + 7, SY - 10 + k, max(1, (k + 2) // 2), 1, "hull")
    rect(SX + 6 - max(1, k // 2), SY - 8 + k, max(1, k // 2), 1, "cloud2")
px(SX + 7, SY - 11, "gdg_r")

# Sehir Hatlari Vapur (city ferry) + rising steam puffs
use("ferry")
FX, FY = 44, 140
rect(FX, FY, 48, 4, "hull")
rect(FX + 2, FY + 4, 44, 2, "hull2")
rect(FX, FY + 1, 48, 1, "deck")
rect(FX + 6, FY - 5, 34, 5, "hull")
for wx in range(FX + 8, FX + 38, 3):
    rect(wx, FY - 3, 2, 2, "win")
rect(FX + 12, FY - 8, 24, 3, "hull2")
rect(FX + 21, FY - 13, 4, 5, "funnel")
rect(FX + 21, FY - 13, 4, 1, "deck")
rect(FX + 12, FY - 8, 24, 1, "deck")
rect(FX + 1, FY - 6, 1, 6, "deck")
rect(FX + 2, FY - 6, 3, 2, "flag")
rect(FX - 4, FY + 5, 6, 1, "foam")
rect(FX + 46, FY + 5, 5, 1, "foam")

use("steam1")
rect(FX + 20, FY - 16, 4, 2, "steam")
px(FX + 21, FY - 17, "cloud")
use("steam2")
rect(FX + 16, FY - 20, 5, 2, "cloud")
px(FX + 17, FY - 21, "steam")

FERRY_FROM, FERRY_TO, FERRY_S = -(FX + OX + 56), W - (FX + OX) + 8, 46
FERRY_DELAY = FERRY_S * (0 - FERRY_FROM) / (FERRY_TO - FERRY_FROM)

STYLE = f"""
.gb,.sp,.lit,.ns,.st2,.ng,.wr{{opacity:0}}
.hz{{opacity:.42}}
.bled-a,.bled-b{{opacity:.85}}
@media (prefers-color-scheme:dark){{.lit,.ns,.bled-a,.bled-b,.ng{{opacity:1}}.wr{{opacity:.62}}.sun{{opacity:0}}.cl{{opacity:.55}}.hz{{opacity:.22}}}}
:root[data-theme="dark"] .lit,:root[data-theme="dark"] .ns,:root[data-theme="dark"] .bled-a,:root[data-theme="dark"] .bled-b,:root[data-theme="dark"] .ng{{opacity:1}}
:root[data-theme="dark"] .wr{{opacity:.65}}
:root[data-theme="dark"] .sun{{opacity:0}}
:root[data-theme="dark"] .cl{{opacity:.55}}
:root[data-theme="dark"] .hz{{opacity:.22}}
:root[data-theme="light"] .lit,:root[data-theme="light"] .ns,:root[data-theme="light"] .ng,:root[data-theme="light"] .wr{{opacity:0}}
:root[data-theme="light"] .sun{{opacity:1}}
:root[data-theme="sunset"] .lit,:root[data-theme="sunset"] .bled-a,:root[data-theme="sunset"] .bled-b,:root[data-theme="sunset"] .ng{{opacity:.88}}
:root[data-theme="sunset"] .wr{{opacity:.5}}
:root[data-theme="sunset"] .ns{{opacity:.35}}
:root[data-theme="sunset"] .hz{{opacity:.3}}
:root[data-theme="sunset"] .sun{{opacity:1;filter:saturate(1.35)}}
.fe{{animation:fe {FERRY_S}s steps({FERRY_TO - FERRY_FROM}) -{FERRY_DELAY + 0.05:.2f}s infinite}}
@keyframes fe{{from{{transform:translateX({FERRY_FROM}px)}}to{{transform:translateX({FERRY_TO}px)}}}}
.sl{{animation:sl 26s steps(120) -6s infinite alternate}}
@keyframes sl{{from{{transform:translateX(-46px)}}to{{transform:translateX(120px)}}}}
.bln{{animation:bln 22s steps(64) -4s infinite alternate}}
@keyframes bln{{0%{{transform:translate(0,0)}}50%{{transform:translate(36px,-5px)}}100%{{transform:translate(72px,2px)}}}}
.mm{{animation:mm 11s steps(260) -3.8s infinite}}
@keyframes mm{{from{{transform:translateX(-380px)}}to{{transform:translateX(400px)}}}}
.fi{{animation:fi 16s steps(80) infinite alternate}}
@keyframes fi{{from{{transform:translateX(-18px)}}to{{transform:translateX(32px)}}}}
.ce{{animation:ce 8s steps(60) infinite}}
@keyframes ce{{from{{transform:translateX(-20px)}}to{{transform:translateX(44px)}}}}
.cw{{animation:cw 9s steps(60) -2s infinite}}
@keyframes cw{{from{{transform:translateX(26px)}}to{{transform:translateX(-38px)}}}}
.dl{{animation:dl 4.6s steps(3) -1.2s infinite}}
@keyframes dl{{0%,55%{{opacity:0;transform:translate(0,3px)}}68%{{opacity:1;transform:translate(3px,-1px)}}82%{{opacity:1;transform:translate(6px,0)}}95%,100%{{opacity:0;transform:translate(9px,3px)}}}}
.tr{{animation:tr 11s steps(56) -3s infinite alternate}}
@keyframes tr{{from{{transform:translateX(-16px)}}to{{transform:translateX(38px)}}}}
.tra{{animation:tra 10s steps(36) -2s infinite alternate}}
@keyframes tra{{from{{transform:translateX(-10px)}}to{{transform:translateX(16px)}}}}
.bob{{animation:bob 1.5s steps(1) infinite}}
@keyframes bob{{50%{{transform:translateY(1px)}}}}
.rp{{animation:rp 2.2s steps(1) infinite}}
@keyframes rp{{25%{{transform:translateX(1px)}}50%{{transform:translateX(2px)}}75%{{transform:translateX(1px)}}}}
.sp{{animation:sp 2.4s steps(1) infinite}}
@keyframes sp{{0%{{opacity:0}}65%{{opacity:1}}88%{{opacity:0}}}}
.bcn{{animation:bcn 1.8s steps(1) infinite}}
@keyframes bcn{{0%,48%{{opacity:.25}}52%,92%{{opacity:1}}100%{{opacity:.25}}}}
.av{{animation:av 1.6s steps(1) infinite}}
@keyframes av{{0%,55%{{opacity:.2}}60%,100%{{opacity:1}}}}
.st1{{animation:st1 1.4s steps(3) infinite}}
@keyframes st1{{0%{{opacity:.95;transform:translate(0,0)}}100%{{opacity:.2;transform:translate(-5px,-4px)}}}}
.st2{{animation:st2 1.4s steps(3) -0.7s infinite}}
@keyframes st2{{0%{{opacity:.85;transform:translate(0,0)}}100%{{opacity:.1;transform:translate(-8px,-6px)}}}}
.bled-a{{animation:bled 1.4s steps(1) infinite}}
.bled-b{{animation:bled 1.4s steps(1) -0.7s infinite}}
@keyframes bled{{0%,49%{{opacity:.35}}50%,100%{{opacity:1}}}}
.cl{{animation:cl 18s steps(24) infinite alternate}}
@keyframes cl{{to{{transform:translateX(24px)}}}}
.gl{{animation:gl 8s steps(16) infinite alternate}}
@keyframes gl{{50%{{transform:translate(10px,-3px)}}to{{transform:translate(20px,1px)}}}}
.ga{{animation:ga 0.75s steps(1) infinite}}
@keyframes ga{{49%{{opacity:0}}50%{{opacity:1}}}}
.gb{{animation:gb 0.75s steps(1) infinite}}
@keyframes gb{{49%{{opacity:1}}50%{{opacity:0}}}}
.tw{{animation:tw 2.8s steps(1) infinite}}
@keyframes tw{{60%{{opacity:.2}}75%{{opacity:1}}}}
:root[data-motion="off"] .fe,:root[data-motion="off"] .sl,:root[data-motion="off"] .bln,:root[data-motion="off"] .mm,:root[data-motion="off"] .fi,:root[data-motion="off"] .ce,:root[data-motion="off"] .cw,:root[data-motion="off"] .dl,:root[data-motion="off"] .tr,:root[data-motion="off"] .tra,:root[data-motion="off"] .bob,:root[data-motion="off"] .rp,:root[data-motion="off"] .sp,:root[data-motion="off"] .bcn,:root[data-motion="off"] .av,:root[data-motion="off"] .st1,:root[data-motion="off"] .st2,:root[data-motion="off"] .bled-a,:root[data-motion="off"] .bled-b,:root[data-motion="off"] .cl,:root[data-motion="off"] .gl,:root[data-motion="off"] .ga,:root[data-motion="off"] .gb,:root[data-motion="off"] .tw{{animation:none}}
"""


def runs(cells: dict[tuple[int, int], str]) -> str:
    out = []
    for y in range(H):
        x = 0
        while x < W:
            c = cells.get((x, y))
            if c is None:
                x += 1
                continue
            start = x
            while x < W and cells.get((x, y)) == c:
                x += 1
            out.append(f'<rect x="{start}" y="{y}" width="{x - start}" height="1" fill="{c}"/>')
    return "".join(out)


def lit(name: str) -> str:
    cells = {p: c for p, c in lights.get(name, {}).items() if layers[name].get(p) == C["win"]}
    if not cells:
        return ""
    keys = sorted(cells, key=lambda p: (p[0], p[1]))
    windows: list[list[tuple[int, int]]] = []
    for p in keys:
        if windows and any(abs(p[0] - q[0]) <= 1 and abs(p[1] - q[1]) <= 1 for q in windows[-1]):
            windows[-1].append(p)
        else:
            windows.append([p])
    steady = {p: LIT for i, w in enumerate(windows) if i % 4 for p in w}
    out = runs(steady)
    for k in range(3):
        cells = {p: LIT for i, w in enumerate(windows) if i % 4 == 0 and (i // 4) % 3 == k for p in w}
        if cells:
            out += f'<g class="tw" style="animation-delay:-{1.7 * k:.1f}s">{runs(cells)}</g>'
    return f'<g class="lit">{out}</g>'


def to_svg() -> str:
    body = []
    body.append(f'<g class="sun">{runs(layers["sun"])}</g>')
    body.append(f'<g class="ns">{runs(layers["nightsky"])}</g>')
    for i in range(len(CLOUDS)):
        body.append(
            f'<g class="cl" style="animation-duration:{30 + 7 * i}s;animation-delay:-{5 * i}s">'
            f"{runs(layers[f'cloud{i}'])}</g>"
        )
    body.append(f'<g class="bln">{runs(layers["balloon"])}</g>')
    body.append(f'<g class="hz">{runs(layers["haze"])}</g>')
    body.append(runs(layers["base"]) + lit("base"))
    body.append(f'<g class="ng">{runs(layers["night_glow"])}</g>')
    body.append(f'<g class="av">{runs(layers["aviation"])}</g>')
    body.append(f'<g class="bled-a">{runs(layers["bridge_led_a"])}</g>')
    body.append(f'<g class="bled-b">{runs(layers["bridge_led_b"])}</g>')
    body.append(f'<g class="ce">{runs(layers["cars_e"])}</g>')
    body.append(f'<g class="cw">{runs(layers["cars_w"])}</g>')
    body.append(f'<g class="tr">{runs(layers["tram"]) + lit("tram")}</g>')
    body.append(f'<g class="tra">{runs(layers["tram_asia"]) + lit("tram_asia")}</g>')
    body.append(f'<g class="rp">{runs(layers["ripples"])}</g>')
    body.append(f'<g class="wr rp">{runs(layers["water_reflect"])}</g>')
    for k in range(3):
        rects = "".join(
            f'<rect x="{sx}" y="{sy}" width="{sw}" height="1" fill="#ffffff"/>' for sx, sy, sw in SPARKLES[k::3]
        )
        body.append(f'<g class="sp" style="animation-delay:-{0.8 * k:.1f}s">{rects}</g>')
    body.append(runs(layers["islet"]) + lit("islet"))
    body.append(f'<g class="bcn">{runs(layers["beacon"])}</g>')
    for i in range(len(GULLS)):
        body.append(
            f'<g class="gl" style="animation-duration:{14 + 4 * i}s;animation-delay:-{3 * i}s">'
            f'<g class="ga" style="animation-delay:-{0.25 * i:.2f}s">{runs(layers[f"gull{i}a"])}</g>'
            f'<g class="gb" style="animation-delay:-{0.25 * i:.2f}s">{runs(layers[f"gull{i}b"])}</g></g>'
        )
    body.append(
        f'<g class="bob" style="animation-duration:2.2s;animation-delay:-0.9s">{runs(layers["boat"]) + lit("boat")}</g>'
    )
    body.append(f'<g class="sl"><g class="bob" style="animation-duration:1.9s">{runs(layers["sail"])}</g></g>')
    body.append(f'<g class="dl">{runs(layers["dolphin"])}</g>')
    body.append(f'<g class="fi">{runs(layers["fish"])}</g>')
    body.append(f'<g class="mm">{runs(layers["marmaray"])}</g>')
    body.append(
        f'<g class="fe"><g class="bob">{runs(layers["ferry"]) + lit("ferry")}'
        f'<g class="st1">{runs(layers["steam1"])}</g><g class="st2">{runs(layers["steam2"])}</g></g></g>'
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" shape-rendering="crispEdges" '
        f'role="img" aria-label="Dense panoramic pixel-art Istanbul skyline: Valens Aqueduct, Balat, Suleymaniye, Grand Bazaar, Hagia Sophia, Topkapi Palace, Galata Tower, simit cart and cats, Istiklal tram, Levent DevFest skyscrapers, Dolmabahce Palace, Ortakoy Mosque, GDG-lit Bosphorus Bridge with cars, sailboat, steaming ferry, underwater Marmaray train, Maiden\'s Tower, Kuzguncuk waterfront yalis, Uskudar tea garden and mosque, Camlica Mosque and TV Tower, Haydarpasa Station, and Kadikoy Moda Pier"><style>{" ".join(STYLE.split())}</style>'
        + "".join(body)
        + "</svg>\n"
    )


if __name__ == "__main__":
    svg = to_svg()
    for out in (ROOT / "app/static/img/skyline.svg", ROOT / "docs/overrides/assets/images/skyline.svg"):
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(svg)
        print(f"{out.relative_to(ROOT)}  {len(svg) / 1024:.0f} KB")
