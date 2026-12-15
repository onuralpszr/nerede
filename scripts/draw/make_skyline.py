"""Draw the pixel-art Istanbul skyline used by the app and the docs.

Ayasofya, houses and Galata Tower on the left, the Bosphorus Bridge, a vapur, a fishing
boat, Kız Kulesi, a mosque and Çamlıca Tower on the right, seagulls and clouds. Every pixel is a 1x1 SVG rect,
merged into horizontal runs so the file stays small.

Moving parts live in their own <g> layers and are animated with CSS inside the SVG,
so they also play when the file is used as a plain <img>: the vapur crosses the
Bosphorus, the water ripples and sparkles, gulls flap and drift, clouds drift. In
dark mode (the embedding page's color-scheme) the windows light up and a few twinkle.
Everything moves in whole pixels (steps()) and nothing moves under
prefers-reduced-motion: reduce; the first frame is the static picture.

    uv run scripts/draw/make_skyline.py
"""

import math
import random
from pathlib import Path

W, H = 480, 124
WATER = 92  # first row of water
OX = 80  # the scene is drawn in its own x coordinates, from -OX to W - OX; the first 320px version spans 0..320
ROOT = Path(__file__).resolve().parents[2]

C = {
    "sky": None,
    "cloud": "#ffffff",
    "cloud2": "#cfe9fb",
    "water": "#2b7bd6",
    "water2": "#4b9be8",
    "water3": "#1f62b8",
    "foam": "#ffffff",
    "stone": "#e3d5b8",
    "stone2": "#c9b793",
    "stone3": "#a8956f",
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
    "tree": "#3f9b4a",
    "tree2": "#2f7d3b",
    "tree3": "#5bb85f",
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
    "boat": "#e9e4d8",
    "boat2": "#c94a35",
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
    "tram": "#d92b2b",
    "tram2": "#f6f1e6",
    "cat": "#1e2433",
    "steam": "#eef6ff",
    "water_deep": "#144991",
    "tunnel": "#0d356e",
    "tunnel_rim": "#3a83d6",
    "marmaray": "#e9f0f8",
    "marmaray_b": "#2980e6",
    "dolphin": "#7fa8d4",
    "tea": "#c4452b",
}

# Each layer is its own pixel grid; to_svg() stacks them back to front:
# clouds, base (shores, bridge, water), ripples, sparkles, islet, gulls, ferry.
layers: dict[str, dict[tuple[int, int], str]] = {}
lights: dict[str, dict[tuple[int, int], str]] = {}  # night-time window lights, per layer
grid = layers.setdefault("base", {})
LIT = "#ffd66b"


def use(name):
    """Draw into another layer from here on."""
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
    """Stepped triangular roof sitting on row y, w wide."""
    for k in range((w + 1) // 2):
        rect(x + k, y - k, w - 2 * k, 1, c if k % 2 == 0 or not c2 else c2)


def house(x, base, w, h, wall, windows=True):
    rect(x, base - h, w, h, wall)
    roof(x - 1, base - h - 1, w + 2, "red", "red2")
    if windows:
        for wy in range(base - h + 2, base - 2, 4):
            for wx in range(x + 1, x + w - 1, 3):
                px(wx, wy, "win")
                px(wx, wy + 1, "win")


def tree(x, base, r):
    for dx in range(-r, r + 1):
        for dy in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r + 1:
                px(x + dx, base - r + dy, "tree" if (dx + dy) % 3 else "tree2")
    px(x - 1, base - r - 1, "tree3")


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


# --- sky -------------------------------------------------------------------------------------------
# Warm pixel sun (light mode)
use("sun")
for dx in range(-5, 6):
    for dy in range(-5, 6):
        d2 = dx * dx + dy * dy
        if d2 <= 16:
            px(312 + dx, 14 + dy, "sun")
        elif d2 <= 25 and (dx + dy) % 2 == 0:
            px(312 + dx, 14 + dy, "sun2")

# Pixel crescent moon & twinkling stars (dark mode)
use("nightsky")
for dx in range(-4, 5):
    for dy in range(-4, 5):
        if dx * dx + dy * dy <= 16 and (dx - 2) ** 2 + (dy + 1) ** 2 > 11:
            px(314 + dx, 13 + dy, "moon")
for sx, sy in (
    (-50, 9),
    (-20, 14),
    (8, 7),
    (46, 18),
    (82, 9),
    (118, 15),
    (144, 24),
    (172, 11),
    (212, 16),
    (254, 8),
    (284, 20),
    (336, 18),
    (368, 12),
    (390, 26),
    (-68, 22),
    (102, 26),
    (226, 28),
    (348, 30),
):
    px(sx, sy, "star")

CLOUDS = [(40, 10, 22), (150, 6, 16), (196, 22, 12), (240, 10, 24), (-62, 16, 18), (334, 8, 20), (380, 24, 12)]
for i, c in enumerate(CLOUDS):
    use(f"cloud{i}")
    cloud(*c)
GULLS = [(70, 26), (180, 36), (110, 50), (-36, 34), (352, 44)]
for i, (gx, gy) in enumerate(GULLS):
    use(f"gull{i}a")
    gull(gx, gy)
    use(f"gull{i}b")
    gull(gx, gy, GULL_DOWN)
use("base")

# --- far left: the historic peninsula with Ayasofya --------------------------------------------------
rect(-OX, 84, OX, WATER - 84, "stone2")
rect(-OX, 90, OX, 2, "stone3")
rect(-68, 64, 44, 22, "ochre")  # main block with buttresses
for bx in (-68, -58, -36, -27):
    rect(bx, 60, 3, 26, "ochre2")
for wx in range(-64, -28, 4):
    rect(wx, 70, 2, 3, "win")
    rect(wx, 78, 2, 3, "win")
for k in range(9):  # the great dome, flattened
    w = int(2 * math.sqrt(max(0, 13**2 - (k * 1.5) ** 2)))
    rect(-46 - w // 2, 63 - k, w, 1, "lead" if k % 3 else "lead2")
rect(-47, 52, 2, 3, "cap")
for cx in (-60, -32):  # half domes
    for k in range(4):
        w = int(2 * math.sqrt(max(0, 6**2 - (k * 1.6) ** 2)))
        rect(cx - w // 2, 63 - k, w, 1, "lead2")
for mx, top, c in ((-76, 36, "minaret"), (-71, 40, "ochre2"), (-22, 40, "minaret"), (-17, 36, "minaret")):
    rect(mx, top, 3, 86 - top, c)
    rect(mx - 1, top + 12, 5, 1, "cap")
    for k in range(5):
        rect(mx + (1 if k > 1 else 0), top - 1 - k, 3 - (2 if k > 1 else 0), 1, "cap")
for tx in (-6, -12):
    tree(tx, 86, 3)

# --- left shore: Levent skyline backdrop, houses, trees, Galata Tower, simit cart & cat --------------
# Distant Levent skyscraper silhouette (DevFest 2026 venue district) behind Beyoğlu hills
for lx, lw, lh in ((62, 8, 26), (72, 7, 32), (81, 9, 28), (92, 6, 22), (100, 7, 25)):
    rect(lx, 78 - lh, lw, lh, "levent")
    rect(lx + lw - 2, 78 - lh, 2, lh, "levent2")
    for wy in range(78 - lh + 3, 74, 4):
        for wx in range(lx + 1, lx + lw - 2, 2):
            px(wx, wy, "win")

rect(0, 84, 118, WATER - 84, "stone2")
rect(0, 90, 120, 2, "stone3")
walls = ["wall1", "wall2", "wall3", "wall4", "wall5", "wall2", "wall1", "wall3", "wall4", "wall5"]
x = 0
random.seed(19122026)
while x < 112:
    w = random.choice([7, 8, 9, 10])
    h = random.choice([10, 12, 14, 16])
    base = 84 if x > 30 else 86
    if not 14 <= x <= 30:  # gap for the tower
        house(x, base, w, h, walls[(x // 7) % len(walls)])
    x += w + 1
for tx in (36, 64, 92, 108):
    tree(tx, 84, 3)

# Iconic Eminönü / Karaköy red-and-white simit cart and tuxedo street cat on the quay
rect(6, 85, 5, 3, "tram")
rect(7, 83, 3, 2, "glass")
rect(5, 81, 7, 1, "tram")
px(6, 81, "tram2")
px(8, 81, "tram2")
px(10, 81, "tram2")
px(7, 88, "deck")
px(9, 88, "deck")
# Tiny tuxedo street cat sitting beside the cart
rect(13, 86, 2, 3, "cat")
px(13, 87, "hull")
px(13, 85, "cat")
px(14, 85, "cat")
px(15, 88, "cat")

# Nostalgic red İstiklal tram gliding along the shore promenade
use("tram")
TX, TY = 52, 86
rect(TX, TY - 4, 13, 4, "tram")
rect(TX + 1, TY - 5, 11, 1, "tram2")
for twx in (TX + 2, TX + 5, TX + 8, TX + 10):
    rect(twx, TY - 3, 2, 2, "win")
px(TX + 6, TY - 6, "deck")
px(TX + 13, TY - 2, "sun")
px(TX + 2, TY, "deck")
px(TX + 10, TY, "deck")
use("base")
# Galata Tower: stone cylinder, arched window ring, conical cap
rect(17, 40, 12, 46, "stone")
rect(17, 40, 2, 46, "stone2")
rect(27, 40, 2, 46, "stone2")
for wy in (50, 60, 70):
    for wx in (20, 23, 26):
        rect(wx, wy, 1, 3, "win")
rect(15, 38, 16, 2, "stone3")
for wx in range(16, 30, 2):
    rect(wx, 34, 1, 4, "win")
rect(16, 33, 14, 1, "stone3")
for k in range(13):
    rect(16 + k // 2, 32 - k, 14 - k, 1, "roofgrey" if k % 3 else "roofgrey2")
px(23, 18, "roofgrey2")
px(23, 17, "cap")

# --- Bosphorus Bridge -------------------------------------------------------------------------------
L, R, TOP, DECK = 128, 236, 46, 76
for tx in (L, R):
    rect(tx, TOP, 4, WATER - TOP, "bridge")
    rect(tx + 3, TOP, 1, WATER - TOP, "bridge2")
    for cy in (TOP + 4, TOP + 16, DECK - 6):
        rect(tx - 1, cy, 6, 2, "bridge2")
rect(110, DECK, 150, 3, "bridge")
rect(110, DECK + 3, 150, 1, "bridge2")
for xx in range(L + 2, R + 3):  # main cable, a parabola between the towers
    t = (xx - (L + 2)) / (R - L)
    yy = int(TOP + 2 + (DECK - TOP - 6) * (1 - (2 * t - 1) ** 2))
    px(xx, yy, "cable")
    if xx % 4 == 0:
        rect(xx, yy + 1, 1, DECK - yy - 1, "cable")
for side, sx, ex in ((-1, 110, L), (1, R + 4, 260)):  # side spans
    for xx in range(sx, ex):
        t = (xx - sx) / max(1, ex - sx)
        yy = int(DECK - 2 - (DECK - TOP - 4) * (t if side < 0 else 1 - t))
        px(xx, yy, "cable")

# GDG 4-color LED illumination along the 15 July Martyrs Bridge cables and towers
use("bridge_led")
gdg_cycle = ["gdg_b", "gdg_r", "gdg_y", "gdg_g"]
for idx, xx in enumerate(range(L + 4, R + 1, 6)):
    t = (xx - (L + 2)) / (R - L)
    yy = int(TOP + 2 + (DECK - TOP - 6) * (1 - (2 * t - 1) ** 2))
    c = gdg_cycle[idx % 4]
    px(xx, yy, c)
    px(xx, DECK, c)
for tx in (L, R):
    px(tx + 1, TOP - 1, "gdg_r")
    px(tx + 2, TOP - 1, "gdg_y")
use("base")

# --- right shore: hill, mosque with minarets, houses -------------------------------------------------
random.seed(1453)
for xx in range(246, W - OX):
    top = int(80 - 22 * math.sin(min(1.0, (xx - 246) / 60) * math.pi / 2))
    for yy in range(top, WATER):
        px(
            xx,
            yy,
            random.choice(["tree", "tree", "tree2", "tree3"])
            if yy < top + 3
            else random.choice(["tree2", "tree2", "tree", "tree2"]),
        )
for tx in (252, 262, 314):
    tree(tx, 78 if tx < 260 else 70, 4)
house(266, 86, 9, 10, "wall2")
house(290, 86, 8, 12, "wall1")
house(301, 88, 9, 10, "wall3")
# Çamlıca Tower on the far right of the hill
rect(362, 22, 4, 40, "minaret")
rect(365, 22, 1, 40, "stone2")
rect(359, 24, 10, 10, "glass")  # observation floors
rect(359, 24, 10, 1, "minaret")
rect(359, 29, 10, 1, "minaret")
rect(359, 33, 10, 1, "minaret")
rect(360, 18, 8, 4, "minaret")
rect(363, 6, 2, 12, "cap")
px(363, 5, "flag")
house(334, 88, 8, 11, "wall4")
house(374, 88, 9, 13, "wall5")
house(386, 90, 8, 9, "wall2")
for tx in (346, 396):
    tree(tx, 80, 3)
# mosque body and dome
rect(268, 54, 34, 12, "minaret")
for wx in range(271, 300, 4):
    rect(wx, 57, 1, 3, "win")
for k in range(10):
    w = int(2 * math.sqrt(max(0, 100 - k * k)))
    rect(285 - w // 2, 53 - k, w, 1, "dome" if k % 4 else "dome2")
for k in range(5):  # half domes
    w = int(2 * math.sqrt(max(0, 25 - k * k)))
    rect(274 - w // 2, 53 - k, w, 1, "dome2")
    rect(296 - w // 2, 53 - k, w, 1, "dome2")
rect(285, 40, 1, 4, "cap")
px(285, 39, "funnel")
for mx in (264, 305):
    rect(mx, 26, 3, 38, "minaret")
    rect(mx - 1, 38, 5, 1, "cap")
    for k in range(5):
        rect(mx + (1 if k > 1 else 0), 25 - k, 3 - (2 if k > 1 else 0), 1, "cap")

# --- water & underwater Marmaray tunnel ------------------------------------------------------------
rect(-OX, WATER, W, H - WATER, "water")
# Deeper Bosphorus channel band at the bottom for the iconic Marmaray underwater rail tunnel
rect(-OX, 111, W, H - 111, "water3")
rect(-OX, 115, W, H - 115, "water_deep")

# Marmaray immersed sea-bed tube connecting Europe (left) and Asia (right) under the Bosphorus!
rect(-OX, 117, W, 5, "tunnel")
rect(-OX, 116, W, 1, "tunnel_rim")
rect(-OX, 122, W, 1, "tunnel_rim")
for tx in range(-OX + 4, W - OX, 12):
    px(tx, 119, "gdg_b")
    px(tx + 1, 119, "sky" if False else "water2")

# Animated Marmaray commuter train gliding through the underwater sea tunnel
use("marmaray")
MX, MY = 135, 118
rect(MX, MY, 34, 3, "marmaray")
rect(MX, MY + 2, 34, 1, "marmaray_b")
for mwx in range(MX + 3, MX + 31, 4):
    rect(mwx, MY + 1, 2, 1, "sun")
px(MX + 34, MY + 1, "sun")
px(MX - 1, MY + 1, "gdg_r")

# Playful Bosphorus dolphins breaching in the foreground water
use("dolphin")
DX, DY = 166, 106
rect(DX, DY, 4, 1, "dolphin")
rect(DX - 1, DY + 1, 6, 1, "dolphin")
px(DX + 1, DY - 1, "dolphin")
px(DX - 2, DY + 2, "foam")
px(DX + 5, DY + 2, "foam")

# Üsküdar waterfront tea table & small cat on the Asian shore
use("base")
rect(248, 88, 6, 3, "stone")
rect(249, 86, 4, 2, "wall2")
px(250, 85, "tea")
px(252, 85, "tea")
rect(256, 88, 2, 2, "cat")
px(256, 87, "cat")

# Water ripples (surface rows only, staying clear of the Marmaray tunnel)
use("ripples")
random.seed(7)
for _ in range(155):
    xx, yy = random.randrange(W) - OX, random.randrange(WATER + 1, 111)
    rect(xx, yy, random.choice([3, 4, 6]), 1, random.choice(["water2", "water2", "water3"]))
# sparkles: hidden in the still picture; they blink in three groups (fewer repaints than one by one)
SPARKLES = []
while len(SPARKLES) < 26:  # absolute x, drawn straight into the SVG
    xx, yy = random.randrange(4, W - 4), random.randrange(WATER + 2, 110)
    if not 208 + OX <= xx <= 240 + OX:  # keep clear of the islet
        SPARKLES.append((xx, yy, random.choice([2, 3])))

# Kız Kulesi on its islet
use("islet")
rect(212, 98, 26, 4, "stone3")
rect(214, 96, 22, 2, "stone2")
rect(219, 80, 10, 16, "stone")
rect(221, 84, 2, 3, "win")
rect(225, 84, 2, 3, "win")
rect(218, 79, 12, 1, "stone3")
rect(221, 72, 6, 7, "stone")
for k in range(6):
    rect(221 + k // 2, 71 - k, 6 - k, 1, "roofgrey")
rect(230, 90, 5, 6, "wall2")
roof(229, 89, 7, "red")
px(224, 64, "flag")
px(225, 64, "flag")
px(224, 65, "flag")

# Blinking lighthouse beacon at Maiden's Tower
use("beacon")
rect(223, 73, 2, 2, "sun")
px(222, 73, "sun2")
px(225, 73, "sun2")

# Fishing boat (balıkçı teknesi), bobbing off the old city
use("boat")
BX, BY = -58, 100
rect(BX, BY, 16, 2, "boat")
rect(BX + 1, BY + 2, 14, 1, "boat2")
rect(BX + 2, BY + 3, 12, 1, "boat2")
rect(BX + 9, BY - 4, 5, 4, "boat")
rect(BX + 10, BY - 3, 2, 2, "win")
rect(BX + 4, BY - 3, 1, 3, "deck")  # the fisherman
px(BX + 4, BY - 4, "funnel")
for k in range(6):  # the rod and its line
    px(BX + 5 + k, BY - 4 - k // 2, "net")
rect(BX + 11, BY - 1, 1, 6, "net")

# Vapur (city ferry)
use("ferry")
FX, FY = 54, 100
rect(FX, FY, 46, 4, "hull")
rect(FX + 2, FY + 4, 42, 2, "hull2")
rect(FX, FY + 1, 46, 1, "deck")
rect(FX + 6, FY - 5, 32, 5, "hull")
for wx in range(FX + 8, FX + 36, 3):
    rect(wx, FY - 3, 2, 2, "win")
rect(FX + 12, FY - 8, 22, 3, "hull2")
rect(FX + 20, FY - 13, 4, 5, "funnel")
rect(FX + 20, FY - 13, 4, 1, "deck")
rect(FX + 12, FY - 8, 22, 1, "deck")
rect(FX + 1, FY - 6, 1, 6, "deck")
rect(FX + 2, FY - 6, 3, 2, "flag")
rect(FX - 4, FY + 5, 6, 1, "foam")
rect(FX + 44, FY + 5, 5, 1, "foam")

# Puffing ferry steam clouds above the yellow vapur funnel
use("steam1")
rect(FX + 19, FY - 16, 4, 2, "steam")
px(FX + 20, FY - 17, "cloud")
use("steam2")
rect(FX + 15, FY - 20, 5, 2, "cloud")
px(FX + 16, FY - 21, "steam")


# Ferry: enters at the left edge, leaves at the right, wraps around. The negative delay makes the
# first frame the drawn position, so a still image (or reduced motion) shows the original picture.
FERRY_FROM, FERRY_TO, FERRY_S = -(FX + OX + 52), W - (FX + OX) + 6, 130
FERRY_DELAY = FERRY_S * (0 - FERRY_FROM) / (FERRY_TO - FERRY_FROM)

STYLE = f"""
.gb,.sp,.lit,.ns,.st2{{opacity:0}}
.bled{{opacity:.45}}
@media (prefers-color-scheme:dark){{.lit,.ns,.bled{{opacity:1}}.sun{{opacity:0}}.cl{{opacity:.55}}}}
@media (prefers-reduced-motion:no-preference){{
.fe{{animation:fe {FERRY_S}s steps({FERRY_TO - FERRY_FROM}) -{FERRY_DELAY + 0.05:.2f}s infinite}}
@keyframes fe{{from{{transform:translateX({FERRY_FROM}px)}}to{{transform:translateX({FERRY_TO}px)}}}}
.mm{{animation:mm 26s steps(240) -9s infinite}}
@keyframes mm{{from{{transform:translateX(-260px)}}to{{transform:translateX(260px)}}}}
.dl{{animation:dl 9s steps(2) -2s infinite}}
@keyframes dl{{0%,72%{{opacity:0;transform:translate(0,2px)}}80%{{opacity:1;transform:translate(2px,0)}}88%{{opacity:1;transform:translate(4px,1px)}}94%,100%{{opacity:0;transform:translate(6px,2px)}}}}
.tr{{animation:tr 28s steps(36) -6s infinite alternate}}
@keyframes tr{{from{{transform:translateX(-14px)}}to{{transform:translateX(22px)}}}}
.bob{{animation:bob 2.4s steps(1) infinite}}
@keyframes bob{{50%{{transform:translateY(1px)}}}}
.rp{{animation:rp 7s steps(1) infinite}}
@keyframes rp{{25%{{transform:translateX(1px)}}50%{{transform:translateX(2px)}}75%{{transform:translateX(1px)}}}}
.sp{{animation:sp 6s steps(1) infinite}}
@keyframes sp{{0%{{opacity:0}}82%{{opacity:1}}90%{{opacity:0}}}}
.bcn{{animation:bcn 3.4s steps(1) infinite}}
@keyframes bcn{{0%,65%{{opacity:.2}}70%,92%{{opacity:1}}100%{{opacity:.2}}}}
.st1{{animation:st1 2.6s steps(2) infinite}}
@keyframes st1{{0%{{opacity:.9;transform:translate(0,0)}}100%{{opacity:.25;transform:translate(-3px,-3px)}}}}
.st2{{animation:st2 2.6s steps(2) -1.3s infinite}}
@keyframes st2{{0%{{opacity:.8;transform:translate(0,0)}}100%{{opacity:.1;transform:translate(-5px,-4px)}}}}
.bled{{animation:bled 4s steps(1) infinite}}
@keyframes bled{{50%{{opacity:1}}}}
.cl{{animation:cl 40s steps(10) infinite alternate}}
@keyframes cl{{to{{transform:translateX(10px)}}}}
.gl{{animation:gl 16s steps(8) infinite alternate}}
@keyframes gl{{50%{{transform:translate(8px,-2px)}}to{{transform:translate(16px,1px)}}}}
.ga{{animation:ga 5s steps(1) infinite}}
@keyframes ga{{45%{{opacity:0}}55%{{opacity:1}}}}
.gb{{animation:gb 5s steps(1) infinite}}
@keyframes gb{{45%{{opacity:1}}55%{{opacity:0}}}}
@media (prefers-color-scheme:dark){{
.tw{{animation:tw 5s steps(1) infinite}}
@keyframes tw{{60%{{opacity:.15}}75%{{opacity:1}}}}}}
}}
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
    """Window lights for one layer; every 4th window twinkles, in three groups out of phase."""
    cells = {p: c for p, c in lights.get(name, {}).items() if layers[name].get(p) == C["win"]}  # not painted over
    if not cells:
        return ""
    keys = sorted(cells, key=lambda p: (p[0], p[1]))
    windows: list[list[tuple[int, int]]] = []  # group pixels into windows (touching columns)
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
            f'<g class="cl" style="animation-duration:{34 + 9 * i}s;animation-delay:-{7 * i}s">'
            f"{runs(layers[f'cloud{i}'])}</g>"
        )
    body.append(runs(layers["base"]) + lit("base"))
    body.append(f'<g class="bled">{runs(layers["bridge_led"])}</g>')
    body.append(f'<g class="tr">{runs(layers["tram"]) + lit("tram")}</g>')
    body.append(f'<g class="rp">{runs(layers["ripples"])}</g>')
    for k in range(3):
        rects = "".join(
            f'<rect x="{sx}" y="{sy}" width="{sw}" height="1" fill="#ffffff"/>' for sx, sy, sw in SPARKLES[k::3]
        )
        body.append(f'<g class="sp" style="animation-delay:-{2 * k}s">{rects}</g>')
    body.append(runs(layers["islet"]) + lit("islet"))
    body.append(f'<g class="bcn">{runs(layers["beacon"])}</g>')
    for i in range(len(GULLS)):
        body.append(
            f'<g class="gl" style="animation-duration:{24 + 6 * i}s;animation-delay:-{5 * i}s">'
            f'<g class="ga" style="animation-delay:-{1.7 * i:.1f}s">{runs(layers[f"gull{i}a"])}</g>'
            f'<g class="gb" style="animation-delay:-{1.7 * i:.1f}s">{runs(layers[f"gull{i}b"])}</g></g>'
        )
    body.append(f'<g class="bob" style="animation-duration:3.1s;animation-delay:-1.2s">{runs(layers["boat"])}</g>')
    body.append(f'<g class="dl">{runs(layers["dolphin"])}</g>')
    body.append(f'<g class="mm">{runs(layers["marmaray"])}</g>')
    body.append(
        f'<g class="fe"><g class="bob">{runs(layers["ferry"]) + lit("ferry")}'
        f'<g class="st1">{runs(layers["steam1"])}</g><g class="st2">{runs(layers["steam2"])}</g></g></g>'
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" shape-rendering="crispEdges" '
        f'role="img" aria-label="Pixel-art Istanbul skyline: Hagia Sophia, Levent towers, Galata Tower, nostalgic tram, simit cart, cat, GDG-lit Bosphorus Bridge, underwater Marmaray train, dolphins, steaming ferry, fishing boat, Maiden\'s Tower lighthouse, Uskudar tea stand, mosque and Çamlıca Tower"><style>{" ".join(STYLE.split())}</style>'
        + "".join(body)
        + "</svg>\n"
    )


if __name__ == "__main__":
    svg = to_svg()
    for out in (ROOT / "app/static/img/skyline.svg", ROOT / "docs/overrides/assets/images/skyline.svg"):
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(svg)
        print(f"{out.relative_to(ROOT)}  {len(svg) / 1024:.0f} KB")
