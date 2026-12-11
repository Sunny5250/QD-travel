/* Official 0kzh/glisse v1.0.2 runtime compiled cleanly from glisse_src/ (zero external runtime deps). */
const glisse = (function () {
  const __mods = {
  "./svg": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.svg = svg;
exports.container = container;
const SVG = "http://www.w3.org/2000/svg";
let defs;
function svg(name, attributes) {
    const element = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes))
        element.setAttribute(key, String(value));
    return element;
}
/** The page's one hidden `<defs>`, where every filter lives. */
function container() {
    if (defs?.isConnected)
        return defs;
    const root = svg("svg", { width: 0, height: 0, "aria-hidden": "true" });
    root.style.cssText = "position:absolute;pointer-events:none";
    defs = svg("defs", {});
    root.append(defs);
    document.body.append(root);
    return defs;
}

  },
  "./hold": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.held = exports.HOLD = void 0;
/**
 * How long a touch rests on a control before it belongs to the control rather
 * than the page, as with UIScrollView's delay before its controls take a
 * touch. A quick swipe that starts on a control still scrolls the page; a
 * press held this long, or a drag already under way, keeps the touch.
 */
exports.HOLD = 150;
const held = (at, moved) => moved || performance.now() - at >= exports.HOLD;
exports.held = held;

  },
  "./spring": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.springing = void 0;
exports.within = within;
exports.prefersReducedMotion = prefersReducedMotion;
exports.createSpring = createSpring;
const moving = new Set();
// When a spring last moved or was set moving. One that's had no frame
// since, as on a page that isn't shown, isn't moving anything.
let stirred = -Infinity;
/** Whether any spring is in flight: something on the page is moving. */
const springing = () => moving.size > 0 && within(stirred, 250);
exports.springing = springing;
/** Whether `since`, a time by the clock, was less than `span` milliseconds ago. A clock set back counts as long ago. */
function within(since, span) {
    const ago = Date.now() - since;
    return ago >= 0 && ago < span;
}
let frame = 0;
let last = 0;
function advance(s, dt) {
    const x = s.value - s.target;
    const v = s.velocity;
    const half = s.damping / 2;
    const discriminant = half * half - s.stiffness;
    if (Math.abs(discriminant) < 1e-4) {
        const decay = Math.exp(-half * dt);
        const b = v + half * x;
        s.value = s.target + decay * (x + b * dt);
        s.velocity = decay * (v - half * b * dt);
    }
    else if (discriminant > 0) {
        const root = Math.sqrt(discriminant);
        const r1 = -half + root;
        const r2 = -half - root;
        const a = (v - r2 * x) / (r1 - r2);
        const b = x - a;
        s.value = s.target + a * Math.exp(r1 * dt) + b * Math.exp(r2 * dt);
        s.velocity = a * r1 * Math.exp(r1 * dt) + b * r2 * Math.exp(r2 * dt);
    }
    else {
        const omega = Math.sqrt(-discriminant);
        const decay = Math.exp(-half * dt);
        const cos = Math.cos(omega * dt);
        const sin = Math.sin(omega * dt);
        s.value = s.target + decay * (x * cos + ((v + half * x) / omega) * sin);
        s.velocity = decay * (v * cos - ((half * v + s.stiffness * x) / omega) * sin);
    }
}
function tick(time) {
    frame = 0;
    stirred = Date.now();
    const dt = Math.min(0.1, Math.max(0, (time - last) / 1000));
    last = time;
    for (const s of moving) {
        advance(s, dt);
        if (Math.abs(s.value - s.target) < 1e-4 && Math.abs(s.velocity) < 1e-3) {
            s.value = s.target;
            s.velocity = 0;
            moving.delete(s);
        }
        s.paint(s.value);
    }
    if (moving.size)
        frame = requestAnimationFrame(tick);
}
function prefersReducedMotion() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function createSpring(value, stiffness, damping, paint) {
    const s = { value, target: value, velocity: 0, stiffness, damping, paint };
    return {
        paint: () => paint(s.value),
        set(target, instant = false, velocity) {
            s.target = target;
            if (velocity !== undefined)
                s.velocity = velocity;
            if (instant || document.hidden || prefersReducedMotion()) {
                s.value = target;
                s.velocity = 0;
                moving.delete(s);
                paint(target);
                return;
            }
            moving.add(s);
            stirred = Date.now();
            if (!frame) {
                // Measure from the start of the current frame, so the next one
                // already shows a frame's worth of motion.
                last = Number(document.timeline?.currentTime ?? performance.now());
                frame = requestAnimationFrame(tick);
            }
        },
        tune(nextStiffness, nextDamping) {
            s.stiffness = nextStiffness;
            s.damping = nextDamping;
        },
        stop: () => {
            moving.delete(s);
        },
    };
}

  },
  "./lens": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.over = exports.unseen = exports.quiet = exports.flat = exports.REFRACTION = exports.boxUnits = void 0;
exports.edgeOf = edgeOf;
exports.distance = distance;
exports.outline = outline;
exports.depthOf = depthOf;
exports.lensMap = lensMap;
exports.lensField = lensField;
exports.shapeOf = shapeOf;
exports.tuning = tuning;
exports.whenIdle = whenIdle;
exports.onPress = onPress;
exports.whenCalm = whenCalm;
exports.whenShown = whenShown;
exports.understudy = understudy;
exports.liftAhead = liftAhead;
exports.mask = mask;
exports.createLens = createLens;
exports.createBackdropLens = createBackdropLens;
exports.fitBackdropLens = fitBackdropLens;
const spring_1 = require("./spring");
const svg_1 = require("./svg");
// Aave's light for dark and light surroundings.
const DARK = { angle: 45, glow: 0.4, spread: 0.5, glowPower: 1.5, edge: 0.5, edgeWidth: 2, edgePower: 1.5 };
const LIGHT = { angle: 30, glow: 0.4, spread: 0.5, glowPower: 2, edge: 0.5, edgeWidth: 1.5, edgePower: 1 };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
// erf(x) ≈ tanh(√π x)
const erf = (x) => Math.tanh(1.7724538509 * x);
// CSS's corner-shape makes a box's corners squarer than round: each is a
// superellipse, x^e + y^e = r^e from the corner's centre, where a round
// corner's exponent e is 2 and a squircle's 4. There's no formula for how far
// a point is from such a curve, so it's reckoned from the curve's level,
// r - (x^e + y^e)^(1/e). That reads short by the length of its gradient
// there, 16% short across a squircle's diagonal. Divided by that length it's
// the distance at the edge, where the rim's light and line are drawn. Further
// in, the length is eased to 1, as it is at the corner's centre, where the
// level is the distance again. In a squircle of 28px or more that's within
// 0.03px of the true distance across the rim's light, and within 3% of the
// radius anywhere.
// Where a point in a corner of the given exponent stands against its curve, `x` and `y` being from the corner's centre and both over 0.
function squarer(x, y, radius, exponent, edge) {
    // As shares of the greater of the two, so that no power overflows.
    const most = Math.max(x, y);
    const across = x / most;
    const down = y / most;
    const level = most * (across ** exponent + down ** exponent) ** (1 / exponent);
    // The way the curve faces there, and the length of its level's gradient.
    const nx = across ** (exponent - 1);
    const ny = down ** (exponent - 1);
    const length = Math.hypot(nx, ny);
    const slope = length / (level / most) ** (exponent - 1);
    const depth = radius - level;
    // Outside the curve there's no centre to ease towards.
    const eased = depth > 0 ? slope + ((1 - slope) * depth) / radius : slope;
    edge.distance = -Math.min(radius, depth / eased);
    edge.x = nx / length;
    edge.y = ny / length;
}
/**
 * Where a point stands against the edge of a rounded rectangle centred on the
 * origin, whose corners are of `radius` and curve by `exponent` (see `Shape`).
 */
function edgeOf(x, y, halfWidth, halfHeight, radius, exponent, edge) {
    const qx = Math.abs(x) - halfWidth + radius;
    const qy = Math.abs(y) - halfHeight + radius;
    if (qx > 0 && qy > 0) {
        if (exponent === 2 || radius <= 0) {
            const length = Math.hypot(qx, qy);
            edge.distance = length - radius;
            edge.x = qx / length;
            edge.y = qy / length;
        }
        else
            squarer(qx, qy, radius, exponent, edge);
    }
    else if (qx > qy) {
        edge.distance = qx - radius;
        edge.x = 1;
        edge.y = 0;
    }
    else {
        edge.distance = qy - radius;
        edge.x = 0;
        edge.y = 1;
    }
}
const measured = { distance: 0, x: 0, y: 0 };
// Signed distance to a rounded rectangle centred on the origin; negative
// inside. Its corners are round, or by `exponent` squarer.
function distance(x, y, halfWidth, halfHeight, radius, exponent = 2) {
    if (exponent !== 2) {
        edgeOf(x, y, halfWidth, halfHeight, radius, exponent, measured);
        return measured.distance;
    }
    const qx = Math.abs(x) - halfWidth + radius;
    const qy = Math.abs(y) - halfHeight + radius;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
}
/** A shape's edge as an SVG path, in px from its top left: for a shape whose corners no `rx` draws. */
function outline({ width, height, radius, exponent = 2 }) {
    let path = "";
    // Each corner in turn, clockwise from the top right, as 32 lines along its curve.
    const corners = [
        [width - radius, radius, 1, -1],
        [width - radius, height - radius, 1, 1],
        [radius, height - radius, -1, 1],
        [radius, radius, -1, -1],
    ];
    corners.forEach(([x, y, across, down], corner) => {
        for (let step = 0; step <= 32; step++) {
            // The curve runs from its side to its top or bottom: clockwise for two corners, and the other way for the two between.
            const angle = ((corner % 2 ? step : 32 - step) / 32) * (Math.PI / 2);
            const [u, v] = [Math.cos(angle) ** (2 / exponent), Math.sin(angle) ** (2 / exponent)];
            path += `${path ? "L" : "M"}${(x + across * radius * u).toFixed(2)} ${(y + down * radius * v).toFixed(2)}`;
        }
    });
    return `${path}Z`;
}
// The circular arc that sags by `sag` across `half`, scaled so its slope
// averages a half over that span.
function arc(sag, half) {
    const radius = (half * half + sag * sag) / (2 * sag);
    let sum = 0;
    for (let i = 0; i <= 200; i++) {
        const x = (i / 200) * half;
        const slope = x / Math.sqrt(radius * radius - x * x);
        sum += i === 0 || i === 200 ? slope / 2 : slope;
    }
    const mean = sum / 200;
    return { radius, scale: mean > 0 ? 0.5 / mean : 1 };
}
const slope = (x, { radius, scale }) => {
    const inside = Math.min(x, 0.999 * radius);
    return (inside / Math.sqrt(radius * radius - inside * inside)) * scale;
};
// How far a rounded bezel bends, from 1 at its edge to 0 where it meets the
// flat of the glass, `t` being how far in that is: a ray straight down
// through a squircle's surface, bent by glass of index 1.5, lands further in
// by the tangent of how far it turned, times the glass under it.
const BEZEL = (() => {
    const samples = new Float32Array(256);
    let most = 0;
    for (let i = 0; i < samples.length; i++) {
        const t = Math.max(0.004, i / (samples.length - 1));
        const surface = (1 - (1 - t) ** 4) ** 0.25;
        const incident = Math.atan((1 - t) ** 3 / surface ** 3);
        const refracted = Math.asin(Math.sin(incident) / 1.5);
        samples[i] = Math.tan(incident - refracted) * (0.6 + surface);
        most = Math.max(most, samples[i]);
    }
    return samples.map((sample) => sample / most);
})();
function bezel(t) {
    const at = clamp(t, 0, 1) * (BEZEL.length - 1);
    const lower = Math.floor(at);
    const a = BEZEL[lower];
    return a + (BEZEL[Math.min(lower + 1, BEZEL.length - 1)] - a) * (at - lower);
}
/** The width of the band that bends, in px. */
function depthOf({ width, height }, options) {
    const depth = options.depth * (options.relative ? Math.min(width, height) : 1);
    return options.maxDepth === undefined ? depth : Math.min(depth, options.maxDepth);
}
// A lens's pull at each point from its centre. Outside the lens, `edge` is
// all that's set.
function puller(shape, options) {
    const halfWidth = shape.width / 2;
    const halfHeight = shape.height / 2;
    const radius = clamp(shape.radius, 0, Math.min(halfWidth, halfHeight));
    const exponent = shape.exponent ?? 2;
    const depth = depthOf(shape, options);
    if (options.bezel) {
        // The way in from the rim, turned smoothly round each corner: that of a
        // rim whose corners are at least as round as the bezel is wide.
        const round = clamp(Math.max(radius, depth), 0, Math.min(halfWidth, halfHeight));
        return (x, y, pull) => {
            pull.edge = distance(x, y, halfWidth, halfHeight, radius, exponent);
            pull.x = pull.y = pull.amount = 0;
            if (pull.edge >= 0 || depth <= 0 || -pull.edge >= depth)
                return;
            const qx = Math.abs(x) - halfWidth + round;
            const qy = Math.abs(y) - halfHeight + round;
            if (qx > 0 && qy > 0) {
                // Round a squarer corner it turns as that corner's curve does, drawn
                // through the point: late, and then quickly, and as smoothly.
                const most = Math.max(qx, qy);
                const towardsX = exponent === 2 ? qx : (qx / most) ** (exponent - 1);
                const towardsY = exponent === 2 ? qy : (qy / most) ** (exponent - 1);
                const length = Math.hypot(towardsX, towardsY);
                pull.x = (Math.sign(x) * towardsX) / length;
                pull.y = (Math.sign(y) * towardsY) / length;
            }
            else if (qx > qy)
                pull.x = Math.sign(x);
            else
                pull.y = Math.sign(y);
            pull.amount = bezel(-pull.edge / depth);
        };
    }
    const dome = options.dome * (options.relative ? Math.min(shape.width, shape.height) : 1);
    const { splay } = options;
    const innerWidth = Math.max(0, halfWidth - depth);
    const innerHeight = Math.max(0, halfHeight - depth);
    const innerRadius = clamp(radius, 0, Math.min(innerWidth, innerHeight));
    const ramp = depth > 0 ? 1 / (depth * Math.SQRT2) : 1e6;
    const sag = Math.max(0.01, Math.min(dome, Math.min(halfWidth, halfHeight) - 1));
    const across = dome > 0 ? arc(sag, halfWidth) : null;
    const down = dome > 0 ? arc(sag, halfHeight) : null;
    const reach = 0.5 * Math.min(halfWidth, halfHeight);
    return (x, y, pull) => {
        pull.edge = distance(x, y, halfWidth, halfHeight, radius, exponent);
        pull.x = pull.y = pull.amount = 0;
        if (pull.edge >= 0)
            return;
        const ax = Math.abs(x);
        const ay = Math.abs(y);
        let dx = across ? Math.sign(x) * slope(ax, across) : clamp(x / halfWidth, -1, 1);
        let dy = down ? Math.sign(y) * slope(ay, down) : clamp(y / halfHeight, -1, 1);
        // Near the top and bottom the pull turns towards straight down and up,
        // near the sides towards straight across, keeping its strength.
        if (splay < 1 && reach > 0) {
            const keepX = Math.max(0, 1 - (halfHeight - ay) / reach) * (1 - splay);
            const keepY = Math.max(0, 1 - (halfWidth - ax) / reach) * (1 - splay);
            if (keepX > 0.001 || keepY > 0.001) {
                const before = Math.hypot(dx, dy);
                dx *= 1 - keepX;
                dy *= 1 - keepY;
                const after = Math.hypot(dx, dy);
                if (after > 0.001) {
                    dx *= before / after;
                    dy *= before / after;
                }
            }
        }
        pull.x = dx;
        pull.y = dy;
        pull.amount = 0.5 * (1 + erf(distance(x, y, innerWidth, innerHeight, innerRadius, exponent) * ramp));
    };
}
// Fully in once the pull reaches about a twentieth of its strength, and
// smoothed over the last pixel at the edge.
const bends = ({ edge, amount }) => Math.min(1, amount * 20, -edge);
/**
 * Draws a lens's map, after Aave's: within a band about `depth` wide around
 * the rim, each point shows content from further in, by the slope of a
 * shallow dome there (or as a bezel bends, see `LensOptions.bezel`), and the
 * rest is left as it is. The light is a glow along the light's axis and a
 * thin lit edge. Its alpha fades out where the bend does, so the middle
 * shows the content exactly: a displacement map can't hold "none" exactly in
 * a byte, and WebKit, which stretches the map across a long box, would
 * otherwise shift the middle by a pixel.
 */
function lensMap(shape, options, light, density) {
    const { width, height } = shape;
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const columns = Math.max(1, Math.round(width * density));
    const rows = Math.max(1, Math.round(height * density));
    const pullAcross = new Uint8ClampedArray(columns * rows * 4);
    const pullDown = new Uint8ClampedArray(columns * rows * 4);
    const caught = new Uint8ClampedArray(columns * rows * 4);
    const shapeMask = new Uint8ClampedArray(columns * rows * 4);
    const grey = (data, i, value, alpha = 255) => {
        data[i] = data[i + 1] = data[i + 2] = value;
        data[i + 3] = alpha;
    };
    const pullAt = puller(shape, options);
    const pull = { edge: 0, x: 0, y: 0, amount: 0 };
    const cos = Math.cos((light.angle * Math.PI) / 180);
    const sin = Math.sin((light.angle * Math.PI) / 180);
    const glowStart = (1 - light.spread) * Math.SQRT2;
    const glowRange = light.spread * Math.SQRT2;
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const i = (row * columns + column) * 4;
            const x = ((column + 0.5) / columns) * width - halfWidth;
            const y = ((row + 0.5) / rows) * height - halfHeight;
            pullAt(x, y, pull);
            const { edge, amount: falloff } = pull;
            // Smoothed over the last pixel at the edge.
            const inside = Math.round(255 * clamp(-edge, 0, 1));
            if (edge >= 0) {
                grey(shapeMask, i, 0, inside);
                grey(pullAcross, i, 128);
                grey(pullDown, i, 128);
                grey(caught, i, 128, 0);
                continue;
            }
            grey(shapeMask, i, Math.round(255 * falloff), inside);
            grey(pullAcross, i, Math.round((0.5 - 0.5 * pull.x * falloff) * 255));
            grey(pullDown, i, Math.round((0.5 - 0.5 * pull.y * falloff) * 255));
            const facing = Math.abs(clamp(x / halfWidth, -1, 1) * cos + clamp(y / halfHeight, -1, 1) * sin);
            const glow = glowRange > 0.001 ? light.glow * clamp((facing - glowStart) / glowRange, 0, 1) ** light.glowPower * falloff : 0;
            const rim = light.edge * Math.max(0, 1 + edge / light.edgeWidth) * facing ** light.edgePower;
            const amount = Math.min(1, glow + rim);
            grey(caught, i, Math.round(127 * amount + 128), Math.round(255 * bends(pull)));
        }
    }
    return { columns, rows, across: pullAcross, down: pullDown, light: caught, shape: shapeMask };
}
/**
 * A lens's pull as numbers, for drawing the lens rather than filtering with
 * it (see drawn.ts): four to each device pixel, the pull across and down
 * (each from -1 to 1, as the map's greys are from 0 to 255), how far the
 * lens bends there at all, and how far inside the lens's shape it is, both
 * from 0 to 1 as the map's alphas are.
 */
function lensField(shape, options, density) {
    const { width, height } = shape;
    const columns = Math.max(1, Math.round(width * density));
    const rows = Math.max(1, Math.round(height * density));
    const data = new Float32Array(columns * rows * 4);
    const pullAt = puller(shape, options);
    const pull = { edge: 0, x: 0, y: 0, amount: 0 };
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            pullAt(((column + 0.5) / columns) * width - width / 2, ((row + 0.5) / rows) * height - height / 2, pull);
            if (pull.edge >= 0)
                continue;
            const i = (row * columns + column) * 4;
            data[i] = pull.x * pull.amount;
            data[i + 1] = pull.y * pull.amount;
            data[i + 2] = Math.max(0, bends(pull));
            data[i + 3] = clamp(-pull.edge, 0, 1);
        }
    }
    return { columns, rows, data };
}
const encoded = new Map();
function encode(key, draw) {
    const cached = encoded.get(key);
    if (cached)
        return cached;
    const map = draw();
    const canvas = document.createElement("canvas");
    canvas.width = map.columns;
    canvas.height = map.rows;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context)
        return null;
    const image = context.createImageData(map.columns, map.rows);
    const png = (data) => {
        image.data.set(data);
        context.putImageData(image, 0, 0);
        return canvas.toDataURL();
    };
    const result = {
        across: png(map.across),
        down: png(map.down),
        light: png(map.light),
        shape: png(map.shape),
    };
    encoded.set(key, result);
    return result;
}
/** WebKit needs filters in bounding-box units. */
const boxUnits = () => /AppleWebKit\//.test(navigator.userAgent) && !/Chrom(?:e|ium)\//.test(navigator.userAgent);
exports.boxUnits = boxUnits;
const CHANNELS = ["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0"];
const matrix = (input, values, result) => (0, svg_1.svg)("feColorMatrix", { in: input, type: "matrix", values, result });
const sum = (a, b, k2, k3, result) => (0, svg_1.svg)("feComposite", { in: a, in2: b, operator: "arithmetic", k2, k3, result });
// Lens k's rays added up as content of its own colour: each colour keeps a
// third of its alpha, so content that's partly transparent adds back up to
// what it was, and its colour is tripled after.
function spread(k) {
    return [
        ...CHANNELS.map((channel, i) => matrix(`ray-${k}-${i}`, `${channel}  0 0 0 0.3333 0`, `light-${k}-${i}`)),
        sum(`light-${k}-0`, `light-${k}-1`, 1, 1, `light-${k}-01`),
        sum(`light-${k}-01`, `light-${k}-2`, 1, 1, `spread-${k}`),
        matrix(`spread-${k}`, "3 0 0 0 0  0 3 0 0 0  0 0 3 0 0  0 0 0 1 0", `bent-${k}`),
    ];
}
// Lens k's rays added up as ink (see graph): with alpha M, the most any colour
// covers, and each colour i, covering a_i in ink of colour c_i, as
// a_i c_i + P (M - a_i), with P the page's white or black. Put together at
// half strength, a colour at a time, so no step runs past full, and doubled.
function inked(k, page) {
    const white = page === "light" ? 1 : 0;
    const steps = [];
    // Colour i alone, over black (its ink colour) or off white (one less it).
    const own = (i) => [0, 1, 2]
        .map((r) => (r === i ? `${[0, 1, 2].map((c) => (c === i ? (white ? -1 : 1) : 0)).join(" ")} 0 ${white}` : "0 0 0 0 0"))
        .join("  ") + "  0 0 0 1 0";
    CHANNELS.forEach((_, i) => {
        const ray = `ray-${k}-${i}`;
        steps.push(
        // How much it covers, as an opaque grey, to find the most.
        matrix(ray, "0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1", `cover-${k}-${i}`), 
        // Its coverage alone.
        matrix(ray, "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", `covers-${k}-${i}`), 
        // What its colour gives over black, or takes from white.
        matrix(ray, own(i), `inks-${k}-${i}`));
    });
    steps.push((0, svg_1.svg)("feBlend", { in: `cover-${k}-0`, in2: `cover-${k}-1`, mode: "lighten", result: `most-${k}-01` }), (0, svg_1.svg)("feBlend", { in: `most-${k}-01`, in2: `cover-${k}-2`, mode: "lighten", result: `most-${k}` }), matrix(`most-${k}`, `0 0 0 0 ${white}  0 0 0 0 ${white}  0 0 0 0 ${white}  1 0 0 0 0`, `inked-${k}`));
    let at = `inked-${k}`;
    CHANNELS.forEach((_, i) => {
        // Raise the alpha by the colour's coverage, then take it off again with
        // what the colour gives or takes, so every step stays in range.
        const [gain, loss] = white ? [`covers-${k}-${i}`, `inks-${k}-${i}`] : [`inks-${k}-${i}`, `covers-${k}-${i}`];
        steps.push(sum(at, gain, i === 0 ? 0.5 : 1, 0.5, `inked-${k}-${i}a`), sum(`inked-${k}-${i}a`, loss, 1, -0.5, `inked-${k}-${i}b`));
        at = `inked-${k}-${i}b`;
    });
    const double = (0, svg_1.svg)("feComponentTransfer", { in: at, result: `bent-${k}` });
    double.append((0, svg_1.svg)("feFuncA", { type: "linear", slope: 2, intercept: 0 }));
    steps.push(double);
    return steps;
}
// A filter that leaves the content as it is but for each lens's rim, where
// it's displaced by the lens's map, once for each of red, green and blue as
// the glass disperses, and lit unless the glass paints its own light. Each
// lens's maps and passes are kept to the lens's own box, as Aave's are, so
// moving a lens over large content redraws only the lens, and two passes
// over the whole content put each lens's result in place.
//
// Content that isn't ink is split by keeping a third of each colour's ray
// and adding them up, which suits content of its own colour. Ink's colour is
// mostly its alpha, which that averages, so ink is drawn as it would look:
// with the alpha of whichever colour covers most, and each colour's own
// coverage made up from what's taken to be under it, white on a light page
// and black on a dark one. That's exact wherever the colours cover alike, as
// in the middle of a label and along its antialiased edges; only the fringes
// between them take the page's colour on trust. It's drawn normally, with no
// blend mode, so it looks the same wherever the page puts it.
function graph(lenses, box, standIn) {
    const unit = box ? "objectBoundingBox" : "userSpaceOnUse";
    const filter = (0, svg_1.svg)("filter", { filterUnits: unit, primitiveUnits: unit, "color-interpolation-filters": "sRGB" });
    if (box) {
        for (const [key, value] of Object.entries({ x: 0, y: 0, width: 1, height: 1 }))
            filter.setAttribute(key, String(value));
    }
    const single = lenses.length === 1;
    const parts = lenses.map(({ maps, shine, blur, ink }, k) => {
        // What's merged across lenses keeps a plain name when there's one lens.
        const merged = (name) => (single ? name : `${name}-${k}`);
        const image = (href, result) => (0, svg_1.svg)("feImage", { href, preserveAspectRatio: "none", result });
        const boxed = [
            image(maps.across, `across-${k}`),
            image(maps.down, `down-${k}`),
            image(maps.light, merged("raw")),
            (0, svg_1.svg)("feFlood", { "flood-color": "rgb(128, 128, 128)", result: `neutral-${k}` }),
        ];
        if (standIn)
            boxed.push(image(maps.shape, merged("shape")));
        filter.append(...boxed);
        // Each pull, with an alpha of one half for the direction it doesn't pull in.
        for (const pull of ["across", "down"]) {
            const half = (0, svg_1.svg)("feComponentTransfer", { in: `${pull}-grey-${k}`, result: `${pull}-pull-${k}` });
            half.append((0, svg_1.svg)("feFuncA", { type: "linear", slope: 0, intercept: 0.5 }));
            filter.append((0, svg_1.svg)("feComposite", { in: `${pull}-${k}`, in2: `neutral-${k}`, operator: "over", result: `${pull}-grey-${k}` }), half);
        }
        // Each colour's ray: the content displaced as far as that colour bends.
        // The first pass reads the whole content, so it's kept to the box
        // outright; what follows from it stays there.
        const rays = CHANNELS.map((_, i) => {
            const across = (0, svg_1.svg)("feDisplacementMap", {
                in: "SourceGraphic",
                in2: `across-pull-${k}`,
                xChannelSelector: "R",
                yChannelSelector: "A",
                result: `across-${k}-${i}`,
            });
            const down = (0, svg_1.svg)("feDisplacementMap", {
                in: `across-${k}-${i}`,
                in2: `down-pull-${k}`,
                xChannelSelector: "A",
                yChannelSelector: "R",
                result: `ray-${k}-${i}`,
            });
            boxed.push(across);
            filter.append(across, down);
            return [across, down];
        });
        filter.append(...(ink ? inked(k, ink) : spread(k)));
        // The blur, laid on as far as the rim bends: from the shape map's grey.
        let soften;
        if (blur) {
            soften = (0, svg_1.svg)("feGaussianBlur", { in: `bent-${k}`, result: `soft-${k}` });
            const weight = image(maps.shape, `weight-${k}`);
            boxed.push(weight);
            filter.append(weight, (0, svg_1.svg)("feColorMatrix", { in: `weight-${k}`, type: "matrix", values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0", result: `bends-${k}` }), soften, (0, svg_1.svg)("feComposite", { in: `soft-${k}`, in2: `bends-${k}`, operator: "in", result: `soft-in-${k}` }), (0, svg_1.svg)("feComposite", { in: `bent-${k}`, in2: `bends-${k}`, operator: "out", result: `sharp-${k}` }), (0, svg_1.svg)("feComposite", { in: `soft-in-${k}`, in2: `sharp-${k}`, operator: "arithmetic", k2: 1, k3: 1, result: `softened-${k}` }));
        }
        const bent = blur ? `softened-${k}` : `bent-${k}`;
        // The light on the rim, from its grey: added as white, or on a light page
        // as shade multiplied in.
        let lit = bent;
        let light;
        if (shine > 0) {
            const white = `0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 ${-128 / 255}`;
            const add = (0, svg_1.svg)("feComposite", { in: `glint-${k}`, in2: bent, operator: "arithmetic", k2: shine, k3: 1, result: `lit-${k}` });
            filter.append((0, svg_1.svg)("feColorMatrix", { in: merged("raw"), type: "matrix", values: white, result: `glint-${k}` }), add);
            light = (share) => add.setAttribute("k2", String(shine * share));
            lit = `lit-${k}`;
        }
        else if (shine < 0) {
            const values = (by) => {
                const row = `0 0 ${by} 0 ${1 - (128 * by) / 255}`;
                return `${row}  ${row}  ${row}  0 0 0 0 1`;
            };
            const shade = (0, svg_1.svg)("feColorMatrix", { in: merged("raw"), type: "matrix", values: values(shine), result: `shade-${k}` });
            filter.append(shade, (0, svg_1.svg)("feComposite", { in: `shade-${k}`, in2: bent, operator: "arithmetic", k1: 1, result: `lit-${k}` }));
            light = (share) => shade.setAttribute("values", values(shine * share));
            lit = `lit-${k}`;
        }
        // Where the map covers, the bent content, split by the map's own alpha.
        filter.append((0, svg_1.svg)("feComposite", { in: lit, in2: merged("raw"), operator: "in", result: merged("inside") }));
        return { boxed, rays, soften, light };
    });
    if (!single) {
        for (const name of ["raw", "inside", ...(standIn ? ["shape"] : [])]) {
            const merge = (0, svg_1.svg)("feMerge", { result: name });
            lenses.forEach((_, k) => merge.append((0, svg_1.svg)("feMergeNode", { in: `${name}-${k}` })));
            filter.append(merge);
        }
    }
    // Elsewhere the content as it was, split by the maps' alpha the other way,
    // so the two add back up exactly where it fades. A stand-in is then cut to
    // the lens's shape.
    filter.append((0, svg_1.svg)("feComposite", { in: "SourceGraphic", in2: "raw", operator: "out", result: "outside" }), (0, svg_1.svg)("feComposite", { in: "inside", in2: "outside", operator: "arithmetic", k2: 1, k3: 1, result: "seen" }));
    if (standIn)
        filter.append((0, svg_1.svg)("feComposite", { in: "seen", in2: "shape", operator: "in" }));
    return { filter, parts };
}
// Places each lens's maps and passes over content `across` by `down` px.
function place(graph, placed, across, down, box) {
    if (!box) {
        for (const [key, value] of Object.entries({ x: 0, y: 0, width: across, height: down })) {
            graph.filter.setAttribute(key, String(value));
        }
    }
    placed.forEach((lens, k) => {
        const part = graph.parts[k];
        const spectrum = [1 + 0.2 * lens.dispersion, 1 + 0.1 * lens.dispersion, 1];
        part.rays.forEach(([pullAcross, pullDown], i) => {
            pullAcross.setAttribute("scale", String((box ? lens.reach / across : lens.reach) * spectrum[i]));
            pullDown.setAttribute("scale", String((box ? lens.reach / down : lens.reach) * spectrum[i]));
        });
        // A blur of nothing is a tiny one: some browsers draw nothing at all for 0.
        const blur = Math.max(lens.blur, 0.01);
        part.soften?.setAttribute("stdDeviation", box ? `${blur / across} ${blur / down}` : String(blur));
        part.light?.(lens.light ?? 1);
        const rect = box
            ? { x: lens.x / across, y: lens.y / down, width: lens.width / across, height: lens.height / down }
            : { x: lens.x, y: lens.y, width: lens.width, height: lens.height };
        for (const element of part.boxed) {
            for (const [key, value] of Object.entries(rect))
                element.setAttribute(key, String(value));
        }
    });
}
// CSS's names for a corner's shape, each as the k of superellipse(k). A
// browser that knows `corner-shape` gives every shape that way when asked,
// by name or not.
const SHAPES = new Map([
    ["round", 1],
    ["squircle", 2],
    ["square", Infinity],
    ["bevel", 0],
    ["scoop", -1],
    ["notch", -Infinity],
]);
// How square the glass's corners are, as its `corner-shape` has them: the k of
// superellipse(k), 1 for round ones, which every corner is where the browser
// has no such property. One corner speaks for all four, as with the radius.
function squareness(style) {
    const shape = style.getPropertyValue("corner-top-left-shape").trim();
    const named = SHAPES.get(shape);
    if (named !== undefined)
        return named;
    const k = /^superellipse\(\s*(.+?)\s*\)$/.exec(shape)?.[1];
    if (!k)
        return 1;
    if (k.endsWith("infinity"))
        return k.startsWith("-") ? -Infinity : Infinity;
    const value = parseFloat(k);
    return Number.isFinite(value) ? value : 1;
}
// From here up a corner is within a thousandth of its radius of square.
const SQUARE = 10;
/**
 * The glass's size, its corner radius, in px, and how square its corners
 * are, or null while it has no size. Corners less square than round ones, cut
 * straight across or scooped out, are taken as round.
 */
function shapeOf(glass, style = getComputedStyle(glass)) {
    const width = glass.offsetWidth;
    const height = glass.offsetHeight;
    if (!width || !height)
        return null;
    const corner = style.borderTopLeftRadius;
    const k = squareness(style);
    // A square corner has no radius, whatever its border-radius says.
    const radius = k >= SQUARE
        ? 0
        : Math.min(width / 2, height / 2, corner.endsWith("%") ? (Math.min(width, height) * parseFloat(corner)) / 100 : parseFloat(corner) || 0);
    return k > 1 && radius > 0 ? { width, height, radius, exponent: 2 ** k } : { width, height, radius };
}
/** What says whether glass bends: `data-glisse-refraction="off"`, on it or on anything above it, and the nearest one says. */
exports.REFRACTION = "data-glisse-refraction";
/** Whether the glass is to stay flat: frosted, tinted and lit at its rim, but bending nothing. */
const flat = (glass) => glass.closest(`[${exports.REFRACTION}]`)?.getAttribute(exports.REFRACTION) === "off";
exports.flat = flat;
/** What a lens reads off its glass: how far it reaches, in px, and how far its colours split. */
function tuning(style, shape, options) {
    // The page's shine is negative on a light page, where the rim darkens.
    const page = parseFloat(style.getPropertyValue("--lg-lens-shine")) || 0;
    const tuned = options.strengthProperty ? parseFloat(style.getPropertyValue(options.strengthProperty)) : NaN;
    const own = page > 0 ? (options.darkStrength ?? options.strength) : options.strength;
    const strength = Number.isFinite(tuned) ? tuned : own;
    const split = options.dispersionProperty ? parseFloat(style.getPropertyValue(options.dispersionProperty)) : NaN;
    const dispersion = Number.isFinite(split) ? Math.max(0, split) : options.dispersion;
    const reach = strength * (options.bezel ? depthOf(shape, options) : Math.min(shape.width, shape.height));
    return { reach, dispersion, page };
}
// Draws the map for the glass's size, shape and light, or takes it from the
// cache, along with the reach, dispersion and shine read off the glass.
function fit(glass, options, sized = glass) {
    const style = getComputedStyle(glass);
    const shape = sized === glass ? shapeOf(glass, style) : shapeOf(sized);
    if (!shape)
        return null;
    const { width, height, radius } = shape;
    const { reach: bent, dispersion, page } = tuning(style, shape, options);
    // Flat glass keeps its lens, for the light on its rim, and bends nothing through it.
    const bends = !(0, exports.flat)(glass);
    const reach = bends ? bent : 0;
    const shine = options.paintsLight ? 0 : options.shine === undefined ? page : Math.sign(page) * options.shine;
    const density = Math.min(devicePixelRatio || 1, 2);
    // Glass that paints its own light uses only where the map bends, which is
    // the same on any page.
    const theme = page < 0 && !options.paintsLight ? LIGHT : DARK;
    const light = options.edgeWidth === undefined ? theme : { ...theme, edgeWidth: options.edgeWidth };
    const key = [width, height, radius, shape.exponent ?? 2, density, JSON.stringify(light), JSON.stringify(options)].join("|");
    const maps = encode(key, () => lensMap(shape, options, light, density));
    const blur = bends ? (options.blur ?? 0) : 0;
    // The page's shine is negative on a light page.
    const ink = options.ink ? (page < 0 ? "light" : "dark") : undefined;
    return maps ? { maps, key: `${key}|${shine}|${ink}`, shine, ink, blur, reach, dispersion, width, height } : null;
}
const surfaces = new Map();
let made = 0;
// Filters the content for wherever its active lenses stand now, giving the
// filter a new id whenever any of them has moved.
function render(surface) {
    const { content } = surface;
    const from = content.getBoundingClientRect();
    // A drawing has no offset size; its own, before any scale on it, is its client's.
    const across = content.offsetWidth ?? (content.clientWidth || from.width);
    const down = content.offsetHeight ?? (content.clientHeight || from.height);
    const shown = [];
    if (across && down) {
        // Each lens's box in the content's own pixels, past any scale on either.
        const unit = from.width / across || 1;
        for (const member of surface.members) {
            const at = member.glass.getBoundingClientRect();
            if (!member.fit || !at.width || !at.height)
                continue;
            const width = at.width / unit;
            const height = at.height / unit;
            // The glass may be scaled, as when it lifts: its reach is with it.
            const reach = member.fit.reach * (Math.min(width, height) / Math.min(member.fit.width, member.fit.height)) * member.amount;
            const { dispersion } = member.fit;
            const blur = member.fit.blur * member.amount;
            const light = member.options.lightLifts ? member.amount : 1;
            member.placed = { x: (at.left - from.left) / unit, y: (at.top - from.top) / unit, width, height, reach, dispersion, blur, light };
            shown.push(member);
        }
    }
    if (!shown.length) {
        surface.placed = "";
        content.style.removeProperty("filter");
        if (surface.standIn)
            content.style.removeProperty("visibility");
        surface.standIn = false;
        return;
    }
    const box = (0, exports.boxUnits)();
    const standIn = shown.some((member) => member.replaces);
    surface.standIn = standIn;
    const structure = shown.map((member) => member.fit.key).join("\n") + (standIn ? "\nstand-in" : "");
    if (structure !== surface.built || !surface.graph) {
        surface.graph?.filter.remove();
        surface.graph = graph(shown.map((member) => member.fit), box, standIn);
        (0, svg_1.container)().append(surface.graph.filter);
        surface.built = structure;
        surface.placed = "";
    }
    const placed = shown.map((member) => member.placed);
    const next = [
        across,
        down,
        ...placed.flatMap(({ x, y, width, height, reach, dispersion, blur, light = 1 }) => [x, y, width, height, reach, dispersion, blur, light]),
    ]
        .map((value) => value.toFixed(2))
        .join(" ");
    if (next === surface.placed)
        return;
    surface.placed = next;
    place(surface.graph, placed, across, down, box);
    surface.graph.filter.id = `${surface.name}-${++surface.version}`;
    content.style.filter = `url("#${surface.graph.filter.id}")`;
    for (const member of shown) {
        if (!member.replaces)
            continue;
        content.style.visibility = "visible";
        // What's replaced keeps everything but the lens's shape.
        const { x, y, width, height } = member.placed;
        const behind = member.replaces.getBoundingClientRect();
        const unit = from.width / across || 1;
        mask(member.replaces, {
            image: `url("${member.fit.maps.shape}"), linear-gradient(#000, #000)`,
            position: `${x + (from.left - behind.left) / unit}px ${y + (from.top - behind.top) / unit}px, 0 0`,
            size: `${width}px ${height}px, 100% 100%`,
        });
    }
}
/** Calls back once the page has a moment to spare; the function returned calls that off. */
function whenIdle(callback) {
    if ("requestIdleCallback" in window) {
        const handle = requestIdleCallback(callback, { timeout: 500 });
        return () => cancelIdleCallback(handle);
    }
    const handle = setTimeout(callback, 50);
    return () => clearTimeout(handle);
}
// When the page was last pressed, dragged or typed at, and whether a press is still down.
let touched = -Infinity;
let held = false;
let listening = false;
const pressing = new Set();
const releasing = new Set();
const touch = () => {
    touched = Date.now();
};
const listen = () => {
    if (listening)
        return;
    listening = true;
    const options = { capture: true, passive: true };
    for (const type of ["pointerdown", "pointerup", "keydown"])
        window.addEventListener(type, touch, options);
    window.addEventListener("pointerdown", () => {
        held = true;
        for (const pressed of [...pressing])
            pressed();
    }, options);
    const release = () => {
        if (!held)
            return;
        held = false;
        for (const released of [...releasing])
            released();
    };
    for (const type of ["pointerup", "pointercancel", "blur"])
        window.addEventListener(type, release, options);
    // A press let go of where the page doesn't hear of it is over by the next move without a button.
    window.addEventListener("pointermove", (event) => {
        if (event.buttons) {
            held = true;
            touch();
        }
        else
            release();
    }, options);
};
/** Calls back whenever a press begins anywhere on the page; the function returned stops that. */
function onPress(callback) {
    listen();
    pressing.add(callback);
    return () => void pressing.delete(callback);
}
// How long after the last press or key the page counts as left alone, and
// how long a rehearsal waits for that before it goes ahead regardless
// (unless a press is down: see whenCalm).
const CALM = 600;
const PATIENCE = 4000;
/**
 * `whenIdle`, once the page has been left alone and nothing on it is moving.
 * A control that comes into the page as part of something happening, as
 * inside a sheet that's opening, would otherwise rehearse in the middle of
 * it: a browser calls the gaps between an animation's frames idle.
 */
function whenCalm(callback) {
    listen();
    let since = Date.now();
    let cancel = () => { };
    let timer = 0;
    const check = () => {
        // Patience runs out on a page that keeps moving, never on a press that's
        // still down: what's drawn ahead in the middle of a drag is drawn over
        // whatever the drag is redrawing. It starts over once the press is let go.
        if (held) {
            const released = () => {
                releasing.delete(released);
                since = Date.now();
                check();
            };
            releasing.add(released);
            cancel = () => void releasing.delete(released);
            return;
        }
        if (((0, spring_1.within)(touched, CALM) || (0, spring_1.springing)()) && (0, spring_1.within)(since, PATIENCE)) {
            timer = window.setTimeout(check, 100);
            return;
        }
        cancel = whenIdle(callback);
    };
    check();
    return () => {
        clearTimeout(timer);
        cancel();
    };
}
/** `whenIdle`, on a page that's shown: a hidden page gets no frames, so there it waits until it is. */
function whenShown(callback) {
    let cancel = () => { };
    const start = () => {
        if (document.hidden)
            return;
        document.removeEventListener("visibilitychange", start);
        cancel = whenIdle(callback);
    };
    document.addEventListener("visibilitychange", start);
    start();
    return () => {
        document.removeEventListener("visibilitychange", start);
        cancel();
    };
}
/** Whether nothing should be drawn ahead: on a page that isn't shown, where frames don't come, or for someone who's asked for less to move or less transparency. */
const quiet = () => document.hidden || matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more), (prefers-reduced-motion: reduce)").matches;
exports.quiet = quiet;
/** Whether `control` isn't laid out, so has no first lift to draw ahead: off the page, undisplayed, or where nothing is drawn at all, as under a test's DOM. */
const unseen = (control) => !control.getClientRects().length;
exports.unseen = unseen;
/**
 * The style that lays a copy of a control over it, all but transparent and
 * out of reach: where a first lift is drawn ahead of the first press, with
 * what the control itself will be drawn with.
 */
const over = (control) => {
    // Sized from the control's own box rather than its whole-pixel offset
    // size, so that a control laid out on a fraction of a pixel is met exactly.
    const style = getComputedStyle(control);
    const edge = (side) => parseFloat(style[`border${side}Width`]) || 0;
    return (`position:absolute;inset:${-edge("Top")}px auto auto ${-edge("Left")}px;box-sizing:border-box;` +
        `width:calc(100% + ${edge("Left") + edge("Right")}px);height:calc(100% + ${edge("Top") + edge("Bottom")}px);` +
        `margin:0;opacity:0.01;pointer-events:none`);
};
exports.over = over;
/**
 * A copy of a control laid over it (see `over`), for a first lift to be
 * drawn on ahead of the first press: inside the control, so that nothing
 * around it gains a sibling; out of reach of pointer, keyboard and screen
 * reader; and nameless and roleless, so that a page that looks controls up,
 * or sends a form, finds only the real one.
 */
const HOOKS = ["data-testid", "data-test-id", "data-test", "data-cy", "data-qa"];
function understudy(control) {
    const copy = control.cloneNode(true);
    // Nothing a page, or a test of it, finds the control by is left on its copy.
    for (const named of [copy, ...copy.querySelectorAll("*")]) {
        for (const name of ["id", "role", "name", ...HOOKS])
            named.removeAttribute(name);
    }
    copy.inert = true;
    copy.setAttribute("aria-hidden", "true");
    copy.style.cssText += `;${(0, exports.over)(control)}`;
    control.append(copy);
    return copy;
}
/**
 * A browser readies what a lifted control is drawn with only as it's first
 * drawn, which holds the first lift up by a few frames. So while the page is
 * idle, `lift` is called with a fiftieth of a lift, too little to see, and
 * four frames on with none, unless the control is `held` by then. The
 * function returned calls it off.
 */
function liftAhead(lift, held) {
    let frames = 0;
    const cancel = whenShown(() => {
        if (held() || (0, exports.quiet)())
            return;
        frames = 4;
        lift(0.02);
        const next = () => {
            if (!frames)
                return;
            if (--frames)
                return void requestAnimationFrame(next);
            if (!held())
                lift(0);
        };
        requestAnimationFrame(next);
    });
    return () => {
        cancel();
        frames = 0;
    };
}
const MASKING = ["image", "position", "size", "repeat", "composite"];
// Masks an element with its layers excluding each other, or clears its mask.
function mask(element, layers) {
    for (const part of MASKING) {
        element.style.removeProperty(`-webkit-mask-${part}`);
        element.style.removeProperty(`mask-${part}`);
    }
    if (!layers)
        return;
    const values = { ...layers, repeat: "no-repeat", composite: "exclude" };
    for (const part of MASKING) {
        // Older WebKit knows only the prefixed names, and calls exclude xor.
        element.style.setProperty(`-webkit-mask-${part}`, part === "composite" ? "xor" : values[part]);
        element.style.setProperty(`mask-${part}`, values[part]);
    }
}
/**
 * Makes `glass` a lens over `content`, which must have room for the whole
 * lens. Given `replaces`, the content is a stand-in for it under the glass:
 * the content is shown only within the lens (keep it hidden otherwise), and
 * `replaces` is hidden there. Unless the glass paints its own light, the
 * glass's `--lg-lens-shine` sets the light on its rim: above 0 it brightens,
 * below 0 it darkens, as on a light page. Both it and the strength property
 * are read each time the lens becomes active or is refitted.
 */
function createLens(glass, content, options, replaces) {
    let surface = surfaces.get(content);
    if (!surface) {
        surface = {
            content,
            lenses: 0,
            members: [],
            name: `glisse-lens-${made++}`,
            standIn: false,
            built: "",
            placed: "",
            version: 0,
        };
        surfaces.set(content, surface);
    }
    const shared = surface;
    shared.lenses++;
    const member = { glass, options, replaces, amount: 1 };
    let active = false;
    const prepare = () => {
        member.fit = fit(glass, options) ?? undefined;
    };
    const lens = {
        setActive(next) {
            if (next === active)
                return;
            active = next;
            if (active) {
                shared.members.push(member);
                prepare();
            }
            else {
                shared.members.splice(shared.members.indexOf(member), 1);
                if (replaces)
                    mask(replaces);
            }
            render(shared);
        },
        update(amount) {
            if (amount !== undefined)
                member.amount = clamp(amount, 0, 1);
            if (active)
                render(shared);
        },
        refit() {
            if (!active)
                return;
            prepare();
            render(shared);
        },
        destroy() {
            lens.setActive(false);
            if (--shared.lenses > 0)
                return;
            shared.graph?.filter.remove();
            surfaces.delete(content);
        },
    };
    return lens;
}
/**
 * Bends the glass's backdrop with the same lens, unlit, as the glass bends
 * content of its own: a filter of its own, set as `--lg-filter` for its
 * `backdrop-filter`, rescaled as its bend grows. Its maps are those of the
 * glass's other lenses with the same options, so cost nothing more.
 */
function createBackdropLens(glass, options) {
    const name = `glisse-bend-${made++}`;
    let fitted = null;
    let built = null;
    let key = "";
    let amount = 0;
    let version = 0;
    const draw = () => {
        if (!fitted || !built)
            return;
        const { width, height, dispersion, blur } = fitted;
        const reach = fitted.reach * amount;
        place(built, [{ x: 0, y: 0, width, height, reach, dispersion, blur: blur * amount }], width, height, false);
        built.filter.id = `${name}-${++version}`;
        glass.style.setProperty("--lg-filter", `url("#${built.filter.id}")`);
    };
    return {
        update(next) {
            // In twentieths: each change rebuilds the backdrop's filter.
            next = Math.round(clamp(next, 0, 1) * 20) / 20;
            if (next === amount)
                return;
            amount = next;
            draw();
        },
        refit() {
            fitted = fit(glass, options);
            if (!fitted)
                return;
            if (fitted.key !== key) {
                built?.filter.remove();
                built = graph([{ maps: fitted.maps, shine: 0, blur: fitted.blur }], false, false);
                (0, svg_1.container)().append(built.filter);
                key = fitted.key;
            }
            draw();
        },
        destroy() {
            built?.filter.remove();
            built = null;
            glass.style.removeProperty("--lg-filter");
        },
    };
}
const backdrops = new Map();
/**
 * Fits glass that bends its own backdrop, as only Chromium can: a lens's
 * filter drawn for the glass's box, set as `--lg-filter` for its
 * `backdrop-filter`.
 */
function fitBackdropLens(glass, options, sized = glass) {
    const fitted = fit(glass, options, sized);
    if (!fitted)
        return;
    const { maps, key, shine, reach, dispersion, width, height } = fitted;
    const id = `${key}|${reach}|${dispersion}`;
    let name = backdrops.get(id);
    if (!name) {
        const built = graph([{ maps, shine }], false, false);
        place(built, [{ x: 0, y: 0, width, height, reach, dispersion, blur: 0 }], width, height, false);
        name = `glisse-backdrop-${backdrops.size}`;
        built.filter.id = name;
        (0, svg_1.container)().append(built.filter);
        backdrops.set(id, name);
    }
    glass.style.setProperty("--lg-filter", `url("#${name}") var(--lg-finish, saturate(1.5))`);
}

  },
  "./optics": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.drawsGlass = exports.drawsWhole = void 0;
exports.finishOf = finishOf;
exports.placed = placed;
exports.bevel = bevel;
exports.createOpticLens = createOpticLens;
const lens_1 = require("./lens");
// Glass over a picture, a video or a canvas draws all of itself. What's
// behind it is already pixels, so it's made a texture straight from the
// element, and one shader draws the glass's whole face from it, the same in
// every browser: bent through the bevel as Apple's own shader bends it, each
// colour a little further than the last, softened as far as the glass
// frosts, then saturated and tinted as the glass's CSS would.
//
// The bend is the system's: a point `depth` in from the edge by a share x of
// the bevel's width shows what's `bend * (1 - sqrt((2 - x) * x))` further
// in, along the way in from the rim. A bevel as wide as the glass makes it a
// dome, bending all the way to its middle: a lens.
//
// A still picture is uploaded once, and its glass drawn again only when it
// moves. A video or a canvas is uploaded each frame it's on screen, once
// however many glasses are over it.
const MEDIA = /^(IMG|VIDEO|CANVAS)$/;
const VERTEX = `#version 300 es
out vec2 st;
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  st = vec2(corner.x + 1.0, 1.0 - corner.y) * 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;
// Lengths are in the canvas's pixels. `under` is the media, which lies over
// `span` pixels with the glass's corner `origin` into it, `finest` being how
// many of its texels a pixel covers, as a level of detail.
//
// The colours split as the system's foreground pass splits them: seven
// readings along the bend, red weighted to the far end, blue to the near,
// green between.
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D under;
uniform vec2 size;
uniform float radius;
uniform float curve;
uniform float turn;
uniform float depth;
uniform float bend;
uniform float split;
uniform float zoom;
uniform float soft;
uniform float finest;
uniform vec2 origin;
uniform vec2 span;
uniform float saturation;
uniform float gain;
uniform vec3 light;
uniform vec4 tint;
uniform float backed;
uniform int count;
uniform vec4 boxes[4];
uniform float rounds[4];
uniform float curves[4];
uniform vec4 paints[4];
in vec2 st;
out vec4 colour;

// A coarse level read once shows its texels as blocks. Nine readings a texel
// apart, weighted as a Gaussian, one level finer, are as soft and smooth.
vec3 media(vec2 point, float level) {
  vec2 uv = (origin + point) / span;
  if (level < 0.5) return textureLod(under, uv, level).rgb;
  float finer = max(level - 1.0, 0.0);
  vec2 step_ = exp2(finer) / vec2(textureSize(under, 0));
  vec3 sum = textureLod(under, uv, finer).rgb * 4.0;
  sum += (textureLod(under, uv + vec2(step_.x, 0.0), finer).rgb + textureLod(under, uv - vec2(step_.x, 0.0), finer).rgb +
          textureLod(under, uv + vec2(0.0, step_.y), finer).rgb + textureLod(under, uv - vec2(0.0, step_.y), finer).rgb) * 2.0;
  sum += textureLod(under, uv + step_, finer).rgb + textureLod(under, uv - step_, finer).rgb +
         textureLod(under, uv + vec2(step_.x, -step_.y), finer).rgb + textureLod(under, uv + vec2(-step_.x, step_.y), finer).rgb;
  return sum / 16.0;
}

// The way a corner's curve faces where it passes through a point, the curve
// being x^e + y^e = 1: e is 2 for a circle's and more for a squarer one, as
// CSS's corner-shape has it (see lens.ts). The larger of the two is brought
// to 1 first, as a high power of a small number is nothing at all.
vec2 facing(vec2 at, float e) {
  return normalize(pow(at / max(at.x, at.y), vec2(e - 1.0)));
}

// The point of that curve in line with a point, from the corner's centre.
vec2 onto(vec2 at, float e) {
  float most = max(at.x, at.y);
  return at / (most * pow(pow(at.x / most, e) + pow(at.y / most, e), 1.0 / e));
}

// How far outside a rounded box's edge a point is, given how far past the
// centre of its nearest corner it is, the corner being r across. In a corner
// squarer than a circle's there's no formula for it: from the point of the
// curve it's in line with, it's a few steps along the curve to the nearest.
float outside(vec2 corner, float r, float e) {
  if (e == 2.0 || r <= 0.0 || corner.x <= 0.0 || corner.y <= 0.0)
    return length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - r;
  vec2 at = corner / r;
  vec2 near = onto(at, e);
  for (int i = 0; i < 6; i++) {
    vec2 along = facing(near, e).yx * vec2(-1.0, 1.0);
    near = onto(max(near + along * dot(at - near, along), 1e-6), e);
  }
  return sign(dot(at - near, facing(near, e))) * distance(at, near) * r;
}

// What's under the glass at a point: the media, if there is any, then each
// layer over it, a rounded box of one colour, softened as far as the frost.
vec4 seen(vec2 point, float level) {
  vec4 shown = backed > 0.5 ? vec4(media(point, level), 1.0) : vec4(0.0);
  float feather = max(1.0, exp2(soft) * 0.5);
  for (int i = 0; i < 4; i++) {
    if (i >= count) break;
    float away = outside(abs(point - boxes[i].xy) - boxes[i].zw + rounds[i], rounds[i], curves[i]);
    float cover = clamp(0.5 - away / feather, 0.0, 1.0) * paints[i].a;
    shown = shown * (1.0 - cover) + vec4(paints[i].rgb * cover, cover);
  }
  return shown;
}

void main() {
  vec2 point = st * size;
  vec2 from = point - size * 0.5;
  float edge = outside(abs(from) - size * 0.5 + radius, radius, curve);

  // The way in from the rim, turned smoothly round each corner.
  vec2 round = abs(from) - size * 0.5 + turn;
  vec2 out_ = round.x > 0.0 && round.y > 0.0
    ? sign(from) * (curve == 2.0 ? normalize(round) : facing(round, curve))
    : round.x > round.y ? vec2(sign(from.x), 0.0) : vec2(0.0, sign(from.y));

  float x = clamp(-edge / max(depth, 0.001), 0.0, 1.0);
  float pull = bend * (1.0 - sqrt((2.0 - x) * x));
  vec2 base = size * 0.5 + from / zoom - out_ * pull;
  vec2 spread = out_ * pull * split;
  // What's bent is also squeezed, so it's read a little softer.
  float level = max(0.0, finest + soft);

  vec4 shown;
  if (dot(spread, spread) < 0.04) {
    shown = seen(base, level);
  } else {
    // Read as softly as the readings are apart, so the colours run into each other and don't band.
    float wide = max(level, finest + log2(max(length(spread) / 3.0, 1.0)));
    vec4 a = seen(base + spread, wide);
    vec4 b = seen(base + spread * 0.6667, wide);
    vec4 c = seen(base + spread * 0.3333, wide);
    vec4 d = seen(base, wide);
    vec4 e = seen(base - spread * 0.3333, wide);
    vec4 f = seen(base - spread * 0.6667, wide);
    vec4 g = seen(base - spread, wide);
    shown = vec4(
      (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
      (b.g * 0.3333 + c.g * 0.6667 + d.g + e.g * 0.6667 + f.g * 0.3333) / 3.0,
      (e.b * 0.3333 + f.b * 0.6667 + g.b) * 0.5,
      (a.a + b.a + c.a + d.a + e.a + f.a + g.a) / 7.0
    );
  }

  // Colours are held times their alpha.
  shown.rgb = min(shown.rgb * gain, shown.a);
  float grey = dot(shown.rgb, vec3(0.2126, 0.7152, 0.0722));
  shown.rgb = clamp(mix(vec3(grey), shown.rgb, saturation), 0.0, shown.a);
  shown = shown * (1.0 - tint.a) + vec4(tint.rgb * tint.a, tint.a);

  // The rim catches the light as the system's key and fill highlights do: a
  // fine line along the edge and a soft glow inside it, brightest where they
  // face the light from the upper left and, less, its echo from the lower right.
  if (light.y > 0.0) {
    float line = clamp(1.0 + edge / light.x, 0.0, 1.0);
    float glow = clamp(1.0 + edge / light.z, 0.0, 1.0);
    float key = clamp(dot(out_, vec2(-0.7071, -0.7071)), 0.0, 1.0);
    float fill = clamp(dot(out_, vec2(0.7071, 0.7071)), 0.0, 1.0);
    float lit = light.y * (0.3 + 0.7 * max(key, 0.6 * fill)) * max(line * line, 0.45 * glow * glow);
    shown = shown * (1.0 - lit) + vec4(lit);
  }
  colour = shown * clamp(0.5 - edge, 0.0, 1.0);
}`;
const UNIFORMS = [
    "size",
    "radius",
    "curve",
    "turn",
    "depth",
    "bend",
    "split",
    "zoom",
    "soft",
    "finest",
    "origin",
    "span",
    "saturation",
    "gain",
    "light",
    "tint",
    "backed",
    "count",
    "boxes",
    "rounds",
    "curves",
    "paints",
];
let shared;
// How many contexts were lost one after another, each soon after it was made.
let losses = 0;
let made = 0;
function stage() {
    if (shared !== undefined)
        return shared;
    shared = null;
    if (typeof document === "undefined")
        return null;
    try {
        shared = build();
    }
    catch {
        // No WebGL 2 to be had: the glass bends its backdrop another way.
    }
    return shared;
}
function build() {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext?.("webgl2", { antialias: false, depth: false, stencil: false, premultipliedAlpha: true });
    const pen = document.createElement("canvas").getContext?.("2d", { willReadFrequently: true });
    if (!gl || !pen)
        return null;
    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
    ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        return null;
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, "under"), 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.enable(gl.SCISSOR_TEST);
    // A lost context comes back as a new stage, and every texture with it;
    // one lost again and again isn't asked for any more.
    canvas.addEventListener("webglcontextlost", () => {
        // One the browser took back from a hidden page says nothing of the next,
        // and one that lasted a while was a good one.
        if (document.visibilityState !== "hidden")
            losses = performance.now() - made > 10_000 ? 1 : losses + 1;
        shared = losses > 3 ? null : undefined;
        for (const source of sources.values())
            source.texture = null;
    }, { once: true });
    made = performance.now();
    // WebKit readies a shader for the GPU only as it first draws with it, which holds a frame up for some 50ms: it
    // draws once now, so the first glass to be lifted doesn't wait for that.
    const blank = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, blank);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.viewport(0, 0, 1, 1);
    gl.scissor(0, 0, 1, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    pen.drawImage(canvas, 0, 0);
    gl.deleteTexture(blank);
    const at = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]));
    return { canvas, gl, at, largest: Math.min(Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096, 8192), pen };
}
// How long a picture read for glass is kept once no glass is over it, in ms:
// a menu opened over it again, as one asked for at the pointer is time after
// time, then has it ready, where reading it anew would hold up its first frame.
const KEPT = 30_000;
const sources = new Map();
/** The media's own size, in its pixels, or null until it has one. */
function natural(media) {
    const [width, height] = media instanceof HTMLImageElement
        ? [media.naturalWidth, media.naturalHeight]
        : media instanceof HTMLVideoElement
            ? [media.videoWidth, media.videoHeight]
            : [media.width, media.height];
    if (!width || !height)
        return null;
    if (media instanceof HTMLImageElement && !media.complete)
        return null;
    if (media instanceof HTMLVideoElement && media.readyState < 2)
        return null;
    return [width, height];
}
// What the media shows now. A video says when it has a new frame, where the
// browser tells (its time moves on between frames too); a canvas can't say,
// so it's taken to change every frame.
const showing = ({ media, shot }, frame) => media instanceof HTMLImageElement
    ? decodedAs(media)
    : media instanceof HTMLVideoElement
        ? (shot ?? media.currentTime)
        : (media.dataset.glisseVer ?? frame);
const decodes = new WeakMap();
// WebKit gives a texture black for a picture it has loaded but not yet
// decoded, and says nothing when it has: a picture shows something else once
// it's decoded, so it's taken again then.
function decodedAs(picture) {
    const of = picture.currentSrc || picture.src;
    if (typeof picture.decode !== "function")
        return of;
    let decode = decodes.get(picture);
    if (decode?.of !== of) {
        const made = { of, done: false };
        decodes.set(picture, (decode = made));
        const settle = () => void (made.done = true);
        picture.decode().then(settle, settle);
    }
    return decode.done ? of : `${of} `;
}
// Follows the media for as long as glass is over it: a picture or video that
// loads something else may be readable where the last wasn't, and a video's
// frames are counted as they're shown.
function watch(source) {
    const video = source.media;
    if (video instanceof HTMLCanvasElement)
        return;
    const loaded = () => {
        if (!source.barred)
            return;
        source.barred = false;
        const again = [...source.again];
        source.again.clear();
        for (const draw of again)
            draw();
    };
    const event = video instanceof HTMLVideoElement ? "loadeddata" : "load";
    video.addEventListener(event, loaded);
    source.unwatch = () => video.removeEventListener(event, loaded);
    if (!(video instanceof HTMLVideoElement) || !video.requestVideoFrameCallback)
        return;
    source.shot = 0;
    const next = () => {
        if (!source.held)
            return;
        source.shot++;
        video.requestVideoFrameCallback(next);
    };
    video.requestVideoFrameCallback(next);
}
/** Brings the source's texture up to date. False until there's something to show. */
function refresh(on, source, frame) {
    if (source.barred)
        return false;
    if (source.frame === frame)
        return !!source.texture;
    source.frame = frame;
    const { media } = source;
    // Taken off the page, it's shown as it last was: a canvas removed may have nothing left to read.
    if (!media.isConnected)
        return !!source.texture;
    if (media instanceof HTMLCanvasElement)
        painted = true;
    const own = natural(media);
    if (!own)
        return !!source.texture;
    const shows = showing(source, frame);
    if (source.texture && shows === source.shows)
        return true;
    const { gl } = on;
    if (!source.texture) {
        source.texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, source.texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    else
        gl.bindTexture(gl.TEXTURE_2D, source.texture);
    try {
        const fits = Math.min(1, on.largest / own[0], on.largest / own[1]);
        if (fits < 1) {
            // Too large for a texture: scaled down on a canvas first.
            const paper = on.pen.canvas;
            paper.width = Math.floor(own[0] * fits);
            paper.height = Math.floor(own[1] * fits);
            on.pen.drawImage(media, 0, 0, paper.width, paper.height);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
            [source.width, source.height] = [paper.width, paper.height];
        }
        else {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, media);
            [source.width, source.height] = own;
        }
    }
    catch {
        source.barred = true;
        gl.deleteTexture(source.texture);
        source.texture = null;
        for (const lens of source.lenses)
            lens.bar();
        return false;
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    source.shows = shows;
    source.version++;
    return true;
}
/** How far a filter's `name()` goes, as a number: 1 where it has none. */
function amountOf(filter, name) {
    const [, amount, percent] = new RegExp(`${name}\\(\\s*([\\d.]+)(%?)\\s*\\)`).exec(filter) ?? [];
    return amount ? parseFloat(amount) / (percent ? 100 : 1) : 1;
}
/**
 * How glass finishes what's behind it before its tint, as styles.css does:
 * brightened by `gain`, which clips its highlights, then saturated. Read from
 * its `--lg-filter` where that's set, else from `--lg-gain` and `--lg-saturate`.
 */
function finishOf(style) {
    const filter = style.getPropertyValue("--lg-filter");
    if (filter.trim())
        return { gain: amountOf(filter, "brightness"), saturation: amountOf(filter, "saturate") };
    const gain = parseFloat(style.getPropertyValue("--lg-gain"));
    const saturation = parseFloat(style.getPropertyValue("--lg-saturate"));
    return { gain: Number.isFinite(gain) ? gain : 1, saturation: Number.isFinite(saturation) ? saturation : 1.5 };
}
/** Where the media's pixels lie on the page: its box, as `object-fit` and `object-position` place them in it. */
function placed(media, own, style) {
    const box = media.getBoundingClientRect();
    const fit = style.objectFit;
    if (fit === "fill" || !fit)
        return box;
    const across = box.width / own[0];
    const down = box.height / own[1];
    let scale = fit === "cover" ? Math.max(across, down) : fit === "contain" ? Math.min(across, down) : 1;
    // `none` shows the media at its own size, as the layout sizes it; a transform scales that too.
    if (fit === "none" || fit === "scale-down") {
        const laid = media.offsetWidth ? box.width / media.offsetWidth : 1;
        scale = fit === "none" ? laid : Math.min(laid, across, down);
    }
    const width = own[0] * scale;
    const height = own[1] * scale;
    const [x = "50%", y = "50%"] = style.objectPosition.split(" ");
    const along = (value, free, laid) => value.endsWith("%") ? (free * parseFloat(value)) / 100 : (parseFloat(value) || 0) * laid;
    return new DOMRect(box.x + along(x, box.width - width, media.offsetWidth ? box.width / media.offsetWidth : 1), box.y + along(y, box.height - height, media.offsetHeight ? box.height / media.offsetHeight : 1), width, height);
}
const lenses = new Set();
let ticking = 0;
let frames = 0;
// Whether a canvas was read this frame.
let painted = false;
// A canvas the page draws afresh each frame, as WebGL's is, shows nothing
// until it's drawn that frame. So over a canvas the next tick is asked for
// only once this frame's callbacks have asked for theirs, in a task of its
// own: it then comes after them, whichever of them began first.
const LATER = -1;
let after;
function later() {
    if (!after) {
        after = new MessageChannel();
        after.port1.onmessage = () => {
            if (ticking === LATER)
                ticking = lenses.size ? requestAnimationFrame(tick) : 0;
        };
    }
    ticking = LATER;
    after.port2.postMessage(0);
}
function tick() {
    frames++;
    painted = false;
    const on = stage();
    if (on) {
        for (const lens of lenses)
            lens.draw(on, frames);
    }
    else {
        // The context was lost and no other is to be had.
        for (const lens of [...lenses])
            lens.bar(true);
        lenses.clear();
    }
    if (!lenses.size)
        ticking = 0;
    else if (painted && typeof MessageChannel !== "undefined")
        later();
    else
        ticking = requestAnimationFrame(tick);
}
const colours = new Map();
let swatch;
// A CSS colour as red, green, blue and alpha, each from 0 to 1.
function parse(colour) {
    let parsed = colours.get(colour);
    if (parsed)
        return parsed;
    if (swatch === undefined) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        swatch = canvas.getContext("2d", { willReadFrequently: true });
    }
    const pen = swatch;
    if (!pen)
        return [0, 0, 0, 0];
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = "#0000";
    pen.fillStyle = colour;
    pen.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 0] = pen.getImageData(0, 0, 1, 1).data;
    parsed = [r / 255, g / 255, b / 255, a / 255];
    if (colours.size > 64)
        colours.clear();
    colours.set(colour, parsed);
    return parsed;
}
/** Whether glass over `source` draws all of itself: it's a picture, a video or a canvas, and there's WebGL 2. */
const drawsWhole = (source) => MEDIA.test(source.tagName) && !!stage();
exports.drawsWhole = drawsWhole;
/** Whether there's WebGL 2 to draw glass with at all. */
const drawsGlass = () => !!stage();
exports.drawsGlass = drawsGlass;
/** How wide the glass's bevel is, in px: `--lg-glass-depth` of half its shorter side when that's set. */
function bevel(style, shape, options) {
    const share = parseFloat(style.getPropertyValue("--lg-glass-depth"));
    return Number.isFinite(share) ? (Math.max(0, Math.min(1, share)) * Math.min(shape.width, shape.height)) / 2 : (0, lens_1.depthOf)(shape, options);
}
// A box the size of the lens with its corners, as a mask.
const hole = (shape) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${shape.width} ${shape.height}' preserveAspectRatio='none'>${shape.exponent ? `<path d='${(0, lens_1.outline)(shape)}'/>` : `<rect width='${shape.width}' height='${shape.height}' rx='${shape.radius}'/>`}</svg>`)}")`;
/**
 * Makes `glass` a lens that draws its whole face, in a canvas kept inside
 * it, under everything else it holds: `media` bent, and over it the layers
 * of `optic`. It follows the glass and what's under it by itself, each
 * frame, so `update` does nothing.
 */
function createOpticLens(glass, media, options, optic = {}) {
    const { layers, replaces, tune, instead } = optic;
    let other = null;
    const layer = document.createElement("i");
    layer.className = "lg-drawn";
    layer.setAttribute("aria-hidden", "true");
    const canvas = document.createElement("canvas");
    const to = canvas.getContext("2d");
    layer.append(canvas);
    let source = media ? sources.get(media) : undefined;
    if (media && !source) {
        source = { media, texture: null, width: 0, height: 0, shows: undefined, frame: -1, version: 0, barred: false, lenses: new Set(), held: 0, again: new Set() };
        sources.set(media, source);
    }
    if (source && !source.held++) {
        clearTimeout(source.spare);
        source.unwatch?.();
        watch(source);
    }
    const from = source ?? null;
    // A lens that's lifted later, as a thumb is, has its stage and its picture made ready meanwhile, so its first
    // lift doesn't wait on either. Not for someone who's asked for less transparency, who is shown neither.
    const ready = (0, lens_1.whenIdle)(() => {
        if (gone || matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more)").matches)
            return;
        const on = stage();
        if (on && from && !from.texture && media instanceof HTMLImageElement)
            refresh(on, from, frames);
    });
    const boxes = new Float32Array(16);
    const rounds = new Float32Array(4);
    const curves = new Float32Array(4);
    const paints = new Float32Array(16);
    let active = false;
    let gone = false;
    let shape = null;
    let depth = 0;
    let bend = 0;
    let dispersion = 0;
    let blur = 0;
    let saturation = 1.5;
    let gain = 1;
    let zoom = 1;
    let last = "";
    let was = "";
    let cut = "";
    let masked = "";
    let style = null;
    let fit = null;
    const read = () => {
        style = getComputedStyle(glass);
        fit = media ? getComputedStyle(media) : null;
        shape = (0, lens_1.shapeOf)(glass, style);
        if (!shape)
            return;
        if (tune) {
            depth = (tune.depth * Math.min(shape.width, shape.height)) / 2;
            // Flat, it shows what's under it where it is, at its own size (see lens.ts).
            const bends = !(0, lens_1.flat)(glass);
            bend = bends ? tune.bend * depth : 0;
            ({ dispersion, blur } = tune);
            saturation = tune.saturate ?? 1.5;
            gain = 1;
            zoom = bends ? (tune.zoom ?? 1) : 1;
        }
        else {
            depth = bevel(style, shape, options);
            const tuned = (0, lens_1.tuning)(style, shape, options);
            // The strength is a share of the bevel's width, and pulls from half that far (see lens.ts).
            bend = (tuned.reach / Math.max((0, lens_1.depthOf)(shape, options), 0.001)) * depth * 0.5;
            dispersion = tuned.dispersion;
            const frost = parseFloat(style.getPropertyValue("--lg-blur"));
            blur = Number.isFinite(frost) ? frost : 3;
            ({ gain, saturation } = finishOf(style));
            const grown = parseFloat(style.getPropertyValue("--lg-glass-zoom"));
            zoom = Number.isFinite(grown) ? Math.max(0.25, Math.min(8, grown)) : 1;
        }
        cut = replaces ? hole(shape) : "";
        // Read again with nothing changed, as after each render, what's drawn still stands.
        const now = [shape.width, shape.height, shape.radius, shape.exponent ?? 2, depth, bend, dispersion, blur, saturation, gain, zoom].join("|");
        if (now === was)
            return;
        was = now;
        last = "";
        masked = "";
    };
    const show = (on) => {
        if (on) {
            if (layer.parentNode !== glass)
                glass.prepend(layer);
        }
        else {
            layer.remove();
            glass.removeAttribute("data-drawn");
        }
    };
    // The media has loaded something else, which may be readable: the lens draws again.
    const retry = () => {
        if (gone || !other)
            return;
        other.setActive(false);
        other.destroy();
        other = null;
        if (!active)
            return;
        active = false;
        lens.setActive(true);
    };
    const drawn = {
        bar(lost) {
            // With layers of its own to draw, the lens goes on drawing those.
            if (layers && !lost)
                return;
            show(false);
            if (replaces)
                (0, lens_1.mask)(replaces);
            masked = "";
            from?.lenses.delete(drawn);
            lenses.delete(drawn);
            if (other || !instead)
                return;
            other = instead();
            if (!lost)
                from?.again.add(retry);
            if (active)
                other.setActive(true);
        },
        draw(on, frame) {
            if (!to || !shape || !style)
                return;
            // Laid out at another size, as a menu's card is while it grows, it has
            // another shape: only glass scaled as it stands keeps the one it had.
            if (glass.offsetWidth !== shape.width || glass.offsetHeight !== shape.height) {
                read();
                if (!shape)
                    return;
            }
            const at = glass.getBoundingClientRect();
            if (!at.width || !at.height || at.bottom < 0 || at.right < 0 || at.top > innerHeight || at.left > innerWidth)
                return;
            // Hidden, as it is for someone who's asked for less transparency, it isn't drawn.
            if (layer.checkVisibility?.() === false)
                return;
            const density = Math.min(devicePixelRatio || 1, 2);
            let box = at;
            // A picture that can't be read is left out, as if there were none.
            const backing = from && !(from.barred && layers) ? from : null;
            if (backing && media && fit) {
                if (!refresh(on, backing, frame))
                    return;
                const own = natural(media);
                if (!own)
                    return;
                box = placed(media, own, fit);
                if (!box.width || !box.height)
                    return;
            }
            // React may have replaced everything in the glass.
            if (layer.parentNode !== glass)
                show(true);
            // Over media the drawing is solid, and covers what it replaces by itself.
            if (replaces && !backing) {
                const behind = replaces.getBoundingClientRect();
                const unit = replaces.offsetWidth ? behind.width / replaces.offsetWidth : 1;
                const position = `${((at.x - behind.x) / unit).toFixed(2)}px ${((at.y - behind.y) / unit).toFixed(2)}px, 0 0`;
                const size = `${(at.width / unit).toFixed(2)}px ${(at.height / unit).toFixed(2)}px, 100% 100%`;
                if (position + size !== masked) {
                    masked = position + size;
                    (0, lens_1.mask)(replaces, { image: `${cut}, linear-gradient(#000, #000)`, position, size });
                }
            }
            // Each layer's box, from the glass's corner, and its colour.
            let count = 0;
            for (const each of layers?.() ?? []) {
                if (count === 4)
                    break;
                const its = each.getBoundingClientRect();
                if (!its.width || !its.height)
                    continue;
                const look = getComputedStyle(each);
                const [r, g, b, a] = parse(look.backgroundColor);
                const alpha = a * (parseFloat(look.opacity) || 0);
                if (alpha <= 0)
                    continue;
                const grown = each.offsetWidth ? its.width / each.offsetWidth : 1;
                boxes.set([
                    (its.x + its.width / 2 - at.x) * density,
                    (its.y + its.height / 2 - at.y) * density,
                    (its.width / 2) * density,
                    (its.height / 2) * density,
                ], count * 4);
                const cornered = (0, lens_1.shapeOf)(each, look);
                rounds[count] = (cornered?.radius ?? 0) * grown * density;
                curves[count] = cornered?.exponent ?? 2;
                paints.set([r, g, b, alpha], count * 4);
                count++;
            }
            const tint = style.backgroundColor;
            const key = [
                (at.x - box.x).toFixed(2),
                (at.y - box.y).toFixed(2),
                at.width.toFixed(2),
                at.height.toFixed(2),
                box.width.toFixed(2),
                box.height.toFixed(2),
                density,
                depth,
                bend,
                dispersion,
                blur,
                tint,
                backing?.version,
                count,
                count ? boxes.subarray(0, count * 4).join() + rounds.subarray(0, count).join() + curves.subarray(0, count).join() + paints.subarray(0, count * 4).join() : "",
            ].join("|");
            if (key === last)
                return;
            last = key;
            const width = Math.round(at.width * density);
            const height = Math.round(at.height * density);
            const { gl, at: set } = on;
            // The stage is made anew to be made larger, which is slow: it's given
            // room to spare, so that glass growing frame by frame, as a pressed
            // one may, has it made anew once rather than every frame.
            const roomy = (side) => Math.ceil((side * 1.25) / 64) * 64;
            if (on.canvas.width < width)
                on.canvas.width = roomy(width);
            if (on.canvas.height < height)
                on.canvas.height = roomy(height);
            // The glass may be scaled, and everything about it with it.
            const scale = (Math.min(at.width, at.height) / Math.min(shape.width, shape.height)) * density;
            const round = Math.min(Math.max(shape.radius, depth), Math.min(shape.width, shape.height) / 2);
            gl.viewport(0, 0, width, height);
            gl.scissor(0, 0, width, height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, backing?.texture ?? null);
            gl.uniform1f(set.backed, backing ? 1 : 0);
            gl.uniform1i(set.count, count);
            if (count) {
                gl.uniform4fv(set.boxes, boxes);
                gl.uniform1fv(set.rounds, rounds);
                gl.uniform1fv(set.curves, curves);
                gl.uniform4fv(set.paints, paints);
            }
            gl.uniform2f(set.size, width, height);
            gl.uniform1f(set.radius, shape.radius * scale);
            gl.uniform1f(set.curve, shape.exponent ?? 2);
            gl.uniform1f(set.turn, round * scale);
            gl.uniform1f(set.depth, depth * scale);
            gl.uniform1f(set.bend, bend * scale);
            gl.uniform1f(set.split, 0.2 * dispersion);
            gl.uniform1f(set.zoom, zoom);
            gl.uniform2f(set.origin, (at.x - box.x) * density, (at.y - box.y) * density);
            gl.uniform2f(set.span, box.width * density, box.height * density);
            // A Gaussian of this deviation is about as soft as a texel 2.5 deviations wide.
            const texels = from ? Math.max(from.width / (box.width * density), from.height / (box.height * density)) : 1;
            gl.uniform1f(set.finest, Math.log2(Math.max(texels, 1e-3)));
            gl.uniform1f(set.soft, Math.log2(Math.max(1, 2.5 * blur * scale)));
            gl.uniform1f(set.saturation, saturation);
            gl.uniform1f(set.gain, gain);
            gl.uniform3f(set.light, 1.5 * density, tune?.rim ?? 0, Math.max(1.5 * density, 0.07 * Math.min(width, height)));
            gl.uniform4f(set.tint, ...parse(tint));
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            else
                to.clearRect(0, 0, width, height);
            // The stage draws from its bottom left.
            to.drawImage(on.canvas, 0, on.canvas.height - height, width, height, 0, 0, width, height);
            // Only now is there a face to show in place of the glass's own frost.
            if (!glass.hasAttribute("data-drawn"))
                glass.setAttribute("data-drawn", "whole");
        },
    };
    const lens = {
        setActive(next) {
            if (next === active)
                return;
            active = next;
            if (instead && !other && (layers ? !stage() : from?.barred)) {
                other = instead();
                if (stage())
                    from?.again.add(retry);
            }
            if (other)
                return other.setActive(next);
            if (active) {
                if ((from?.barred && !layers) || !stage())
                    return;
                read();
                show(true);
                from?.lenses.add(drawn);
                lenses.add(drawn);
                // Drawn now, not on the next frame: glass first seen, or just lifted, would be a frame without its bend.
                drawn.draw(stage(), frames);
                ticking ||= requestAnimationFrame(tick);
            }
            else {
                show(false);
                if (replaces)
                    (0, lens_1.mask)(replaces);
                masked = "";
                from?.lenses.delete(drawn);
                lenses.delete(drawn);
            }
        },
        update(amount) {
            other?.update(amount);
        },
        refit() {
            if (other)
                other.refit();
            else if (active)
                read();
        },
        destroy() {
            if (gone)
                return;
            gone = true;
            ready();
            lens.setActive(false);
            other?.destroy();
            from?.again.delete(retry);
            if (!from || !media || --from.held > 0)
                return;
            from.spare = setTimeout(() => {
                if (from.held)
                    return;
                from.unwatch?.();
                if (from.texture && shared)
                    shared.gl.deleteTexture(from.texture);
                from.texture = null;
                if (sources.get(media) === from)
                    sources.delete(media);
            }, KEPT);
        },
    };
    return lens;
}

  },
  "./drawn": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.drawsLens = void 0;
exports.createDrawnLens = createDrawnLens;
const lens_1 = require("./lens");
const optics_1 = require("./optics");
// WebKit (Safari, and every browser on iOS) can't filter a backdrop with a
// lens, and bends content with one slowly: it displaces on the CPU, about
// 20ms for each of a lens's six passes over a lens 420 by 235 at 2x, however
// small the filter's other steps. So there, glass over marked content draws
// its bent rim itself. The content is painted on a canvas and made a
// texture, and each frame the glass has moved over it, a shader bends the
// part under the glass through the lens's own pull (see lens.ts), frosts and
// tints it as the glass's CSS does, and lays it over the glass's rim, fading
// out where the bend does. The middle of the glass stays the page itself,
// behind the glass's own frost.
//
// Content that fits a texture is painted whole, once, and again only when it
// changes; moving it under the glass, as scrolling it does, or the glass over
// it, paints nothing. Painting a canvas and uploading it is most of what this
// costs in Safari, which reads an accelerated canvas back from the GPU to do
// it, so that's done once however many lenses are over the content and
// however they move. Larger content, or content that changes every frame (a
// video or a canvas), is painted only under each glass, each frame it moves.
//
// What's painted is what a canvas can draw: images, video, other canvases,
// text, background colours, linear gradients and background images. Anything
// else under the rim (borders, shadows, SVG, other gradients, images from
// another origin that don't allow it) is left as the page shows it, unbent.
// After the paint, each lens costs its own size alone: four small draws on
// the GPU, and a copy onto its canvas.
/** Whether this browser draws its lenses rather than filtering with them. */
const drawsLens = () => (0, lens_1.boxUnits)() && !!stage();
exports.drawsLens = drawsLens;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
// The shaders. The lens first bends what's under it: each colour is read
// from as far in as it bends, by the lens's pull, `field` (lensField). What
// it shows is then softened as the glass's frost softens its backdrop, by a
// Gaussian blur across and then down, and last saturated and tinted as the
// glass is, and faded out where the lens doesn't bend. Bending comes before
// the frost, as it does where the browser filters: frost that was bent with
// the content would be squeezed with it, into streaks along the rim.
//
// A step drawn into a texture is drawn the right way up for the next to read
// (`st`); the last, drawn on the canvas, is turned over (`uv`).
const VERTEX = `#version 300 es
out vec2 uv;
out vec2 st;
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  uv = vec2(corner.x + 1.0, 1.0 - corner.y) * 0.5;
  st = (corner + 1.0) * 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;
// `under` is the content, `window` across and down, painted `scale` times as
// finely as the lens is drawn, with the lens's corner at `origin` in it: all
// of the content, or just what's under the lens with a margin round it. The
// lens is `size`, and pulls from at most `reach` further in. Beyond the
// content there's nothing to show.
const BEND = `#version 300 es
precision highp float;
uniform sampler2D under;
uniform sampler2D field;
uniform vec2 size;
uniform vec2 window;
uniform vec2 origin;
uniform float scale;
uniform float reach;
uniform float split;
in vec2 st;
out vec4 colour;

vec4 at(vec2 point) {
  vec2 from = (origin + point * scale) / window;
  if (any(lessThan(from, vec2(0.0))) || any(greaterThan(from, vec2(1.0)))) return vec4(0.0);
  return texture(under, from);
}

void main() {
  vec2 point = st * size;
  vec2 pull = texture(field, st).rg * reach;
  vec4 red = at(point - pull * (1.0 + 0.2 * split));
  vec4 green = at(point - pull * (1.0 + 0.1 * split));
  vec4 blue = at(point - pull);
  colour = vec4(red.r, green.g, blue.b, (red.a + green.a + blue.a) / 3.0);
}`;
// Seventeen points out to three deviations; `stride` is one deviation.
const SOFTEN = `#version 300 es
precision highp float;
uniform sampler2D under;
uniform vec2 stride;
in vec2 st;
out vec4 colour;
void main() {
  vec4 sum = vec4(0.0);
  float total = 0.0;
  for (int i = -8; i <= 8; i++) {
    float x = float(i) * 0.375;
    float weight = exp(-0.5 * x * x);
    sum += texture(under, st + stride * x) * weight;
    total += weight;
  }
  colour = sum / total;
}`;
const FINISH = `#version 300 es
precision highp float;
uniform sampler2D under;
uniform sampler2D field;
uniform float saturation;
uniform float gain;
uniform vec4 tint;
in vec2 uv;
out vec4 colour;
void main() {
  vec4 lens = texture(field, uv);
  vec4 seen = texture(under, uv);
  seen.rgb = min(seen.rgb * gain, seen.a);
  float grey = dot(seen.rgb, vec3(0.2126, 0.7152, 0.0722));
  seen.rgb = clamp(mix(vec3(grey), seen.rgb, saturation), 0.0, seen.a);
  seen.rgb = seen.rgb * (1.0 - tint.a) + tint.rgb * tint.a * seen.a;
  colour = seen * min(lens.b, lens.a);
}`;
let shared;
// The one WebGL context every lens is drawn in, then copied from: a page may
// have more glass than a browser allows contexts.
function stage() {
    if (shared !== undefined)
        return shared;
    shared = null;
    if (typeof document === "undefined")
        return null;
    try {
        shared = build();
    }
    catch {
        // No WebGL 2 to be had: the content is filtered instead.
    }
    return shared;
}
function build() {
    const canvas = document.createElement("canvas");
    const paper = document.createElement("canvas");
    const gl = canvas.getContext?.("webgl2", { antialias: false, depth: false, stencil: false });
    const pen = paper.getContext?.("2d");
    if (!gl || !pen)
        return null;
    const step = (fragment, ...names) => {
        const program = gl.createProgram();
        for (const [type, source] of [
            [gl.VERTEX_SHADER, VERTEX],
            [gl.FRAGMENT_SHADER, fragment],
        ]) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            return null;
        gl.useProgram(program);
        gl.uniform1i(gl.getUniformLocation(program, "under"), 0);
        gl.uniform1i(gl.getUniformLocation(program, "field"), 1);
        return { program, at: Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)])) };
    };
    const bend = step(BEND, "size", "window", "origin", "scale", "reach", "split");
    const soften = step(SOFTEN, "stride");
    const finish = step(FINISH, "saturation", "gain", "tint");
    if (!bend || !soften || !finish)
        return null;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.enable(gl.SCISSOR_TEST);
    const under = texture(gl);
    const frame = gl.createFramebuffer();
    // A lost context comes back as a new stage, and each lens's field with it.
    canvas.addEventListener("webglcontextlost", () => {
        shared = undefined;
    });
    const largest = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096;
    return { canvas, gl, bend, soften, finish, under, largest, drawn: new Map(), frame, paper, pen };
}
function texture(gl) {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return made;
}
const percent = (value, fallback) => value?.endsWith("%") ? parseFloat(value) / 100 : value === "left" || value === "top" ? 0 : value === "right" || value === "bottom" ? 1 : fallback;
function rounded(pen, box, radius) {
    pen.beginPath();
    if (radius > 0 && pen.roundRect)
        pen.roundRect(box.x, box.y, box.width, box.height, Math.min(radius, box.width / 2, box.height / 2));
    else
        pen.rect(box.x, box.y, box.width, box.height);
}
// Draws media `across` by `down` into a box as object-fit or background-size
// would, clipped to the box's corners.
function place(pen, media, across, down, box, fit, position, radius) {
    if (!across || !down || !box.width || !box.height)
        return;
    let width = box.width;
    let height = box.height;
    const cover = Math.max(box.width / across, box.height / down);
    const contain = Math.min(box.width / across, box.height / down);
    const scale = fit === "cover" ? cover : fit === "contain" ? contain : fit === "scale-down" ? Math.min(1, contain) : fit === "none" ? 1 : 0;
    if (scale) {
        width = across * scale;
        height = down * scale;
    }
    const [x, y] = position.split(" ");
    pen.save();
    rounded(pen, box, radius);
    pen.clip();
    pen.drawImage(media, box.x + (box.width - width) * percent(x, 0.5), box.y + (box.height - height) * percent(y, 0.5), width, height);
    pen.restore();
}
// Splits a CSS list at its top-level commas.
function split(list) {
    const parts = [];
    let depth = 0;
    let from = 0;
    for (let i = 0; i < list.length; i++) {
        if (list[i] === "(")
            depth++;
        else if (list[i] === ")")
            depth--;
        else if (list[i] === "," && !depth) {
            parts.push(list.slice(from, i).trim());
            from = i + 1;
        }
    }
    parts.push(list.slice(from).trim());
    return parts;
}
const SIDES = { top: 0, right: 90, bottom: 180, left: 270 };
// A computed linear-gradient() for a box, or null if it's anything else.
function gradient(pen, value, box) {
    const inner = /^linear-gradient\((.*)\)$/s.exec(value)?.[1];
    if (!inner)
        return null;
    const stops = split(inner);
    let angle = 180;
    const first = stops[0];
    if (/^-?[\d.]+deg$/.test(first)) {
        angle = parseFloat(first);
        stops.shift();
    }
    else if (first.startsWith("to ")) {
        const [a, b] = first.slice(3).split(" ");
        if (b === undefined)
            angle = SIDES[a] ?? 180;
        else {
            // Towards a corner: square to the line between the two beside it.
            const across = a === "left" || b === "left" ? -1 : 1;
            const up = a === "top" || b === "top" ? 1 : -1;
            angle = (Math.atan2(across * box.height, up * box.width) * 180) / Math.PI;
        }
        stops.shift();
    }
    const radians = (angle * Math.PI) / 180;
    const dx = Math.sin(radians);
    const dy = -Math.cos(radians);
    const half = (Math.abs(box.width * dx) + Math.abs(box.height * dy)) / 2;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const made = pen.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
    const placed = stops.map((stop) => {
        const at = /^(.*?)\s+(-?[\d.]+)(%|px)$/.exec(stop);
        return at ? { colour: at[1], at: at[3] === "%" ? parseFloat(at[2]) / 100 : parseFloat(at[2]) / (2 * half) } : { colour: stop, at: NaN };
    });
    if (placed.length < 2)
        return null;
    if (Number.isNaN(placed[0].at))
        placed[0].at = 0;
    if (Number.isNaN(placed.at(-1).at))
        placed.at(-1).at = 1;
    // Stops with no place are spread evenly between those that have one.
    for (let i = 1; i < placed.length; i++) {
        if (!Number.isNaN(placed[i].at))
            continue;
        let next = i;
        while (Number.isNaN(placed[next].at))
            next++;
        for (let k = i; k < next; k++)
            placed[k].at = placed[i - 1].at + ((placed[next].at - placed[i - 1].at) * (k - i + 1)) / (next - i + 1);
    }
    try {
        let last = 0;
        for (const stop of placed)
            made.addColorStop((last = clamp(Math.max(stop.at, last), 0, 1)), stop.colour);
    }
    catch {
        return null;
    }
    return made;
}
const images = new Map();
// A background image, loading it if it's new. `loaded` is called once it is.
function image(url, loaded) {
    let made = images.get(url);
    if (!made) {
        made = new Image();
        made.crossOrigin = "anonymous";
        made.src = url;
        images.set(url, made);
    }
    if (!made.complete)
        made.addEventListener("load", loaded, { once: true });
    return made;
}
const INKED = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity"];
// An inline drawing as a picture of its own: a copy that carries the colours
// and strokes the page's styles give it, since a picture has no page.
function drawing(element, style) {
    const copy = element.cloneNode(true);
    const originals = [element, ...element.querySelectorAll("*")];
    const copies = [copy, ...copy.querySelectorAll("*")];
    originals.forEach((original, i) => {
        const look = original === element ? style : getComputedStyle(original);
        for (const name of INKED)
            copies[i].style.setProperty(name, look.getPropertyValue(name));
    });
    const box = element.getBoundingClientRect();
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", String(box.width || 1));
    copy.setAttribute("height", String(box.height || 1));
    // Its box on the page already has its size and whatever scales it: the copy is drawn into that.
    for (const name of ["width", "height", "transform", "translate", "rotate", "scale"])
        copy.style.removeProperty(name);
    copy.style.color = style.color;
    return `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
}
const transparent = (colour) => colour === "transparent" || /,\s*0\)$|\/\s*0\)$/.test(colour);
// An element's own background and, if it's an image, video or canvas, what it shows.
function boxes(element, style, alpha, changed, pieces) {
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    const colour = style.backgroundColor;
    const layer = split(style.backgroundImage).at(-1);
    const url = /^url\(["']?(.*?)["']?\)$/.exec(layer)?.[1];
    const picture = url ? image(url, changed) : null;
    const filled = !transparent(colour);
    if (filled || layer !== "none") {
        const size = style.backgroundSize.split(",").at(-1).trim();
        const position = style.backgroundPosition.split(",").at(-1).trim();
        pieces.push({
            element,
            alpha,
            media: picture ?? undefined,
            paint(pen, box) {
                if (filled) {
                    pen.fillStyle = colour;
                    rounded(pen, box, radius);
                    pen.fill();
                }
                if (picture) {
                    if (!this.barred && picture.complete && picture.naturalWidth) {
                        const fit = size === "cover" || size === "contain" ? size : size === "auto" ? "none" : "fill";
                        place(pen, picture, picture.naturalWidth, picture.naturalHeight, box, fit, position, radius);
                    }
                    return;
                }
                const fill = gradient(pen, layer, box);
                if (!fill)
                    return;
                pen.fillStyle = fill;
                rounded(pen, box, radius);
                pen.fill();
            },
        });
    }
    const fit = style.objectFit;
    const position = style.objectPosition;
    if (element instanceof HTMLImageElement) {
        if (!element.complete)
            element.addEventListener("load", changed, { once: true });
        pieces.push({
            element,
            alpha,
            media: element,
            paint(pen, box) {
                if (!this.barred && element.complete && element.naturalWidth) {
                    place(pen, element, element.naturalWidth, element.naturalHeight, box, fit, position, radius);
                }
            },
        });
    }
    else if (element instanceof HTMLVideoElement) {
        pieces.push({
            element,
            alpha,
            media: element,
            live: () => `${element.currentTime}|${element.readyState}`,
            paint(pen, box) {
                if (!this.barred && element.readyState >= 2) {
                    place(pen, element, element.videoWidth, element.videoHeight, box, fit, position, radius);
                }
            },
        });
    }
    else if (element instanceof SVGSVGElement) {
        const picture = image(drawing(element, style), changed);
        pieces.push({
            element,
            alpha,
            paint(pen, box) {
                if (picture.complete && picture.naturalWidth)
                    pen.drawImage(picture, box.x, box.y, box.width, box.height);
            },
        });
    }
    else if (element instanceof HTMLCanvasElement) {
        let frame = 0;
        pieces.push({
            element,
            alpha,
            media: element,
            // A canvas doesn't say when it's drawn on, so it's taken to be, each frame.
            live: () => frame++,
            paint(pen, box) {
                if (!this.barred && element.width && element.height) {
                    place(pen, element, element.width, element.height, box, "fill", position, radius);
                }
            },
        });
    }
}
// A text node's words, each where the page laid it out, so that wrapped,
// centred and justified lines all come out as they are.
function words(node, style, pen, origin) {
    const found = [];
    const range = document.createRange();
    const metrics = pen.measureText("x");
    const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
    const upper = style.textTransform === "uppercase";
    const lower = style.textTransform === "lowercase";
    let word = null;
    let right = 0;
    let top = 0;
    let at = 0;
    for (const letter of node.data) {
        range.setStart(node, at);
        range.setEnd(node, (at += letter.length));
        const box = range.getClientRects()[0];
        // Space, shown or collapsed, ends a word; so does the next line.
        if (!box || !box.width || !letter.trim()) {
            word = null;
            continue;
        }
        if (word && (Math.abs(box.top - top) > box.height / 2 || box.left < right - 1))
            word = null;
        if (!word) {
            // The text sits in the middle of its line's box.
            const baseline = box.top + (box.height - ascent - descent) / 2 + ascent;
            found.push((word = { text: "", x: box.left - origin.left, y: baseline - origin.top }));
            top = box.top;
        }
        word.text += upper ? letter.toUpperCase() : lower ? letter.toLowerCase() : letter;
        right = box.right;
    }
    return found;
}
function text(node, parent, style, alpha, pen, pieces) {
    if (!node.data.trim())
        return;
    // The text may be zoomed or scaled, which its style's sizes leave out.
    const box = parent.getBoundingClientRect();
    const grown = parent instanceof HTMLElement && parent.offsetHeight ? box.height / parent.offsetHeight : 1;
    const font = `${style.fontStyle} ${style.fontWeight} ${parseFloat(style.fontSize) * grown}px ${style.fontFamily}`;
    const spacing = style.letterSpacing === "normal" ? "0px" : `${parseFloat(style.letterSpacing) * grown}px`;
    const colour = style.webkitTextFillColor || style.color;
    pen.font = font;
    const found = words(node, style, pen, box);
    if (!found.length || transparent(colour))
        return;
    pieces.push({
        element: parent,
        alpha,
        paint(to, box) {
            to.font = font;
            to.fillStyle = colour;
            to.textBaseline = "alphabetic";
            if ("letterSpacing" in to)
                to.letterSpacing = spacing;
            for (const word of found)
                to.fillText(word.text, box.x + word.x, box.y + word.y);
            if ("letterSpacing" in to)
                to.letterSpacing = "0px";
        },
    });
}
const scenes = new Map();
function scene(source) {
    const found = scenes.get(source);
    if (found)
        return found;
    const made = {
        source,
        lenses: new Set(),
        pieces: [],
        stale: true,
        version: 0,
        measured: -1,
        from: new DOMRect(),
        boxes: [],
        key: "",
        whole: null,
        stop() { },
    };
    const mark = () => {
        made.stale = true;
    };
    const observer = new MutationObserver((records) => {
        // The lenses' own canvases aren't the content's.
        if (records.some((record) => !(record.target instanceof Element) || !record.target.closest(".lg-drawn")))
            mark();
    });
    observer.observe(source, { subtree: true, childList: true, characterData: true, attributes: true });
    const resizes = new ResizeObserver(mark);
    resizes.observe(source);
    window.addEventListener("resize", mark);
    source.addEventListener("load", mark, true);
    document.fonts?.addEventListener?.("loadingdone", mark);
    // The page's theme, which recolours the content without changing it.
    const theme = new MutationObserver(mark);
    theme.observe(document.documentElement, { attributes: true });
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener?.("change", mark);
    made.stop = () => {
        theme.disconnect();
        scheme.removeEventListener?.("change", mark);
        observer.disconnect();
        resizes.disconnect();
        window.removeEventListener("resize", mark);
        source.removeEventListener("load", mark, true);
        document.fonts?.removeEventListener?.("loadingdone", mark);
        const { whole } = made;
        if (whole && whole.of === shared)
            whole.of.gl.deleteTexture(whole.texture);
        made.whole = null;
    };
    scenes.set(source, made);
    return made;
}
// Finds the content's pieces, in the order of the document.
function survey(made, pen) {
    made.stale = false;
    made.version++;
    const pieces = (made.pieces = []);
    const changed = () => {
        made.version++;
    };
    const visit = (element, alpha) => {
        const style = getComputedStyle(element);
        if (style.display === "none" || element.classList.contains("lg-drawn"))
            return;
        alpha *= parseFloat(style.opacity) || 0;
        if (alpha <= 0)
            return;
        const shown = style.visibility !== "hidden";
        if (shown)
            boxes(element, style, alpha, changed, pieces);
        // A drawing is painted as one picture.
        if (element instanceof SVGSVGElement)
            return;
        for (const child of element.childNodes) {
            if (child instanceof Element)
                visit(child, alpha);
            else if (shown && child instanceof Text)
                text(child, element, style, alpha, pen, pieces);
        }
    };
    visit(made.source, 1);
}
// Each piece's box now, once a frame, however many lenses ask.
function measure(made, frame, pen) {
    if (made.measured === frame)
        return;
    made.measured = frame;
    if (made.stale)
        survey(made, pen);
    const from = (made.from = made.source.getBoundingClientRect());
    let key = `${made.version}`;
    made.boxes = made.pieces.map((piece) => {
        const box = piece.element.getBoundingClientRect();
        key += `|${(box.x - from.x).toFixed(2)},${(box.y - from.y).toFixed(2)},${box.width.toFixed(2)},${box.height.toFixed(2)}`;
        if (piece.live)
            key += `,${piece.live()}`;
        return box;
    });
    made.key = key;
}
// Whether a canvas would let itself be read back after drawing this.
function readable(media) {
    const probe = document.createElement("canvas");
    probe.width = probe.height = 1;
    const pen = probe.getContext("2d");
    try {
        pen.drawImage(media, 0, 0, 1, 1);
        pen.getImageData(0, 0, 1, 1);
        return true;
    }
    catch {
        return false;
    }
}
// Paints the content on the stage's paper, `across` by `down` px, `density`
// px to the page's px, with the page's point (`left`, `top`) at its corner,
// and makes it the texture `target`. Pieces wholly outside `near` are left
// out. False if it can't be made a texture at all.
function paintInto(on, made, target, left, top, density, across, down, near) {
    const { gl, pen, paper } = on;
    const from = made.from;
    if (paper.width !== across || paper.height !== down) {
        paper.width = across;
        paper.height = down;
    }
    const paint = () => {
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.clearRect(0, 0, across, down);
        pen.setTransform(density, 0, 0, density, -left * density, -top * density);
        pen.save();
        pen.beginPath();
        pen.rect(from.x, from.y, from.width, from.height);
        pen.clip();
        made.pieces.forEach((piece, i) => {
            const box = made.boxes[i];
            if (near && (box.right < near.left || box.left > near.right || box.bottom < near.top || box.top > near.bottom))
                return;
            pen.globalAlpha = piece.alpha;
            piece.paint(pen, box);
        });
        pen.restore();
    };
    const upload = () => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, target);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
    };
    paint();
    try {
        upload();
        return true;
    }
    catch {
        // Something painted is from another origin: find it, and leave it out from now on.
        for (const piece of made.pieces)
            if (piece.media && !piece.barred)
                piece.barred = !readable(piece.media);
        paper.width = across;
        paint();
        try {
            upload();
            return true;
        }
        catch {
            return false;
        }
    }
}
// The most pixels content is painted whole in: a texture of 32MB.
const WHOLE = 1 << 23;
// The content painted whole, painting it again only if it's changed, or
// null if it's to be painted under each lens instead: when it changes every
// frame, or is too large to paint at least twice as finely as the page's px,
// or as finely as the lenses are drawn if that's less.
function paintWhole(on, made, density) {
    const { width, height } = made.from;
    if (!width || !height || made.pieces.some((piece) => piece.live))
        return null;
    const finest = Math.min(density, on.largest / Math.max(width, height), Math.sqrt(WHOLE / (width * height)));
    if (finest < Math.min(density, 2))
        return null;
    const key = `${made.key}|${finest}`;
    let whole = made.whole;
    if (whole?.of === on && whole.key === key)
        return whole;
    if (whole?.of !== on)
        whole = made.whole = { texture: texture(on.gl), of: on, key: "", density: 0, across: 0, down: 0 };
    whole.key = "";
    whole.density = finest;
    whole.across = Math.ceil(width * finest);
    whole.down = Math.ceil(height * finest);
    if (!paintInto(on, made, whole.texture, made.from.x, made.from.y, finest, whole.across, whole.down, null))
        return null;
    // The texture holds it now; a paper that size would hold as much again.
    on.paper.width = on.paper.height = 0;
    whole.key = key;
    return whole;
}
const lenses = new Set();
let ticking = 0;
let frames = 0;
function tick() {
    frames++;
    for (const lens of lenses)
        lens.draw(frames);
    ticking = lenses.size ? requestAnimationFrame(tick) : 0;
}
const fields = new Map();
// A CSS colour as red, green, blue and alpha, each from 0 to 1.
function parse(pen, colour) {
    pen.fillStyle = "#0000";
    pen.fillStyle = colour;
    const value = String(pen.fillStyle);
    if (value.startsWith("#")) {
        const [r, g, b] = [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16) / 255);
        return [r, g, b, 1];
    }
    const [r = 0, g = 0, b = 0, a = 1] = (value.match(/[\d.]+/g) ?? []).map(Number);
    return [r / 255, g / 255, b / 255, a];
}
/**
 * Makes `glass` a lens over `content` that draws its own bent rim, in a
 * canvas kept inside it, under everything else it holds. It follows the
 * glass and the content by itself, each frame, so `update` does nothing.
 */
function createDrawnLens(glass, content, options) {
    const made = scene(content);
    const layer = document.createElement("i");
    layer.className = "lg-drawn";
    layer.setAttribute("aria-hidden", "true");
    const canvas = document.createElement("canvas");
    const to = canvas.getContext("2d");
    layer.append(canvas);
    let active = false;
    let shape = null;
    let reach = 0;
    let dispersion = 0;
    let blur = 0;
    let fieldKey = "";
    let field = null;
    let fieldOf = null;
    let last = "";
    let was = "";
    const read = () => {
        const style = getComputedStyle(glass);
        shape = (0, lens_1.shapeOf)(glass, style);
        if (!shape)
            return;
        ({ reach, dispersion } = (0, lens_1.tuning)(style, shape, options));
        const frost = parseFloat(style.getPropertyValue("--lg-blur"));
        blur = Number.isFinite(frost) ? frost : 3;
        const density = Math.min(devicePixelRatio || 1, 2);
        const key = [shape.width, shape.height, shape.radius, shape.exponent ?? 2, density, JSON.stringify(options)].join("|");
        if (key !== fieldKey)
            field = null;
        fieldKey = key;
        // Read again with nothing changed, as after each render, what's drawn still stands.
        const now = [key, reach, dispersion, blur].join("|");
        if (now === was)
            return;
        was = now;
        last = "";
    };
    // The lens's pull as a texture, drawn once for its shape.
    const pull = (on) => {
        if (field && fieldOf === on)
            return field;
        let drawn = fields.get(fieldKey);
        if (!drawn) {
            if (fields.size > 32)
                fields.clear();
            const density = Math.min(devicePixelRatio || 1, 2);
            fields.set(fieldKey, (drawn = (0, lens_1.lensField)(shape, options, density)));
        }
        const { gl } = on;
        gl.activeTexture(gl.TEXTURE1);
        field = texture(gl);
        fieldOf = on;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, drawn.columns, drawn.rows, 0, gl.RGBA, gl.FLOAT, drawn.data);
        return field;
    };
    const drawn = {
        draw(frame) {
            const on = stage();
            if (!on || !to || !shape)
                return;
            // React may have replaced everything in the glass.
            if (layer.parentNode !== glass)
                glass.prepend(layer);
            const at = glass.getBoundingClientRect();
            if (!at.width || !at.height || at.bottom < 0 || at.right < 0 || at.top > innerHeight || at.left > innerWidth)
                return;
            measure(made, frame, on.pen);
            const density = Math.min(devicePixelRatio || 1, 3);
            // The glass may be scaled; its reach is with it. A displacement of
            // `reach` pulls from half that far (see lens.ts).
            const scale = Math.min(at.width, at.height) / Math.min(shape.width, shape.height);
            const pulled = (reach * scale) / 2;
            const frost = blur * scale;
            const margin = Math.ceil(pulled * (1 + 0.2 * dispersion)) + 1;
            const finished = getComputedStyle(glass);
            const tint = finished.backgroundColor;
            const { gain, saturation } = (0, optics_1.finishOf)(finished);
            const from = made.from;
            const key = [
                (at.x - from.x).toFixed(2),
                (at.y - from.y).toFixed(2),
                at.width.toFixed(2),
                at.height.toFixed(2),
                density,
                pulled,
                dispersion,
                frost,
                tint,
                gain,
                saturation,
                fieldKey,
                made.key,
            ].join("|");
            if (key === last)
                return;
            last = key;
            // What's under the glass, as the page lays it out: all the content,
            // painted once, or what's under the glass and a margin round it.
            const { gl, pen } = on;
            let under;
            let span;
            let origin;
            let finer = 1;
            const whole = paintWhole(on, made, density);
            if (whole) {
                under = whole.texture;
                span = [whole.across, whole.down];
                origin = [(at.x - from.x) * whole.density, (at.y - from.y) * whole.density];
                finer = whole.density / density;
            }
            else {
                const across = Math.ceil((at.width + 2 * margin) * density);
                const down = Math.ceil((at.height + 2 * margin) * density);
                const near = new DOMRect(at.x - margin, at.y - margin, at.width + 2 * margin, at.height + 2 * margin);
                if (!paintInto(on, made, on.under, near.x, near.y, density, across, down, near))
                    return;
                under = on.under;
                span = [across, down];
                origin = [margin * density, margin * density];
            }
            const width = Math.round(at.width * density);
            const height = Math.round(at.height * density);
            if (on.canvas.width < width || on.canvas.height < height) {
                on.canvas.width = Math.max(on.canvas.width, width);
                on.canvas.height = Math.max(on.canvas.height, height);
            }
            // Bent, then frosted across and down, each into a texture the lens's size.
            const sized = `${width}|${height}`;
            let steps = on.drawn.get(sized);
            if (!steps) {
                if (on.drawn.size >= 16) {
                    for (const set of on.drawn.values())
                        for (const each of set)
                            gl.deleteTexture(each);
                    on.drawn.clear();
                }
                steps = [texture(gl), texture(gl), texture(gl)];
                for (const each of steps) {
                    gl.bindTexture(gl.TEXTURE_2D, each);
                    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
                }
                on.drawn.set(sized, steps);
            }
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, pull(on));
            gl.activeTexture(gl.TEXTURE0);
            gl.viewport(0, 0, width, height);
            gl.scissor(0, 0, width, height);
            gl.bindFramebuffer(gl.FRAMEBUFFER, on.frame);
            let seen = under;
            const into = (step, target) => {
                gl.useProgram(step.program);
                gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
                gl.bindTexture(gl.TEXTURE_2D, seen);
                seen = target;
                return step.at;
            };
            const bent = into(on.bend, steps[0]);
            gl.uniform2f(bent.size, width, height);
            gl.uniform2f(bent.window, ...span);
            gl.uniform2f(bent.origin, ...origin);
            gl.uniform1f(bent.scale, finer);
            gl.uniform1f(bent.reach, pulled * density);
            gl.uniform1f(bent.split, dispersion);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            const deviation = frost * density;
            if (deviation >= 0.2) {
                gl.uniform2f(into(on.soften, steps[1]).stride, deviation / width, 0);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
                gl.uniform2f(into(on.soften, steps[2]).stride, 0, deviation / height);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
            }
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.useProgram(on.finish.program);
            gl.bindTexture(gl.TEXTURE_2D, seen);
            gl.uniform1f(on.finish.at.saturation, saturation);
            gl.uniform1f(on.finish.at.gain, gain);
            gl.uniform4f(on.finish.at.tint, ...parse(pen, tint));
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            else
                to.clearRect(0, 0, width, height);
            // The stage draws from its bottom left.
            to.drawImage(on.canvas, 0, on.canvas.height - height, width, height, 0, 0, width, height);
        },
    };
    const lens = {
        setActive(next) {
            if (next === active)
                return;
            active = next;
            if (active) {
                read();
                glass.prepend(layer);
                glass.setAttribute("data-drawn", "");
                made.lenses.add(drawn);
                lenses.add(drawn);
                // Drawn now, not on the next frame: glass first seen would be a frame without its bend.
                drawn.draw(frames);
                ticking ||= requestAnimationFrame(tick);
            }
            else {
                layer.remove();
                glass.removeAttribute("data-drawn");
                made.lenses.delete(drawn);
                lenses.delete(drawn);
            }
        },
        update() { },
        refit() {
            if (active)
                read();
        },
        destroy() {
            lens.setActive(false);
            if (field && fieldOf && fieldOf === shared)
                fieldOf.gl.deleteTexture(field);
            field = null;
            if (made.lenses.size)
                return;
            made.stop();
            scenes.delete(content);
        },
    };
    return lens;
}

  },
  "./refraction": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refractsBackdrop = exports.GLASS = void 0;
exports.rimMap = rimMap;
exports.alongRimMap = alongRimMap;
exports.onThemeChange = onThemeChange;
exports.findBackdrop = findBackdrop;
exports.onBackdropChange = onBackdropChange;
exports.glassUnder = glassUnder;
exports.attachRefraction = attachRefraction;
exports.refractSelection = refractSelection;
exports.kindOf = kindOf;
exports.rehearsing = rehearsing;
const lens_1 = require("./lens");
const drawn_1 = require("./drawn");
const optics_1 = require("./optics");
const svg_1 = require("./svg");
// Glass bends what's behind it as light does through a rounded bezel (see
// lens.ts): straight in from its rim, most at the very edge, through a band
// three tenths of its shorter side wide, 36px at most, reaching as far in
// again as the band is wide. --lg-glass-bend overrides that reach, as a share
// of the band's width, and --lg-glass-dispersion how far its colours split
// (0.6: red bends 12% further than blue). The light on its rim the glass
// paints over its own frost, as iOS does (below).
exports.GLASS = {
    strength: 2,
    strengthProperty: "--lg-glass-bend",
    dispersion: 0.6,
    dispersionProperty: "--lg-glass-dispersion",
    depth: 0.3,
    maxDepth: 36,
    dome: 0,
    splay: 1,
    relative: true,
    bezel: true,
    paintsLight: true,
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
// The light on glass's rim, as iOS 26.1 draws it on `.glassEffect()`,
// measured at 3x over flat grey: a line brightest at the very edge and gone
// 1.2px in, slightly bowed. A light from the top left lights the whole of
// the left side and top, and its reflection the right side and bottom; it
// fades out over the corners between, and is a little wider on the two
// corners it faces. Over 50% grey it lifts the glass 0.65 of the way to
// white on a light page and 0.3 on a dark one (0.13 over black). Part of
// that is the backdrop's own colour, which iOS lets through at the edge, so
// a rim of white alone reads harsher: --lg-rim-shine sets it at 0.3 on a
// light page and 0.13 on a dark one, iOS's white alone over black.
//
// Under the light it draws the glass's 0.5px --lg-edge line, which CSS would
// otherwise draw over it as an inset shadow (see styles.css).
const RIM_WIDTH = 1.22;
const EDGE_WIDTH = 0.5;
/** The rim's light, white, over its edge line, at `density` pixels to the px. */
function rimMap({ width, height, radius, exponent = 2 }, shine, density, edge = [0, 0, 0, 0]) {
    const columns = Math.max(1, Math.round(width * density));
    const rows = Math.max(1, Math.round(height * density));
    const data = new Uint8ClampedArray(columns * rows * 4);
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const corner = clamp(radius, 0, Math.min(halfWidth, halfHeight));
    const half = 0.5 / density;
    const at = { distance: 0, x: 0, y: 0 };
    // The rim is a band along the edge, and the map is asked for as its glass
    // is first seen: the middle of each row, further in than the band, is
    // passed over unmeasured. Clear of the corners' arcs a point is as deep as
    // its nearer side is far.
    const band = 2 * RIM_WIDTH + 2 / density;
    for (let row = 0; row < rows; row++) {
        const y = ((row + 0.5) / rows) * height - halfHeight;
        const down = halfHeight - Math.abs(y);
        const inner = down > band ? halfWidth - Math.max(band, down < corner ? corner : 0) : 0;
        const from = inner > 0 ? Math.ceil(((halfWidth - inner) / width) * columns) : columns;
        const to = columns - from;
        for (let column = 0; column < columns; column++) {
            if (column === from && to > from)
                column = to;
            const x = ((column + 0.5) / columns) * width - halfWidth;
            (0, lens_1.edgeOf)(x, y, halfWidth, halfHeight, corner, exponent, at);
            const depth = -at.distance;
            if (depth < -half || depth > 2 * RIM_WIDTH)
                continue;
            // The nearest edge's outward normal.
            const nx = Math.sign(x) * at.x;
            const ny = Math.sign(y) * at.y;
            // 1 along the lit sides, √2 on the corners they meet at, 0 on the others.
            const facing = Math.abs(nx + ny);
            const along = Math.max(0, depth) / (RIM_WIDTH * Math.sqrt(Math.max(1, facing)));
            // How much of the pixel the shape, and the edge line, cover.
            const cover = clamp((depth + half) * density, 0, 1);
            const lined = clamp((Math.min(EDGE_WIDTH, depth + half) - Math.max(0, depth - half)) * density, 0, 1);
            const light = along < 1 ? shine * Math.min(1, facing) ** 1.5 * (1 - along ** 1.5) * cover : 0;
            const line = edge[3] * lined * (1 - light);
            const alpha = light + line;
            if (alpha <= 0)
                continue;
            const i = (row * columns + column) * 4;
            for (let channel = 0; channel < 3; channel++)
                data[i + channel] = Math.round((255 * light + edge[channel] * line) / alpha);
            data[i + 3] = Math.round(255 * alpha);
        }
    }
    return { columns, rows, data };
}
// A CSS colour as sRGB and alpha, by the canvas's own parsing.
function parseColour(context, colour) {
    context.fillStyle = "#0000";
    context.fillStyle = colour;
    const value = String(context.fillStyle);
    if (value.startsWith("#")) {
        const [r, g, b] = [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16));
        return [r, g, b, 1];
    }
    const [r = 0, g = 0, b = 0, a = 1] = (value.match(/[\d.]+/g) ?? []).map(Number);
    return [r, g, b, a];
}
// The light on a rim lit along it (--lg-rim-lit: along), as macOS draws it on
// a field's `.glassEffect()`, measured at 1x over flat colours, light and
// dark. The top and bottom edges catch the light: a line brightest at the very
// edge and gone 1.2px in, with a soft glow inside it that is a fifth as bright
// 1.5px in and gone by 7px. Both fade out round a corner, and are gone where
// the edge stands upright; there the glass is shaded from outside instead,
// which styles.css draws as a shadow. --lg-rim-shine sets how bright the light is.
const GLOW = 0.31;
const GLOW_FALL = 2.1;
const GLOW_REACH = 7;
/** The light of a rim lit along its top and bottom, white, at `density` pixels to the px. */
function alongRimMap({ width, height, radius, exponent = 2 }, shine, density) {
    const columns = Math.max(1, Math.round(width * density));
    const rows = Math.max(1, Math.round(height * density));
    const data = new Uint8ClampedArray(columns * rows * 4);
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const corner = clamp(radius, 0, Math.min(halfWidth, halfHeight));
    const half = 0.5 / density;
    const at = { distance: 0, x: 0, y: 0 };
    // The light lies along the top and the bottom, and the map is asked for as
    // its glass is first seen: the rows between, further in than the light
    // reaches, are passed over unmeasured.
    const band = GLOW_REACH + 2 / density;
    for (let row = 0; row < rows; row++) {
        const y = ((row + 0.5) / rows) * height - halfHeight;
        if (halfHeight - Math.abs(y) > band)
            continue;
        for (let column = 0; column < columns; column++) {
            const x = ((column + 0.5) / columns) * width - halfWidth;
            (0, lens_1.edgeOf)(x, y, halfWidth, halfHeight, corner, exponent, at);
            const depth = -at.distance;
            if (depth < -half || depth > GLOW_REACH)
                continue;
            // How far the nearest edge's outward normal points up or down: 1 where
            // the edge lies flat, under the light, and 0 where it stands upright.
            const facing = at.y;
            if (facing <= 0)
                continue;
            const inside = Math.max(0, depth);
            const along = inside / RIM_WIDTH;
            const line = along < 1 ? 1 - along ** 1.5 : 0;
            const glow = GLOW * Math.exp(-inside / GLOW_FALL) * (1 - inside / GLOW_REACH);
            // Dimmed by how much of the pixel the shape covers.
            const alpha = shine * facing ** 3 * Math.max(line, glow) * clamp((depth + half) * density, 0, 1);
            if (alpha <= 0)
                continue;
            const i = (row * columns + column) * 4;
            data[i] = data[i + 1] = data[i + 2] = 255;
            data[i + 3] = Math.round(255 * alpha);
        }
    }
    return { columns, rows, data };
}
const rims = new Map();
let palette;
// The rim's picture for a shape, as a data URL: drawn once, and kept for the
// next glass of that shape.
function rimPicture(shape, shine, edge, density) {
    const key = [shape.width, shape.height, shape.radius, shape.exponent ?? 2, shine, edge ?? "along", density].join("|");
    let url = rims.get(key);
    if (!url) {
        const { columns, rows, data } = edge ? rimMap(shape, shine, density, edge) : alongRimMap(shape, shine, density);
        const canvas = document.createElement("canvas");
        canvas.width = columns;
        canvas.height = rows;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context)
            return;
        const image = context.createImageData(columns, rows);
        image.data.set(data);
        context.putImageData(image, 0, 0);
        url = canvas.toDataURL();
        rims.set(key, url);
    }
    return url;
}
// How far past a corner's arc its piece of the tile runs, as far as a rim lit
// along it glows where that's further, and how much of the straight side
// between two corners is stretched to fill the rest, in px.
const PAST = 3;
const BETWEEN = 2;
// The rim of glass on its way from one size to another: the corners of a
// small tile, with its straight sides stretched between them. The rim is the
// same all along a straight side, so this is the rim it would have drawn
// whole, without drawing a picture the size of the glass for a size it has
// for one frame.
function slicedRim(shape, shine, edge, density) {
    const corner = clamp(shape.radius, 0, Math.min(shape.width, shape.height) / 2);
    const past = edge ? PAST : GLOW_REACH;
    const most = 2 * (corner + past) + BETWEEN;
    const wide = shape.width > most;
    const tall = shape.height > most;
    if (!wide && !tall)
        return rimPicture(shape, shine, edge, density);
    const tile = { ...shape, width: wide ? Math.ceil(most) : shape.width, height: tall ? Math.ceil(most) : shape.height, radius: corner };
    const picture = rimPicture(tile, shine, edge, density);
    if (!picture)
        return;
    // Along each axis: where each piece lies on the glass and its length, and where it starts on the tile and its length there.
    const along = (size, tiled, stretched) => {
        const end = stretched ? (tiled - BETWEEN) / 2 : size / 2;
        const pieces = [
            [0, end, 0, end],
            [size - end, end, tiled - end, end],
        ];
        if (stretched)
            pieces.push([end, size - 2 * end, end, BETWEEN]);
        return pieces;
    };
    let pieces = "";
    for (const [x, width, fromX, ofX] of along(shape.width, tile.width, wide)) {
        for (const [y, height, fromY, ofY] of along(shape.height, tile.height, tall)) {
            pieces += `<svg x='${x}' y='${y}' width='${width}' height='${height}' viewBox='${fromX} ${fromY} ${ofX} ${ofY}' preserveAspectRatio='none'><use href='#tile'/></svg>`;
        }
    }
    return ("data:image/svg+xml," +
        encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${shape.width}' height='${shape.height}'>` +
            `<defs><image id='tile' width='${tile.width}' height='${tile.height}' preserveAspectRatio='none' href='${picture}'/></defs>${pieces}</svg>`));
}
// The pictures loaded for a rim to change to, kept so that a theme come back
// to finds its own still loaded, and the rim each glass is waiting to take.
const loaded = new Map();
const awaited = new WeakMap();
const KEPT = 96;
// Outside Chromium a picture not yet used is loaded after the frame it's set
// in, and a rim changed to one is gone until it has: every rim on the page,
// for a few frames of a new theme. There the glass keeps the rim it has until
// the new one is ready to be painted.
function swapRim(element, url) {
    const swap = () => {
        if (awaited.get(element) !== url)
            return;
        awaited.delete(element);
        if (element.hasAttribute("data-rim"))
            element.style.setProperty("--lg-rim", `url("${url}")`);
    };
    awaited.set(element, url);
    // The rim it has already, as glass no theme recolours: nothing to wait for.
    if (element.style.getPropertyValue("--lg-rim") === `url("${url}")`)
        return swap();
    let picture = loaded.get(url);
    // Kept by when each was last asked for: a page goes back to the theme it left.
    loaded.delete(url);
    loaded.set(url, (picture ??= Object.assign(new Image(), { src: url })));
    if (loaded.size > KEPT)
        loaded.delete(loaded.keys().next().value);
    if (picture.complete)
        return swap();
    (picture.decode?.() ?? Promise.reject()).then(swap, swap);
}
// Sets the glass's --lg-rim for its size, corners and page, and marks it
// data-rim, as its rim now draws its edge line. `moving` is glass whose size
// is changing from frame to frame; `kept` is glass whose rim is only changing
// colour, which keeps the one it has until the next can be painted.
function paintRim(element, moving = false, kept = false) {
    const style = getComputedStyle(element);
    const shape = (0, lens_1.shapeOf)(element, style);
    palette ??= document.createElement("canvas").getContext("2d");
    if (!shape || !palette)
        return;
    const tuned = parseFloat(style.getPropertyValue("--lg-rim-shine"));
    const shine = Number.isFinite(tuned) ? clamp(tuned, 0, 1) : 0.13;
    // A rim lit along it has its edge drawn outside it, by styles.css.
    const edge = style.getPropertyValue("--lg-rim-lit").trim() === "along" ? null : parseColour(palette, style.getPropertyValue("--lg-edge").trim() || "transparent");
    const density = Math.min(devicePixelRatio || 1, 3);
    const url = (moving ? slicedRim : rimPicture)(shape, shine, edge, density);
    if (!url)
        return;
    if (kept && element.hasAttribute("data-rim") && !(0, exports.refractsBackdrop)())
        return swapRim(element, url);
    awaited.delete(element);
    element.style.setProperty("--lg-rim", `url("${url}")`);
    element.setAttribute("data-rim", "");
}
// Glass that had no shape when its rim was to be painted, in a dialog yet to
// open or a panel yet to be shown, takes its rim as it's first laid out:
// left to when the page is next idle, it would be seen without one.
function rimless(element) {
    if (!element.hasAttribute("data-rim"))
        paintRim(element);
}
// What a theme recolours, of the properties that ease.
const PAINTED = /color$|^fill$|^stroke$|shadow$/;
const OURS = '[class^="lg-"], [class*=" lg-"]';
// Colours that ease on hover would ease into a new theme too, each in its own
// time, while the page around them changes at once. Whatever colour is easing
// in or under glass is taken to its end before the theme is painted; what's on
// the move is left to run.
function together() {
    for (const animation of document.getAnimations?.() ?? []) {
        const property = animation.transitionProperty;
        if (!property || !PAINTED.test(property))
            continue;
        const target = animation.effect?.target;
        if (target?.closest(OURS))
            animation.finish();
    }
}
// What to repaint when the page's theme changes, which no resize reports: a
// data-theme set anywhere, or the system's light or dark.
const repaints = new Set();
let unwatch;
function onThemeChange(repaint) {
    repaints.add(repaint);
    if (!unwatch) {
        const run = () => {
            together();
            repaints.forEach((each) => each());
        };
        const observer = new MutationObserver(run);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"], subtree: true });
        const scheme = matchMedia("(prefers-color-scheme: dark)");
        scheme.addEventListener?.("change", run);
        unwatch = () => {
            observer.disconnect();
            scheme.removeEventListener?.("change", run);
        };
    }
    return () => {
        repaints.delete(repaint);
        if (repaints.size)
            return;
        unwatch?.();
        unwatch = undefined;
    };
}
// How long, in ms, glass may be fitted for ahead of a paint, in any one
// second: a page that comes in with more glass than that has the rest
// fitted once it's idle.
const SPARE = 100;
const BURST = 1000;
// How long glass keeps one size before it's taken to have stopped changing, in ms.
const STILL = 120;
let burst = -Infinity;
let spent = 0;
// Whether the glass comes in with a dialog, a popover, a menu or a list
// opening: its fitting would hold up the opening, which is in motion while
// the glass in it is fitted.
const arriving = (element) => !!element.closest("dialog, [popover], .lg-menu-card, .lg-combobox-card");
// Whether the glass is in the window.
function onScreen(element) {
    const box = element.getBoundingClientRect();
    return !(!box.width || !box.height || box.bottom <= 0 || box.right <= 0 || box.top >= innerHeight || box.left >= innerWidth);
}
// Fits the glass before it's first painted, where it's on screen and there's
// time for it: fitted only once the page is idle, it would be seen for a
// moment without its bend, and then gain it. Glass out of sight or past that
// time is fitted once the page is idle, as it is again whenever it changes size.
// `sized` is told of each size at once, before it's painted. With `resized`,
// glass already fitted is told of each new size the same way, and is fitted
// again only once its size has stopped changing: fitted on every frame of a
// panel sliding open, it would hold up the slide. `patient` glass that comes
// in with something opening waits the same way, as does any not yet fitted
// that changes size again: a list's glass grows out of its field, and a lens
// filtered for a size it's passing through would bend only that much of it.
// Glass drawn over marked content isn't: its lens is drawn at each size.
function refitting(element, fit, properties, sized, resized, patient = false, early = false) {
    let cancel;
    let fitted = false;
    let seen = false;
    const first = () => {
        fitted = true;
        fit();
    };
    const onceStill = (then) => {
        const still = setTimeout(() => {
            cancel = (0, lens_1.whenIdle)(then);
        }, STILL);
        cancel = () => clearTimeout(still);
    };
    const observer = new ResizeObserver(() => {
        sized?.();
        // Drawn glass already waiting keeps its turn: put off at each new size, a
        // card's wouldn't be drawn until it had opened, where idle time is only a wait.
        if (!fitted && seen && !patient)
            return;
        cancel?.();
        if (fitted && resized) {
            resized();
            return onceStill(fit);
        }
        const now = performance.now();
        if (now - burst > BURST) {
            burst = now;
            spent = 0;
        }
        const opening = !fitted && arriving(element);
        if (!fitted && (early || (!opening && spent < SPARE)) && onScreen(element)) {
            cancel = undefined;
            fitted = true;
            fit();
            spent += performance.now() - now;
            return;
        }
        if (!fitted && patient && (seen || opening))
            return onceStill(first);
        seen = true;
        cancel = (0, lens_1.whenIdle)(first);
    });
    observer.observe(element);
    return {
        refit: () => {
            if (fitted)
                fit();
        },
        stop: () => {
            cancel?.();
            observer.disconnect();
            for (const name of properties)
                element.style.removeProperty(name);
        },
    };
}
const NONE = { refit() { }, stop() { } };
/** Only Chromium applies SVG filters to the live backdrop. */
const refractsBackdrop = () => /Chrom(?:e|ium)\//.test(navigator.userAgent);
exports.refractsBackdrop = refractsBackdrop;
const MARK = "data-glisse-backdrop";
// What's seen of each content, measured once for all the glass asked in a frame.
let boxes = null;
// A text's parts between whatever `at` matches outside any brackets.
function parts(text, at) {
    const found = [];
    let depth = 0;
    let from = 0;
    for (let to = 0; to <= text.length; to++) {
        const next = text[to] ?? "";
        if (next === "(")
            depth++;
        else if (next === ")")
            depth--;
        else if (to < text.length && (depth || !at.test(next)))
            continue;
        else {
            if (to > from)
                found.push(text.slice(from, to));
            from = to + 1;
        }
    }
    return found;
}
// One length of a clip path in pixels: so many, a share of `whole`, a sum of such, or the least, most or bounded of them, one within another. Any other is not a number.
function measured(length = "", whole) {
    const terms = parts(length, /\s/);
    if (terms.length > 1) {
        let sum = 0;
        let sign = 1;
        for (const term of terms) {
            if (term === "+" || term === "-")
                sign = term === "-" ? -1 : 1;
            else
                sum += sign * measured(term, whole);
        }
        return sum;
    }
    const [, pick, among] = /^(calc|min|max|clamp|)\((.*)\)$/.exec(length) ?? [];
    if (among === undefined) {
        const [, value, unit] = /^(-?[\d.]+(?:e[+-]?\d+)?)(px|%)$/.exec(length) ?? [];
        return unit ? +value * (unit === "%" ? whole / 100 : 1) : NaN;
    }
    if (!pick || pick === "calc")
        return measured(among, whole);
    const [first = NaN, ...rest] = parts(among, /,/).map((each) => measured(each.trim(), whole));
    return pick === "clamp" ? Math.max(first, Math.min(rest[0] ?? NaN, rest[1] ?? NaN)) : Math[pick](first, ...rest);
}
// A clip path's lengths, a sum in brackets being one of them.
const lengths = (shape) => parts(shape, /[\s,]/);
// How far a clip path cuts into a box, so wide and so tall in its own pixels, from its top, right, bottom and left:
// an inset, or the box around a circle, an ellipse or a polygon. What can't be read of one (a path, a length in other terms) cuts nothing.
function insets(path, wide, tall) {
    const [, shape, within = ""] = /^(inset|circle|ellipse|polygon)\((.*)\)/.exec(path) ?? [];
    let cut = [];
    if (shape === "inset") {
        const [top = "0px", right = top, bottom = top, left = right] = lengths(within.split(/\s+round\s/)[0]);
        cut = [measured(top, tall), measured(right, wide), measured(bottom, tall), measured(left, wide)];
    }
    else if (shape === "polygon") {
        const points = lengths(within.replace(/^(?:nonzero|evenodd),/, ""));
        const xs = points.filter((_, index) => index % 2 === 0).map((x) => measured(x, wide));
        const ys = points.filter((_, index) => index % 2).map((y) => measured(y, tall));
        cut = [Math.min(...ys), wide - Math.max(...xs), tall - Math.max(...ys), Math.min(...xs)];
    }
    else if (shape) {
        const [radii = "", at = "50% 50%"] = within.split(/\s*\bat\s+/);
        const [x = NaN, y = NaN] = lengths(at).map((length, index) => measured(length, index ? tall : wide));
        const [rx = NaN, ry = rx] = shape === "circle"
            ? [measured(lengths(radii)[0], Math.hypot(wide, tall) / Math.SQRT2)]
            : lengths(radii).map((length, index) => measured(length, index ? tall : wide));
        cut = [y - ry, wide - x - rx, tall - y - ry, x - rx];
    }
    return [0, 1, 2, 3].map((side) => Math.max(0, cut[side]) || 0);
}
// Whether an element's sides are still the page's: not turned past halfway to its side, nor mirrored, by all that it and what holds it are turned and scaled by, taken together.
function upright(node) {
    let [a, b, c, d] = [1, 0, 0, 1];
    for (; node; node = node.parentElement) {
        const { transform = "", rotate = "", scale = "" } = getComputedStyle(node);
        const matrix = transform.slice(transform.indexOf("(") + 1).split(",").map(parseFloat);
        let [p = 1, q = 0, r = 0, s = 1] = transform.startsWith("matrix3d") ? [matrix[0], matrix[1], matrix[4], matrix[5]] : transform.startsWith("matrix") ? matrix : [];
        const [wide = 1, tall = wide] = scale.split(" ").map(parseFloat).filter(isFinite);
        [p, q, r, s] = [p * wide, q * tall, r * wide, s * tall];
        const [, by, unit] = /^(?:z |0 0 1 )?(-?[\d.]+(?:e[+-]?\d+)?)(deg|grad|rad|turn)$/.exec(rotate) ?? [];
        if (!unit && /\d*[1-9]/.test(rotate))
            return false;
        const angle = (+(by ?? 0) * Math.PI) / { deg: 180, grad: 200, rad: Math.PI, turn: 0.5 }[unit ?? "deg"];
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        [p, q, r, s] = [cos * p - sin * q, sin * p + cos * q, cos * r - sin * s, sin * r + cos * s];
        [a, b, c, d] = [p * a + r * b, q * a + s * b, p * c + r * d, q * c + s * d];
    }
    return a > Math.abs(b) && d > Math.abs(c);
}
// What an element shows of itself is its content alone: a picture, a film, a drawing.
const REPLACED = /^(img|video|canvas|svg)$/i;
// The part of an element that can be seen, cut down by its own clip path and by every ancestor that
// keeps its content to its box (a large image inside a small scroller shows only the scroller).
function visibleBox(element) {
    const kept = boxes?.get(element);
    if (kept)
        return kept;
    let { left, top, right, bottom } = element.getBoundingClientRect();
    // As far as the body: what's shown over the page from there, as a context menu's card, has the page's content behind it.
    for (let node = element; node && node !== document.documentElement; node = node.parentElement) {
        const style = getComputedStyle(node);
        const cut = style.clipPath && style.clipPath !== "none" ? style.clipPath : "";
        // Whatever keeps its content to its own box: a scroller, paint containment, a clip path.
        const kept = node === element ? "" : `${style.overflow} ${style.overflowX} ${style.overflowY} ${style.contain} ${style.contentVisibility}`;
        // Content kept from being drawn at all still has its place. A box so kept still draws itself, its background with it; a picture is nothing but its content.
        const undrawn = style.contentVisibility === "hidden" && (node !== element || REPLACED.test(node.tagName));
        if (!cut && !undrawn && !/hidden|clip|auto|scroll|paint|strict|content/.test(kept))
            continue;
        if (undrawn)
            right = left;
        const clip = node.getBoundingClientRect();
        // A clip path is measured in the element's own pixels, which a transform scales.
        const wide = node.offsetWidth || clip.width;
        const tall = node.offsetHeight || clip.height;
        let sides = insets(cut, wide, tall);
        // Turned or mirrored, its sides aren't where the page has them: it's taken whole.
        if (sides.some(Boolean) && !upright(node))
            sides = [0, 0, 0, 0];
        const [above, after, below, before] = sides.map((side, index) => side * ((index % 2 ? clip.width / wide : clip.height / tall) || 1));
        left = Math.max(left, clip.left + before);
        top = Math.max(top, clip.top + above);
        right = Math.min(right, clip.right - after);
        bottom = Math.min(bottom, clip.bottom - below);
    }
    const box = new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
    boxes?.set(element, box);
    return box;
}
// Whether the glass stands within the visible part of the content. Glass that
// reaches past it has something else behind the rest of it, which the content
// can't stand in for: a panel over the edge of a picture would be the
// picture's edge, smeared to its own.
function standsWithin(box, candidate) {
    const other = visibleBox(candidate);
    const overlaps = other.left < box.right && other.right > box.left && other.top < box.bottom && other.bottom > box.top;
    // To a pixel: boxes laid out at fractions of one.
    return overlaps && other.left <= box.left + 1 && other.right >= box.right - 1 && other.top <= box.top + 1 && other.bottom >= box.bottom - 1;
}
// Glass growing to fill what holds it, as a context menu's out of a point,
// stands where it will once grown: content it would leave on the way isn't
// taken up for the few frames it has it, to be dropped in sight.
const extent = (element) => {
    const held = element.parentElement;
    return held?.hasAttribute("data-lg-extent") ? held : null;
};
function reach(element, box = element.getBoundingClientRect()) {
    const held = extent(element);
    if (!held)
        return box;
    const to = held.getBoundingClientRect();
    const left = Math.min(box.left, to.left);
    const top = Math.min(box.top, to.top);
    return new DOMRect(left, top, Math.max(box.right, to.right) - left, Math.max(box.bottom, to.bottom) - top);
}
/** The marked content behind the glass: the closest one whose visible part the glass stands within. */
function findBackdrop(element) {
    const box = reach(element);
    const behind = (candidate) => !candidate.contains(element) && !element.contains(candidate) && !(candidate instanceof SVGElement && candidate.ownerSVGElement) && standsWithin(box, candidate);
    // As far as the body: what's shown over the page from there, as a context menu's card, has the page's content behind it.
    for (let node = element.parentElement; node && node !== document.documentElement; node = node.parentElement) {
        const found = [...node.querySelectorAll(`[${MARK}]`)].find(behind);
        if (found)
            return found;
    }
    return null;
}
// Content can scroll out from under glass that stays, a bar fixed over a
// page and a picture going by, and either can be moved from under the other
// by the page's layout, which tells no one. Glass over marked content, or
// that has left some, is asked each frame if it still is.
const standing = new Set();
let asking = 0;
function ask() {
    boxes = new Map();
    for (const still of [...standing])
        still();
    boxes = null;
    // One asked may have stopped and begun again.
    cancelAnimationFrame(asking);
    asking = standing.size ? requestAnimationFrame(ask) : 0;
}
function onMoved(still) {
    standing.add(still);
    asking ||= requestAnimationFrame(ask);
    return () => {
        standing.delete(still);
        if (standing.size)
            return;
        cancelAnimationFrame(asking);
        asking = 0;
    };
}
// Marked content coming, going, or being marked: told once a frame, however
// much of the page changed. So is the bending being turned off or on (see
// flat, in lens.ts), which changes what glass has behind it to bend: nothing,
// or what's there. And changing size, which may bring it under glass
// that had none of it: told once it has stopped, as a page being resized
// changes the size of all of it on every frame.
const finders = new Set();
let watcher;
let sizes;
const sized = new Map();
let finding = 0;
let settling;
const marked = (nodes) => [...nodes].some((node) => node instanceof Element && (node.hasAttribute(MARK) || !!node.querySelector(`[${MARK}]`)));
// An SVG has no offset size.
const sizeOf = (content) => {
    if (content.offsetWidth !== undefined)
        return `${content.offsetWidth} ${content.offsetHeight}`;
    const { width, height } = content.getBoundingClientRect();
    return `${width} ${height}`;
};
const tell = () => {
    for (const find of [...finders])
        find();
};
function watchSizes() {
    for (const content of [...sized.keys()]) {
        if (content.isConnected && content.hasAttribute(MARK))
            continue;
        sizes.unobserve(content);
        sized.delete(content);
    }
    for (const content of document.querySelectorAll(`[${MARK}]`)) {
        if (sized.has(content) || (content instanceof SVGElement && content.ownerSVGElement))
            continue;
        sized.set(content, sizeOf(content));
        sizes.observe(content);
    }
}
function onBackdropChange(found) {
    if (!watcher) {
        watcher = new MutationObserver((records) => {
            if (finding || !records.some((record) => record.type === "attributes" || marked(record.addedNodes) || marked(record.removedNodes)))
                return;
            finding = requestAnimationFrame(() => {
                finding = 0;
                watchSizes();
                tell();
            });
        });
        watcher.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: [MARK, lens_1.REFRACTION] });
        sizes = new ResizeObserver(() => {
            let changed = false;
            for (const [content, was] of sized) {
                const now = sizeOf(content);
                if (now === was)
                    continue;
                sized.set(content, now);
                changed = true;
            }
            if (!changed)
                return;
            clearTimeout(settling);
            settling = setTimeout(tell, STILL);
        });
        watchSizes();
    }
    finders.add(found);
    return () => {
        finders.delete(found);
        if (finders.size)
            return;
        watcher?.disconnect();
        watcher = undefined;
        sizes?.disconnect();
        sizes = undefined;
        sized.clear();
        cancelAnimationFrame(finding);
        clearTimeout(settling);
        finding = 0;
    };
}
// The lenses kept over marked content, by the content. Each frame, one lens
// over each piece of content places them all (see lens.ts), so the bend
// stays under every glass however it or the content moves.
const followed = new Map();
let following = 0;
function follow() {
    for (const lenses of followed.values())
        lenses.values().next().value?.update();
    following = followed.size ? requestAnimationFrame(follow) : 0;
}
// Makes the glass a lens over the marked content behind it, as a thumb is
// over its track: the content is filtered with the glass's map placed where
// the glass stands, and the glass frosts it as usual. WebKit, which filters
// too slowly for a lens to move, has the glass draw its own bent rim instead
// (see drawn.ts), which follows the glass by itself.
function bend(element, source) {
    const whole = (0, optics_1.drawsWhole)(source);
    const draws = whole || (0, drawn_1.drawsLens)();
    // A filtered lens is moved by hand, each frame its glass is on screen.
    const filter = () => {
        const made = (0, lens_1.createLens)(element, source, exports.GLASS);
        let lenses = followed.get(source);
        if (!lenses)
            followed.set(source, (lenses = new Set()));
        lenses.add(made);
        following ||= requestAnimationFrame(follow);
        return {
            setActive: made.setActive,
            update: made.update,
            refit: made.refit,
            destroy() {
                const lenses = followed.get(source);
                lenses?.delete(made);
                if (lenses && !lenses.size)
                    followed.delete(source);
                made.destroy();
            },
        };
    };
    // A picture from another origin can't be read, and is bent as any other content is.
    const plain = () => ((0, drawn_1.drawsLens)() ? (0, drawn_1.createDrawnLens)(element, source, exports.GLASS) : filter());
    const lens = whole ? (0, optics_1.createOpticLens)(element, source, exports.GLASS, { instead: plain }) : plain();
    let started = false;
    // Glass that draws its face has it from the first frame it's seen in, an
    // opening's too: left to when the page is idle, as a filter's fitting is,
    // a card would come up frosted and change its material on the way.
    if (whole && element.offsetWidth) {
        started = true;
        lens.setActive(true);
    }
    const fitting = refitting(element, () => {
        paintRim(element);
        if (started)
            return lens.refit();
        started = true;
        lens.setActive(true);
    }, ["--lg-rim"], () => rimless(element), 
    // At each size on its way to another, as a menu's card growing over a
    // picture, its rim is that size's: the last one's would be stretched
    // over it, corners and all.
    () => paintRim(element, true));
    return {
        refit: fitting.refit,
        stop: () => {
            fitting.stop();
            lens.destroy();
        },
    };
}
// A browser bends what's behind glass a pixel at a time, every frame the
// glass or anything behind it moves: a frame's worth of work for a panel the
// size of a sheet, and for the sake of a rim that's a sliver of it. So glass
// above this area, in CSS pixels, frosts what's behind it and keeps its
// painted rim, but doesn't bend.
const VAST = 80_000;
/**
 * Bends what's behind the element. Content marked `data-glisse-backdrop`
 * behind it is bent in every browser: filtered with the glass's lens placed
 * where the glass stands, or in WebKit drawn bent by the glass. Over anything else, Chromium filters the live
 * backdrop with the same lens, and other browsers keep the frost and the lit
 * rim. `selection` is the tab bar's lifted lens, whose own bend is below;
 * with `bendsBackdrop` false it only takes its rims, and bends its backdrop
 * itself.
 *
 * The glass reads its settings (--lg-glass-bend, --lg-glass-dispersion,
 * --lg-rim-shine) when it fits, and again each time it renders, so settings
 * set from React, on it or above it, take effect at once.
 *
 * Plain glass with `bendsBackdrop` false only frosts what's behind it, as
 * glass too large to bend does (see VAST), and as any glass does under
 * `data-glisse-refraction="off"` (see flat, in lens.ts).
 */
/**
 * The glass this stands on, if it's inside one. Glass on glass has the glass under it behind it, not the page: it's
 * a faint layer on that (see styles.css), as a control in a panel is on a Mac. What opens over the page from inside
 * glass, as a menu's card, isn't on it.
 */
function glassUnder(element) {
    for (let at = element.parentElement; at; at = at.parentElement) {
        if (at.classList.contains("lg-glass"))
            return at;
        if (at.hasAttribute("popover") || at.matches("dialog, .lg-menu-card, .lg-combobox-card, .lg-context-menu-card"))
            return null;
    }
    return null;
}
function attachRefraction(element, selection = false, bendsBackdrop = true) {
    if (selection) {
        fitSelection(element, bendsBackdrop && (0, exports.refractsBackdrop)());
        const stop = refractSelection(element, bendsBackdrop);
        return {
            refit: () => fitSelection(element, bendsBackdrop && (0, exports.refractsBackdrop)()),
            destroy: stop,
        };
    }
    element.toggleAttribute("data-within", !!glassUnder(element));
    paintRim(element);
    let across = 0;
    let down = 0;
    const whole = extent(element) ?? element;
    const over = (source) => source
        ? bend(element, source)
        : refitting(element, () => {
            paintRim(element);
            if (bendsBackdrop && !(0, lens_1.flat)(element) && (0, exports.refractsBackdrop)() && whole.offsetWidth * whole.offsetHeight <= VAST) {
                (0, lens_1.fitBackdropLens)(element, exports.GLASS, whole);
                across = whole.offsetWidth;
                down = whole.offsetHeight;
            }
            else {
                element.style.removeProperty("--lg-filter");
                across = down = 0;
            }
        }, ["--lg-filter", "--lg-rim"], () => rimless(element), () => {
            paintRim(element, true);
            if (across && (element.offsetWidth > across + 1 || element.offsetHeight > down + 1)) {
                element.style.removeProperty("--lg-filter");
                across = down = 0;
            }
        }, true, whole !== element);
    const behind = () => bendsBackdrop && !(0, lens_1.flat)(element) && !element.hasAttribute("data-within") && !element.closest("dialog[data-over]")
        ? findBackdrop(element)
        : null;
    let source = null;
    let left = null;
    let fitting = NONE;
    let bare = false;
    let stopStanding;
    let stood = [];
    const still = () => {
        const content = source ?? left;
        const box = reach(element);
        const from = visibleBox(content);
        const now = [box.x, box.y, box.width, box.height, from.x, from.y, from.width, from.height];
        if (now.every((value, index) => value === stood[index]))
            return;
        stood = now;
        if (!source && !content.getClientRects().length)
            return void ((left = null), hold(null));
        if (standsWithin(box, content) !== !!source)
            find();
    };
    const hold = (next) => {
        if (source)
            grown.unobserve(source);
        left = next ? null : (source ?? left);
        if (!left?.isConnected || (0, lens_1.flat)(element))
            left = null;
        source = next;
        if (source)
            grown.observe(source);
        stood = [];
        if (!(source ?? left))
            stopStanding = void stopStanding?.();
        else
            stopStanding ??= onMoved(still);
    };
    const find = () => {
        const found = behind();
        if (found === source && !bare)
            return void (left && !left.isConnected && hold(source));
        bare = false;
        fitting.stop();
        hold(found);
        fitting = over(found);
        paintRim(element);
    };
    const laid = element.getBoundingClientRect();
    let placed = false;
    let looking = 0;
    const grown = new ResizeObserver(() => {
        const box = element.getBoundingClientRect();
        const moved = !placed && !source && (box.left !== laid.left || box.top !== laid.top || box.width !== laid.width || box.height !== laid.height);
        if (moved)
            placed = true;
        if (source && !standsWithin(reach(element, box), source)) {
            fitting.stop();
            fitting = NONE;
            hold(null);
            bare = true;
            paintRim(element);
        }
        if (moved || bare) {
            cancelAnimationFrame(looking);
            looking = requestAnimationFrame(find);
        }
    });
    hold(behind());
    fitting = over(source);
    grown.observe(element);
    const stopWatching = onThemeChange(() => paintRim(element, false, true));
    let level = (0, lens_1.flat)(element);
    const stopFinding = onBackdropChange(() => {
        find();
        if (level === (0, lens_1.flat)(element))
            return;
        level = !level;
        fitting.refit();
    });
    return {
        refit: () => {
            element.toggleAttribute("data-within", !!glassUnder(element));
            fitting.refit();
        },
        destroy: () => {
            grown.disconnect();
            cancelAnimationFrame(looking);
            stopWatching();
            stopFinding();
            stopStanding?.();
            fitting.stop();
            element.removeAttribute("data-rim");
        },
    };
}
// A segmented control's lifted lens, on a light page, bends the track and the
// page behind it where the browser can: by Snell's law through a squircle rim
// (https://kube.io/blog/liquid-glass-css-svg/), pushed outwards, split into
// red, green and blue. Both its and the tab bar's lifted lenses take iOS's
// brighter rim from here; the tab bar bends its backdrop with the same lens
// as its labels (see segments.tsx).
const SELECTION_PROPERTIES = ["--lg-filter", "--lg-rim", "--lg-rim-bright"];
/**
 * Keeps a lifted selection's rims, and with `bendsBackdrop` its bend of what's
 * behind it, fitted to it as it grows. Returns a function that stops.
 */
function refractSelection(element, bendsBackdrop) {
    const properties = bendsBackdrop ? SELECTION_PROPERTIES : SELECTION_PROPERTIES.filter((name) => name !== "--lg-filter");
    const fit = () => fitSelection(element, bendsBackdrop && (0, exports.refractsBackdrop)());
    // Its rims are fitted as it's first laid out, as plain glass's is painted: it isn't seen without them.
    const fitting = refitting(element, fit, properties, () => element.style.getPropertyValue("--lg-rim") || fit());
    if (!bendsBackdrop)
        return fitting.stop;
    // Turned flat, or back, it's fitted again: what it bends with is taken from it, or given back.
    let level = (0, lens_1.flat)(element);
    const stopWatching = onBackdropChange(() => {
        if (level === (0, lens_1.flat)(element))
            return;
        level = !level;
        fitting.refit();
    });
    return () => {
        stopWatching();
        fitting.stop();
    };
}
const selections = new Map();
function profile(bezel, thickness) {
    const samples = new Float32Array(128);
    let maximum = 0;
    for (let i = 0; i < samples.length; i++) {
        const t = Math.max(0.001, i / (samples.length - 1));
        const surface = (1 - (1 - t) ** 4) ** 0.25;
        const incident = Math.atan((1 - t) ** 3 / surface ** 3);
        const refracted = Math.asin(Math.sin(incident) / 1.5);
        samples[i] = Math.tan(incident - refracted) * (thickness + surface * bezel);
        maximum = Math.max(maximum, samples[i]);
    }
    return { samples, maximum };
}
function selectionMaps({ width, height, radius, exponent = 2 }) {
    const density = Math.min(devicePixelRatio || 1, 2);
    const bezel = clamp(Math.min(width, height) * 0.12, 4, 10);
    const thickness = clamp(Math.min(width, height) * 0.2, 8, 24);
    const { samples, maximum } = profile(bezel, thickness);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * density);
    canvas.height = Math.ceil(height * density);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const field = context.createImageData(canvas.width, canvas.height);
    const shine = context.createImageData(canvas.width, canvas.height);
    const bright = context.createImageData(canvas.width, canvas.height);
    const at = { distance: 0, x: 0, y: 0 };
    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            const px = ((x + 0.5) * width) / canvas.width - width / 2;
            const py = ((y + 0.5) * height) / canvas.height - height / 2;
            // How far in from the edge, and the way the edge faces there.
            (0, lens_1.edgeOf)(px, py, width / 2, height / 2, radius, exponent, at);
            const distance = -at.distance;
            const nx = at.x * Math.sign(px);
            const ny = at.y * Math.sign(py);
            let shift = 0;
            if (distance >= 0 && distance < bezel) {
                const sample = (distance / bezel) * (samples.length - 1);
                const lower = Math.floor(sample);
                const a = samples[lower];
                const b = samples[Math.min(lower + 1, samples.length - 1)];
                shift = a + (b - a) * (sample - lower);
            }
            const i = (y * canvas.width + x) * 4;
            field.data[i] = Math.round(127.5 + ((nx * shift) / maximum) * 127.5);
            field.data[i + 1] = Math.round(127.5 + ((ny * shift) / maximum) * 127.5);
            field.data[i + 2] = 128;
            field.data[i + 3] = 255;
            const light = -(nx + ny) * Math.SQRT1_2;
            const glint = Math.max(light, 0) ** 3;
            const reflected = Math.max(-light, 0) ** 3;
            shine.data[i] = shine.data[i + 1] = shine.data[i + 2] = 255;
            let alpha = 0;
            if (distance >= 0) {
                const bands = [0.18, 0.42, 0.66].map((centre) => Math.exp(-(((distance - centre) / 0.22) ** 2)));
                const peak = Math.max(...bands);
                alpha = peak * (0.06 + 0.8 * glint + 0.35 * reflected) * 0.85;
                for (let channel = 0; channel < 3; channel++) {
                    shine.data[i + channel] = Math.round(255 * (0.65 + 0.35 * (peak ? bands[channel] / peak : 0)));
                }
                // On a light page, iOS 26.1's held lens, measured: a white line about
                // 1.2px wide just inside its edge, lifting what's behind it 60-70% of
                // the way to white on every side, most where the light falls. Drawn
                // for the lens at rest, which a hold enlarges by about 1.3.
                const wide = [0.4, 0.5, 0.6].map((centre) => Math.exp(-(((distance - centre) / 0.4) ** 2)));
                const top = Math.max(...wide);
                for (let channel = 0; channel < 3; channel++) {
                    bright.data[i + channel] = Math.round(255 * (0.85 + 0.15 * (top ? wide[channel] / top : 0)));
                }
                bright.data[i + 3] = Math.round(clamp(top * (0.55 + 0.3 * glint + 0.15 * reflected), 0, 1) * 255);
            }
            shine.data[i + 3] = Math.round(clamp(alpha, 0, 1) * 255);
        }
    }
    context.putImageData(field, 0, 0);
    const displacement = canvas.toDataURL();
    context.putImageData(shine, 0, 0);
    const highlight = canvas.toDataURL();
    context.putImageData(bright, 0, 0);
    const brightHighlight = canvas.toDataURL();
    return { displacement, highlight, brightHighlight, scale: maximum * 2 };
}
// The filter only bends the rim. The rim highlight is applied in CSS, which
// Chromium positions correctly when it repaints part of the glass.
function selectionLens(shape, achromatic = false) {
    const { width, height } = shape;
    const key = [width, height, shape.radius, shape.exponent ?? 2, achromatic ? 0 : 1].join("-");
    const cached = selections.get(key);
    if (cached)
        return cached;
    const { displacement, highlight, brightHighlight, scale } = selectionMaps(shape);
    const id = `glisse-selection-${selections.size}`;
    const box = { x: 0, y: 0, width, height };
    const filter = (0, svg_1.svg)("filter", {
        id,
        ...box,
        filterUnits: "userSpaceOnUse",
        primitiveUnits: "userSpaceOnUse",
        "color-interpolation-filters": "sRGB",
    });
    filter.append((0, svg_1.svg)("feImage", { href: displacement, ...box, preserveAspectRatio: "none", result: "field" }));
    if (achromatic) {
        filter.append((0, svg_1.svg)("feDisplacementMap", {
            in: "SourceGraphic",
            in2: "field",
            scale,
            xChannelSelector: "R",
            yChannelSelector: "G",
        }));
    }
    else {
        const channels = [
            ["r", 1.035, "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"],
            ["g", 1, "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0"],
            ["b", 0.965, "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0"],
        ];
        for (const [name, factor, values] of channels) {
            filter.append((0, svg_1.svg)("feDisplacementMap", {
                in: "SourceGraphic",
                in2: "field",
                scale: scale * factor,
                xChannelSelector: "R",
                yChannelSelector: "G",
                result: `${name}-ray`,
            }), (0, svg_1.svg)("feColorMatrix", { in: `${name}-ray`, type: "matrix", values, result: name }));
        }
        filter.append((0, svg_1.svg)("feComposite", { in: "r", in2: "g", operator: "arithmetic", k2: 1, k3: 1, result: "rg" }), (0, svg_1.svg)("feComposite", { in: "rg", in2: "b", operator: "arithmetic", k2: 1, k3: 1 }));
    }
    (0, svg_1.container)().append(filter);
    const result = { filter: `url("#${id}")`, rim: `url("${highlight}")`, brightRim: `url("${brightHighlight}")` };
    selections.set(key, result);
    return result;
}
function fitSelection(element, filtered) {
    const shape = (0, lens_1.shapeOf)(element);
    if (!shape)
        return;
    const disp = parseFloat(getComputedStyle(element).getPropertyValue("--lg-glass-dispersion"));
    const { filter, rim, brightRim } = selectionLens(shape, Number.isFinite(disp) && disp <= 0);
    if (filtered && (0, lens_1.flat)(element))
        element.style.removeProperty("--lg-filter");
    else if (filtered)
        element.style.setProperty("--lg-filter", filter);
    element.style.setProperty("--lg-rim", rim);
    element.style.setProperty("--lg-rim-bright", brightRim);
}
// Rehearsals take turns, one control's at a time, so a page of controls
// doesn't draw them all in the same frames.
const line = [];
let turn = null;
const pass = (from) => {
    if (turn !== from)
        return;
    turn = null;
    line.shift()?.();
};
// How long what's behind must hold still before it's rehearsed over again;
// doubled, up to SETTLED, each time it changes again after that.
const SETTLE = 300;
const SETTLED = 2400;
// What a browser readies for one control's first lift serves every control
// like it, so of the controls of one kind on a page only one rehearses: the
// kinds rehearsed, and how many controls on the page each stands for.
const rehearsed = new Map();
const marks = new WeakMap();
let marking = 0;
/**
 * The kind of control `control` is to rehearse as: those of one class and
 * theme, with a lens as tall as `lens`, scaled alike by the page, over the
 * same marked backdrop, are drawn alike.
 */
function kindOf(control, lens = control) {
    const behind = findBackdrop(control);
    if (behind && !marks.has(behind))
        marks.set(behind, ++marking);
    const box = control.getBoundingClientRect();
    // To a tenth: a width laid out at a fraction of a pixel is a hundredth off its drawn one.
    const scaled = (drawn, laid) => (laid ? (drawn / laid).toFixed(1) : "1.0");
    return [
        control.className,
        control.dataset.variant ?? "",
        "destructive" in control.dataset ? "destructive" : "",
        "tint" in control.dataset ? control.style.getPropertyValue("--lg-tint") : "",
        control.closest("[data-theme]")?.dataset.theme ?? "",
        Math.round(lens.getBoundingClientRect().height),
        scaled(box.width, control.offsetWidth),
        scaled(box.height, control.offsetHeight),
        behind ? marks.get(behind) : 0,
    ].join("|");
}
/**
 * Runs a rehearsal of a first lift while the page is idle (see segments.tsx),
 * and again once what the lift is drawn over has changed and settled: the
 * backdrop, the page's theme, or a hidden page being shown. `run` calls its
 * argument when it's done, with whether it drew anything; `end` calls off one
 * under way, and is also called when none is: it must do nothing then. It's
 * left out while another control of the same `kind` has rehearsed. Given the
 * `control`, one that wasn't laid out then is tried again once it is.
 */
function rehearsing(run, end, kind, control) {
    let cancel = () => { };
    let wait = 0;
    let settle = SETTLE;
    let changed = -Infinity;
    let settling = false;
    let stood = null;
    let running = false;
    const stand = (of) => {
        stood = of;
        rehearsed.set(of, (rehearsed.get(of) ?? 0) + 1);
    };
    const leave = () => {
        if (stood === null)
            return;
        const left = rehearsed.get(stood) - 1;
        if (left)
            rehearsed.set(stood, left);
        else
            rehearsed.delete(stood);
        stood = null;
    };
    const go = () => {
        turn = go;
        cancel = (0, lens_1.whenCalm)(() => {
            const of = kind();
            if (rehearsed.has(of)) {
                stand(of);
                return pass(go);
            }
            running = true;
            run((drew) => {
                running = false;
                if (drew)
                    stand(of);
                pass(go);
            });
        });
    };
    const queue = () => {
        settling = false;
        if (turn)
            line.push(go);
        else
            go();
    };
    const off = () => {
        running = false;
        clearTimeout(wait);
        cancel();
        end();
        const at = line.indexOf(go);
        if (at >= 0)
            line.splice(at, 1);
        pass(go);
    };
    const again = () => {
        off();
        leave();
        const now = performance.now();
        if (!settling)
            settle = now - changed > 4 * SETTLED ? SETTLE : Math.min(settle * 2, SETTLED);
        changed = now;
        settling = true;
        wait = window.setTimeout(queue, settle);
    };
    const shown = () => document.hidden || again();
    document.addEventListener("visibilitychange", shown);
    // One under way as a press begins is called off and waits its turn again:
    // it would be drawn through the start of whatever the press drags.
    const pressed = () => {
        if (!running)
            return;
        off();
        queue();
    };
    const stops = [onBackdropChange(again), onThemeChange(again), (0, lens_1.onPress)(pressed)];
    queue();
    let stopped = false;
    const stop = () => {
        stopped = true;
        off();
        leave();
        document.removeEventListener("visibilitychange", shown);
        stops.forEach((stop) => stop());
    };
    const retry = () => {
        if (stopped || stood !== null || settling || turn === go || line.includes(go))
            return;
        queue();
    };
    // A control that wasn't laid out when its turn came, as in a panel that
    // isn't shown yet, rehearses once it is.
    if (control && typeof ResizeObserver !== "undefined") {
        let was = !(0, lens_1.unseen)(control);
        const laid = new ResizeObserver(() => {
            const now = !(0, lens_1.unseen)(control);
            if (now && !was)
                retry();
            was = now;
        });
        laid.observe(control);
        stops.push(() => laid.disconnect());
    }
    return Object.assign(stop, { retry });
}

  },
  "./press": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stretches = void 0;
exports.attachPress = attachPress;
const lens_1 = require("./lens");
const refraction_1 = require("./refraction");
const spring_1 = require("./spring");
// A mouse press stays subtle.
const POINTER = { grow: 6, press: [417.6, 29.2], release: [230, 23.7] };
// A finger gets the iOS 26 glass button: it grows until its longer side is
// about 15pt bigger, and bounces back past its resting size on release.
const TOUCH = { grow: 15, press: [515, 27.3], release: [250, 11.8] };
const STEPS = 20;
/**
 * Whether a drag stretches pressed glass along its way, squashes it across
 * and pulls it after the pointer. `--lg-press-stretch: none` keeps it its
 * shape and where it is. Read off the glass as it's pressed, so it can be
 * set on the glass or on anything above it.
 */
const stretches = (el) => getComputedStyle(el).getPropertyValue("--lg-press-stretch").trim() !== "none";
exports.stretches = stretches;
/** A key's press shows for at least this long, in ms: Enter has done its work before the key is up. */
const HELD = 120;
/** `active` turns it off for glass that only sometimes answers a press. */
function attachPress(el) {
    const value = [1, 1, 0, 0];
    const paint = () => {
        el.style.scale = `${value[0]} ${value[1]}`;
        el.style.translate = `${value[2]}px ${value[3]}px`;
    };
    const springs = value.map((initial, i) => (0, spring_1.createSpring)(initial, ...POINTER.release, (next) => {
        value[i] = next;
        paint();
    }));
    let pointer = null;
    const target = (next, [stiffness, damping]) => {
        springs.forEach((spring, i) => {
            spring.tune(stiffness, damping);
            spring.set(next[i] ?? 0);
        });
    };
    const track = (event) => {
        if (!pointer)
            return;
        const { box, feel } = pointer;
        el.style.setProperty("--lg-x", `${((event.clientX - box.left) / box.width) * 100}%`);
        el.style.setProperty("--lg-y", `${((event.clientY - box.top) / box.height) * 100}%`);
        const { width, height } = box;
        const base = 1 + feel.grow / Math.max(width, height);
        const aspect = width / height;
        const dx = (event.clientX - pointer.x) / aspect;
        const dy = event.clientY - pointer.y;
        const length = Math.hypot(dx, dy);
        if (!length || !pointer.stretches)
            return target([base, base, 0, 0], feel.press);
        const nx = dx / length;
        const ny = dy / length;
        const rubber = 1 - 1 / (1 + length / height / (5 * aspect));
        const stretch = 1 + (6 / height) * rubber * Math.abs(Math.abs(nx) - Math.abs(ny));
        const horizontal = Math.abs(nx) > Math.abs(ny);
        target([
            base * (horizontal ? stretch : 1 / stretch),
            base * (horizontal ? 1 / stretch : stretch),
            nx * 8 * rubber,
            ny * 8 * rubber,
        ], feel.press);
    };
    const move = (event) => {
        if (event.pointerId === pointer?.id)
            track(event);
    };
    const end = (event) => {
        if (event && event.pointerId !== pointer?.id)
            return;
        const feel = pointer?.feel ?? POINTER;
        pointer = null;
        delete el.dataset.pressed;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
        target([1, 1, 0, 0], feel.release);
    };
    const down = (event) => {
        if (!event.isPrimary || event.button !== 0 || pointer || el.matches(":disabled, [aria-disabled='true']"))
            return;
        lift();
        pointer = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            box: el.getBoundingClientRect(),
            feel: event.pointerType === "mouse" ? POINTER : TOUCH,
            stretches: (0, exports.stretches)(el),
        };
        el.dataset.pressed = "";
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", end);
        window.addEventListener("pointercancel", end);
        track(event);
    };
    // Enter and Space press a button as a pointer does: it lights up and
    // grows, from the middle of the button that has the focus.
    let key = null;
    const lift = () => {
        if (!key)
            return;
        clearTimeout(key.timer);
        delete key.at.dataset.pressed;
        key = null;
        window.removeEventListener("keyup", keyUp);
        if (pointer)
            return;
        delete el.dataset.pressed;
        target([1, 1, 0, 0], POINTER.release);
    };
    const keyUp = (event) => {
        if (!key || (event && event.key !== key.key))
            return;
        clearTimeout(key.timer);
        key.timer = window.setTimeout(lift, Math.max(0, HELD - (performance.now() - key.since)));
    };
    const keyDown = (event) => {
        if (event.repeat || key || pointer || event.metaKey || event.ctrlKey || event.altKey)
            return;
        if (event.key !== "Enter" && event.key !== " ")
            return;
        const at = event.target.closest("button, a[href], [role='button']");
        // Space scrolls the page from a link; only Enter follows it.
        if (!at || !el.contains(at) || at.matches(":disabled, [aria-disabled='true']") || (event.key === " " && at.tagName === "A"))
            return;
        const box = el.getBoundingClientRect();
        const middle = at.getBoundingClientRect();
        el.style.setProperty("--lg-x", `${((middle.left + middle.width / 2 - box.left) / box.width) * 100}%`);
        el.style.setProperty("--lg-y", `${((middle.top + middle.height / 2 - box.top) / box.height) * 100}%`);
        el.dataset.pressed = "";
        at.dataset.pressed = "";
        const grown = 1 + POINTER.grow / Math.max(box.width, box.height, 1);
        target([grown, grown, 0, 0], POINTER.press);
        key = { key: event.key, at, since: performance.now(), timer: 0 };
        window.addEventListener("keyup", keyUp);
    };
    const reset = () => {
        end();
        lift();
    };
    // A first press is drawn ahead on a copy, as a first lift is (see
    // segments.tsx): lit and grown as a press would have it, where it can't
    // be seen.
    let copy = null;
    let frame = 0;
    const call = () => {
        cancelAnimationFrame(frame);
        copy?.remove();
        copy = null;
    };
    const ready = (0, refraction_1.rehearsing)((done) => {
        if ((0, lens_1.quiet)() || pointer || el.matches(":disabled") || (0, lens_1.unseen)(el))
            return done();
        const { width, height } = el.getBoundingClientRect();
        const pulled = (0, exports.stretches)(el);
        copy = (0, lens_1.understudy)(el);
        copy.dataset.pressed = "";
        copy.style.setProperty("--lg-x", "50%");
        copy.style.setProperty("--lg-y", "50%");
        let step = 0;
        frame = requestAnimationFrame(function next() {
            if (!copy)
                return;
            if (step === STEPS) {
                call();
                return done(true);
            }
            // Grown as a press grows it, then pulled as a drag pulls it.
            const amount = ++step / STEPS;
            const grown = 1 + (POINTER.grow / Math.max(width, height, 1)) * Math.min(1, 2 * amount);
            const pull = pulled ? Math.max(0, 2 * amount - 1) : 0;
            const stretch = 1 + (3 / Math.max(height, 1)) * pull;
            copy.style.scale = `${grown * stretch} ${grown / stretch}`;
            copy.style.translate = `${4.5 * pull}px 0px`;
            frame = requestAnimationFrame(next);
        });
    }, call, () => `press|${(0, refraction_1.kindOf)(el)}`, el);
    // A control that was disabled rehearses once it no longer is.
    const enabled = new MutationObserver(() => el.matches(":disabled") || ready.retry());
    enabled.observe(el, { attributeFilter: ["disabled"] });
    // As is one a fieldset around it had disabled.
    for (let set = el.closest("fieldset"); set; set = set.parentElement?.closest("fieldset") ?? null) {
        enabled.observe(set, { attributeFilter: ["disabled"] });
    }
    el.addEventListener("pointerdown", down);
    el.addEventListener("keydown", keyDown);
    // Pressed still when the focus leaves, it's let go: the key comes up somewhere else.
    el.addEventListener("focusout", keyUp);
    window.addEventListener("blur", reset);
    return () => {
        end();
        lift();
        ready();
        enabled.disconnect();
        springs.forEach((spring) => spring.stop());
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("keydown", keyDown);
        el.removeEventListener("focusout", keyUp);
        window.removeEventListener("blur", reset);
        el.style.removeProperty("scale");
        el.style.removeProperty("translate");
    };
}

  },
  "./segments": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mountSegments = mountSegments;
// Verbatim core engine from 0kzh/glisse/src/internal/segments.tsx adapted for vanilla DOM mounting.
const hold_1 = require("./hold");
const lens_1 = require("./lens");
const refraction_1 = require("./refraction");
const spring_1 = require("./spring");
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
const REST = [1024, 58.9, 676, 47.8];
const UNDER = 0.5;
const DRAG = [2500, 94, 576, 44.2];
const LENS = {
    strength: 0.2,
    strengthProperty: "--lg-tab-bend",
    dispersion: 4,
    dispersionProperty: "--lg-tab-dispersion",
    depth: 4,
    dome: 0,
    splay: 1,
    ink: true,
    blur: 3,
    lightLifts: true,
};
const SEGMENT_LENS = {
    strength: 0.3,
    strengthProperty: "--lg-segment-bend",
    dispersion: 0.1,
    dispersionProperty: "--lg-tab-dispersion",
    depth: 2.5,
    dome: 0,
    splay: 1,
    lightLifts: true,
};
function attach({ bar, glass, thumb, labels, lensed, lens, tint, row }, options, bendsBackdrop, select, ahead = true) {
    const tabs = [...labels.querySelectorAll(".lg-tab")];
    let slot = 0;
    let width = 0;
    let height = 0;
    let inset = 0;
    let padding = 0;
    let growX = 16;
    let growY = 12;
    let active = -1;
    let shown = false;
    let settleFrame = 0;
    let gesture = null;
    const state = { x: 0, lift: 0 };
    const refraction = (0, lens_1.createLens)(lens, lensed, options, labels);
    const backdrop = bendsBackdrop && (0, refraction_1.refractsBackdrop)() ? (0, lens_1.createBackdropLens)(lens, options) : null;
    let lensing = false;
    const mark = () => bar.toggleAttribute("data-away", active < 0 || Math.abs(state.x - active * slot) > 0.5);
    let lastSetW = 0;
    const measure = () => {
        const style = getComputedStyle(bar);
        padding = parseFloat(style.paddingLeft) || 0;
        const padRight = parseFloat(style.paddingRight) || 0;
        if (tabs.length) {
            if (bar.hasAttribute("data-fill")) {
                const fillAvail = bar.clientWidth - padding - padRight;
                if (fillAvail > 0) {
                    const nextW = fillAvail / tabs.length;
                    if (Math.abs(nextW - lastSetW) >= 0.5) {
                        lastSetW = nextW;
                        bar.style.setProperty("--lg-tab-width", `${nextW}px`);
                    }
                }
            }
            else {
                let maxText = 0;
                for (const tab of tabs) {
                    const txt = tab.querySelector(".lg-tab-text") || tab;
                    maxText = Math.max(maxText, txt.scrollWidth, txt.getBoundingClientRect().width);
                }
                if (maxText > 0) {
                    const padX = parseFloat(style.getPropertyValue("--lg-tab-pad-x")) || 34;
                    const minW = parseFloat(style.getPropertyValue("--lg-tab-min-width")) || 56;
                    const hostW = bar.parentElement ? bar.parentElement.clientWidth : 0;
                    const maxSlot = hostW > 0 ? Math.floor((hostW - padding - padRight) / tabs.length) : Infinity;
                    const wanted = Math.max(minW, Math.ceil(maxText + padX));
                    const fitted = Number.isFinite(maxSlot) && maxSlot >= 48 ? Math.min(wanted, maxSlot) : wanted;
                    if (fitted > 0 && Math.abs(fitted - lastSetW) >= 0.5) {
                        lastSetW = fitted;
                        bar.style.setProperty("--lg-tab-width", `${fitted}px`);
                    }
                }
            }
        }
        const avail = bar.clientWidth - padding - padRight;
        slot = tabs.length && avail > 0 ? avail / tabs.length : 0;
        inset = parseFloat(style.getPropertyValue("--lg-thumb-inset")) || 0;
        width = Math.max(1, slot - 2 * inset);
        height = Math.max(1, lens.offsetHeight);
        growX = parseFloat(style.getPropertyValue("--lg-lens-grow-x")) || 0;
        growY = parseFloat(style.getPropertyValue("--lg-lens-grow-y")) || 0;
    };
    const paint = () => {
        if (!slot)
            return;
        const { x, lift } = state;
        const sx = 1 + (growX / width) * lift;
        const sy = 1 + (growY / height) * lift;
        const transform = `translateX(${x}px) scale(${sx}, ${sy})`;
        lens.style.transform = tint.style.transform = transform;
        if (thumb)
            thumb.style.transform = transform;
        lens.style.setProperty("--lg-lift", String(clamp(lift, 0, 1)));
        lens.style.setProperty("--lg-lift-y", String(sy));
        row.style.transform = `scale(${1 / sx}, ${1 / sy}) translate(${-x + (sx - 1) * (inset + width / 2)}px, ${(sy - 1) * (inset + height / 2)}px)`;
        if (!gesture && lift < 0.01)
            delete bar.dataset.refracting;
        mark();
        if (lift > 0.01 !== lensing) {
            lensing = lift > 0.01;
            bar.toggleAttribute("data-lensing", lensing);
            refraction.setActive(lensing);
        }
        const amount = clamp(lift, 0, 1);
        const under = clamp((lift - UNDER) / (1 - UNDER), 0, 1);
        lens.style.setProperty("--lg-rest", String(clamp(1 - lift / UNDER, 0, 1)));
        lens.style.setProperty("--lg-under", String(under));
        bar.toggleAttribute("data-under", lift > UNDER);
        refraction.update(amount);
        backdrop?.update(under);
    };
    const x = (0, spring_1.createSpring)(0, REST[0], REST[1], (value) => {
        state.x = value;
        paint();
    });
    const lift = (0, spring_1.createSpring)(0, REST[2], REST[3], (value) => {
        state.lift = value;
        paint();
    });
    const move = (target, lifted, instant = false) => {
        const [slideStiffness, slideDamping, liftStiffness, liftDamping] = gesture ? DRAG : REST;
        x.tune(slideStiffness, slideDamping);
        lift.tune(liftStiffness, liftDamping);
        x.set(target, instant);
        lift.set(lifted ? 1 : 0, instant);
    };
    const settle = (instant = false) => {
        mark();
        if (gesture)
            return;
        const show = active >= 0;
        if (show)
            delete bar.dataset.hidden;
        else
            bar.dataset.hidden = "";
        if (show)
            move(active * slot, false, instant || !shown);
        shown = show;
    };
    const position = (event) => clamp(gesture.anchor + (event.clientX - gesture.x) / gesture.scale, 0, slot * Math.max(0, tabs.length - 1));
    const light = (event, box, scale) => {
        const px = (event.clientX - box.left) / scale;
        glass.style.setProperty("--lg-x", `${clamp((px / Math.max(1, box.width / scale)) * 100, 0, 100)}%`);
        lens.style.setProperty("--lg-x", `${clamp(((px - padding - inset - state.x) / width) * 100, 0, 100)}%`);
    };
    const release = () => {
        const old = gesture;
        gesture = null;
        delete bar.dataset.lifted;
        delete lens.dataset.pressed;
        if (old && bar.hasPointerCapture(old.id))
            bar.releasePointerCapture(old.id);
        return old;
    };
    let suppressClick = false;
    const fit = () => {
        measure();
        bar.toggleAttribute("data-light", parseFloat(getComputedStyle(lens).getPropertyValue("--lg-lens-shine")) < 0);
        backdrop?.refit();
    };
    const onPointerDown = (event) => {
        const tab = event.target.closest(".lg-tab");
        if (!event.isPrimary || event.button !== 0 || gesture || !tab)
            return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
        cancelAnimationFrame(settleFrame);
        settleFrame = 0;
        fit();
        const box = bar.getBoundingClientRect();
        gesture = {
            id: event.pointerId,
            x: event.clientX,
            anchor: tabs.indexOf(tab) * slot,
            moved: false,
            box,
            scale: bar.offsetWidth && box.width ? box.width / bar.offsetWidth : 1,
            at: performance.now(),
        };
        suppressClick = false;
        bar.dataset.lifted = "";
        bar.dataset.refracting = "";
        delete bar.dataset.hidden;
        lens.dataset.pressed = "";
        light(event, box, gesture.scale);
        move(gesture.anchor, true, !shown);
        shown = true;
    };
    const onPointerMove = (event) => {
        if (event.pointerId !== gesture?.id)
            return;
        if (!gesture.moved && Math.abs(event.clientX - gesture.x) > 6) {
            gesture.moved = true;
            bar.setPointerCapture(event.pointerId);
        }
        if (gesture.moved)
            move(position(event), true);
        light(event, gesture.box, gesture.scale);
    };
    const onPointerEnd = (event) => {
        if (event.pointerId !== gesture?.id)
            return;
        if (event.type === "lostpointercapture" && event.target !== bar)
            return;
        const index = slot ? Math.round(position(event) / slot) : active;
        const { moved, box } = release();
        const near = event.clientY >= box.top - 24 && event.clientY <= box.bottom + 24;
        if (event.type === "pointerup" && (moved || near)) {
            suppressClick = true;
            settleFrame = requestAnimationFrame(() => {
                settleFrame = 0;
                settle();
            });
            tabs[index]?.click();
        }
        else {
            suppressClick = moved;
            settle();
        }
    };
    const onTouchMove = (event) => {
        if (gesture && event.cancelable && (0, hold_1.held)(gesture.at, gesture.moved))
            event.preventDefault();
    };
    const onClick = (event) => {
        if (event.isTrusted && suppressClick && event.detail !== 0) {
            suppressClick = false;
            event.preventDefault();
            return;
        }
        const tab = event.target.closest(".lg-tab");
        if (!tab || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
        const index = tabs.indexOf(tab);
        if (index >= 0)
            select(index);
    };
    const onKeyDown = (event) => {
        const tab = event.target.closest(".lg-tab");
        if (!tab || !keys.includes(event.key))
            return;
        event.preventDefault();
        const current = tabs.indexOf(tab);
        const index = event.key === "Home"
            ? 0
            : event.key === "End"
                ? tabs.length - 1
                : (current + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
        select(index);
        tabs[index]?.focus();
    };
    const reset = () => {
        cancelAnimationFrame(settleFrame);
        settleFrame = 0;
        release();
        settle(true);
    };
    const onVisibilityChange = () => {
        if (document.hidden)
            reset();
    };
    let lastSlot = 0;
    const observer = new ResizeObserver(() => {
        measure();
        if (!gesture)
            settle(true);
        if (slot > 0 && Math.abs(slot - lastSlot) > 0.5) {
            lastSlot = slot;
            bar.dispatchEvent(new CustomEvent("lg-seg-resized"));
        }
    });
    measure();
    bar.dataset.ready = "";
    bar.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
    bar.addEventListener("lostpointercapture", onPointerEnd);
    bar.addEventListener("touchmove", onTouchMove, { passive: false });
    bar.addEventListener("click", onClick, true);
    bar.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", reset);
    observer.observe(bar);
    const ready = ahead ? rehearse(bar, options, bendsBackdrop, () => (gesture ? -1 : active)) : () => { };
    return {
        setActive(index) {
            cancelAnimationFrame(settleFrame);
            settleFrame = 0;
            active = index;
            measure();
            settle();
        },
        hold(amount) {
            fit();
            bar.dataset.lifted = bar.dataset.refracting = lens.dataset.pressed = "";
            x.set((active + (active ? -amount : amount) / 2) * slot, true);
            lift.set(amount, true);
        },
        destroy() {
            ready();
            cancelAnimationFrame(settleFrame);
            x.stop();
            lift.stop();
            refraction.destroy();
            backdrop?.destroy();
            observer.disconnect();
            for (const key of ["ready", "hidden", "lifted", "refracting", "lensing", "away", "light", "under"])
                delete bar.dataset[key];
            bar.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", onPointerEnd);
            window.removeEventListener("pointercancel", onPointerEnd);
            bar.removeEventListener("lostpointercapture", onPointerEnd);
            bar.removeEventListener("touchmove", onTouchMove);
            bar.removeEventListener("click", onClick, true);
            bar.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("visibilitychange", onVisibilityChange);
            window.removeEventListener("blur", reset);
        },
    };
}
const STEPS = 20;
function rehearse(bar, options, bendsBackdrop, selected) {
    let copy = null;
    let instance = null;
    let unfit = () => { };
    let frame = 0;
    const end = () => {
        cancelAnimationFrame(frame);
        unfit();
        instance?.destroy();
        copy?.remove();
        instance = copy = null;
    };
    const run = (done) => {
        const index = selected();
        if ((0, lens_1.quiet)() || index < 0 || (0, lens_1.unseen)(bar))
            return done();
        copy = (0, lens_1.understudy)(bar);
        const part = (selector) => copy.querySelector(selector);
        unfit = (0, refraction_1.refractSelection)(part(".lg-tab-lens"), bendsBackdrop === false);
        instance = attach({
            bar: copy,
            glass: part(".lg-tab-bar-glass"),
            thumb: part(".lg-segmented-thumb"),
            labels: part(".lg-tab-labels"),
            lensed: part(".lg-tab-lensed"),
            lens: part(".lg-tab-lens"),
            tint: part(".lg-tab-tint"),
            row: part(".lg-tab-row"),
        }, options, bendsBackdrop, () => { }, false);
        instance.setActive(index);
        let step = 0;
        frame = requestAnimationFrame(function next() {
            if (step === STEPS) {
                end();
                return done(true);
            }
            instance.hold(++step / STEPS);
            frame = requestAnimationFrame(next);
        });
    };
    return (0, refraction_1.rehearsing)(run, end, () => (0, refraction_1.kindOf)(bar, bar.querySelector(".lg-tab-lens") ?? bar), bar);
}
const mounted = new WeakMap();
function fillContent(el, item) {
    const span = document.createElement("span");
    span.className = "lg-tab-text";
    if (item.html != null)
        span.innerHTML = item.html;
    else
        span.textContent = item.label;
    el.append(span);
}
function mountSegments(bar, opts) {
    const sig = opts.kind + "|" + (opts.size ?? "") + "|" + opts.items.map((it) => it.value + ":" + (it.html ?? it.label)).join("\n");
    const prev = mounted.get(bar);
    if (prev && prev.sig === sig) {
        if (opts.onSelect)
            prev.setOnSelect(opts.onSelect);
        if (typeof opts.active === "number")
            prev.setActive(opts.active);
        return prev;
    }
    prev?.destroy();
    const segmented = opts.kind === "segmented";
    let onSelect = opts.onSelect ?? (() => { });
    let active = typeof opts.active === "number" ? opts.active : 0;
    bar.classList.remove("lg-tab-bar", "lg-segmented");
    bar.classList.add(segmented ? "lg-segmented" : "lg-tab-bar");
    if (opts.size)
        bar.dataset.size = opts.size;
    else
        delete bar.dataset.size;
    if (opts.role)
        bar.setAttribute("role", opts.role);
    bar.style.setProperty("--lg-tabs", String(opts.items.length));
    bar.style.setProperty("--lg-index", String(Math.max(active, 0)));
    bar.replaceChildren();
    const glass = document.createElement("span");
    glass.className = "lg-glass lg-tab-bar-glass";
    glass.setAttribute("aria-hidden", "true");
    bar.append(glass);
    let thumb = null;
    if (segmented) {
        thumb = document.createElement("span");
        thumb.className = "lg-segmented-thumb";
        thumb.setAttribute("aria-hidden", "true");
        bar.append(thumb);
    }
    const labels = document.createElement("span");
    labels.className = "lg-tab-labels";
    labels.setAttribute("role", "none");
    const lensed = document.createElement("span");
    lensed.className = "lg-tab-labels lg-tab-lensed";
    lensed.setAttribute("aria-hidden", "true");
    const tint = document.createElement("span");
    tint.className = "lg-tab-tint";
    tint.setAttribute("aria-hidden", "true");
    const row = document.createElement("span");
    row.className = "lg-tab-row";
    tint.append(row);
    const buttons = [];
    const lensedCopies = [];
    opts.items.forEach((item, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lg-tab";
        if (opts.itemRole === "tab")
            btn.setAttribute("role", "tab");
        else if (opts.itemRole === "radio")
            btn.setAttribute("role", "radio");
        if (item.attrs) {
            for (const [k, v] of Object.entries(item.attrs))
                btn.setAttribute(k, v);
        }
        const face = document.createElement("span");
        face.className = "lg-tab-face";
        fillContent(face, item);
        btn.append(face);
        labels.append(btn);
        buttons.push(btn);
        const lcopy = document.createElement("span");
        lcopy.className = "lg-tab-copy";
        fillContent(lcopy, item);
        lensed.append(lcopy);
        lensedCopies.push(lcopy);
        const tcopy = document.createElement("span");
        tcopy.className = "lg-tab-copy";
        fillContent(tcopy, item);
        row.append(tcopy);
    });
    const lens = document.createElement("span");
    lens.className = "lg-glass lg-tab-lens";
    lens.setAttribute("aria-hidden", "true");
    const rim = document.createElement("span");
    rim.className = "lg-tab-rim";
    lens.append(rim);
    bar.append(labels, lensed, tint, lens);
    const syncAttrs = (idx) => {
        active = idx;
        bar.style.setProperty("--lg-index", String(Math.max(idx, 0)));
        buttons.forEach((btn, i) => {
            const sel = i === idx;
            btn.toggleAttribute("data-selected", sel);
            if (opts.itemRole === "tab")
                btn.setAttribute("aria-selected", String(sel));
            else {
                btn.setAttribute("aria-pressed", String(sel));
                if (opts.itemRole === "radio")
                    btn.setAttribute("aria-checked", String(sel));
            }
            btn.tabIndex = sel || (idx < 0 && i === 0) ? 0 : -1;
        });
        lensedCopies.forEach((c, i) => c.toggleAttribute("data-selected", i === idx));
    };
    syncAttrs(active);
    const glassRef = (0, refraction_1.attachRefraction)(glass, false, true);
    const lensRef = (0, refraction_1.attachRefraction)(lens, true, segmented);
    const ctrl = attach({ bar, glass, thumb, labels, lensed, lens, tint, row }, segmented ? SEGMENT_LENS : LENS, !segmented, (index) => {
        syncAttrs(index);
        ctrl.setActive(index);
        const item = opts.items[index];
        if (item)
            onSelect(index, item);
    });
    ctrl.setActive(active);
    glassRef.refit();
    lensRef.refit();
    const onResized = () => {
        glassRef.refit();
        lensRef.refit();
    };
    bar.addEventListener("lg-seg-resized", onResized);
    const api = {
        sig,
        setActive(index) {
            if (index < 0 || index >= opts.items.length)
                return;
            syncAttrs(index);
            ctrl.setActive(index);
        },
        setOnSelect(fn) {
            onSelect = fn;
        },
        refit() {
            ctrl.setActive(active);
            glassRef.refit();
            lensRef.refit();
        },
        getState() {
            return { active, lifted: bar.hasAttribute("data-lifted"), count: opts.items.length };
        },
        destroy() {
            bar.removeEventListener("lg-seg-resized", onResized);
            ctrl.destroy();
            glassRef.destroy();
            lensRef.destroy();
            mounted.delete(bar);
        },
    };
    mounted.set(bar, api);
    bar.__lgSeg = api;
    return api;
}

  },
  "./index": function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.glisse = void 0;
// Public vanilla DOM entrypoint wrapping official 0kzh/glisse internals.
const press_1 = require("./press");
const refraction_1 = require("./refraction");
const segments_1 = require("./segments");
const spring_1 = require("./spring");
const managed = new Map();
let backdropVer = 0;
function register(el) {
    if (managed.has(el))
        return;
    // Segments manage their own internal glass + lens elements.
    if (el.classList.contains("lg-tab-bar-glass") || el.classList.contains("lg-tab-lens"))
        return;
    const bends = el.getAttribute("data-glisse-bend") !== "off";
    const ref = (0, refraction_1.attachRefraction)(el, false, bends);
    const unpress = el.hasAttribute("data-interactive") ? (0, press_1.attachPress)(el) : undefined;
    managed.set(el, { ref, unpress });
}
function scan(root = document) {
    for (const el of root.querySelectorAll(".lg-glass"))
        register(el);
    for (const [el, rec] of [...managed]) {
        if (!el.isConnected) {
            rec.unpress?.();
            rec.ref.destroy();
            managed.delete(el);
        }
    }
}
function notifyBackdrop() {
    const canvas = document.querySelector("canvas[data-glisse-backdrop]");
    if (canvas)
        canvas.dataset.glisseVer = String(++backdropVer);
}
function refreshTheme() {
    for (const rec of managed.values())
        rec.ref.refit();
    for (const bar of document.querySelectorAll(".lg-tab-bar, .lg-segmented")) {
        bar.__lgSeg?.refit();
    }
}
let initialized = false;
function init() {
    if (initialized) {
        scan(document);
        return;
    }
    initialized = true;
    scan(document);
    const mo = new MutationObserver((records) => {
        for (const r of records) {
            if (r.type === "childList") {
                for (const n of r.addedNodes) {
                    if (n.nodeType !== 1)
                        continue;
                    const el = n;
                    if (el.classList?.contains("lg-glass"))
                        register(el);
                    for (const child of el.querySelectorAll(".lg-glass"))
                        register(child);
                }
            }
        }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
}
exports.glisse = {
    init,
    scan,
    attachRefraction: refraction_1.attachRefraction,
    attachPress: press_1.attachPress,
    mountSegments: segments_1.mountSegments,
    createSpring: spring_1.createSpring,
    notifyBackdrop,
    refreshTheme,
    sync() {
        // Official glisse optics.ts tracks element rects continuously via rAF.
    },
};

  }
  };
  const __cache = {};
  function __req(id) {
    if (__cache[id]) return __cache[id].exports;
    const mod = (__cache[id] = { exports: {} });
    __mods[id](mod.exports, __req);
    return mod.exports;
  }
  return __req("./index").glisse;
})();

'use strict';
const trip = window.qingdaoTrip || JSON.parse(document.getElementById('tripData').textContent);
const baseTiles = window.qingdaoCoast || JSON.parse(document.getElementById('mapData').textContent);
const $ = id => document.getElementById(id);
const paths = {
  camera:'M3 7.5h4l2-3h6l2 3h4v12H3z M15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M14.3 10a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0',
  train:'M5 17V6c0-3 14-3 14 0v11l-2 2H7z M5 11h14 M8 21l2-2m6 2-2-2 M8 15h1m6 0h1',
  left:'m14.5 5-7 7 7 7',right:'m9.5 5 7 7-7 7',arrow:'M3 12h16m-7-7 7 7-7 7',upright:'M5 19 18 6 M8 6h10v10',
  plus:'M5 12h14m-7-7v14',minus:'M5 12h14',fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5 M10 12h4m-2-2v4',
  direction:'m21 3-7 18-3-8-8-3z',basket:'m3 10 2 10h14l2-10z M2 10h20 M7 10l4-7m6 7-4-7m-3 11v3m4-3v3',
  phone:'M5 3h4l2 5-3 2c1.4 3.2 3 4.7 6 6l2-3 5 2v4c0 2-3 3-6 2C8 18 4 14 3 7c-.4-2 .5-4 2-4z',
  chevron:'m5 9 7 7 7-7',close:'m5 5 14 14m0-14L5 19',sun:'M2 17h20 M6 15a6 6 0 0 1 12 0 M12 2v3M4 7l2 2m14-2-2 2 M5 21h14',
  meal:'M5 3v6c0 3 5 3 5 0V3 M7.5 3v18 M18 3c-3 2-4 9 0 10v8m0-18v10',
  bed:'M3 19V7m0 9h18v3M3 11h6v5m0-5h9c2 0 3 1 3 4v1',
  walk:'m5 20 4-6 3-3 1-4 3 4 3 1 M8 8l4-2 M10 15l4 1 2 5 M15 3a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 1 1 3.4 0',
  gull:'M2 14c4-3 9-3 12 1 2-5 5-8 9-9M8 9c2-1 4-1 6 1',
  copy:'M9 9h10v10H9z M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
  expand:'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
  panel:'M4 4h16v16H4z M9 4v16',
  check:'m5 12.5 4.5 4.5L19 7.5',
  route:'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12-10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 15V9a3 3 0 0 1 3-3h7m-3-3 3 3-3 3',
  theme:'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z'
};
function icon(name) {
  return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[name]||paths.pin)+'"/></svg>';
}
function esc(v) {
  return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function paragraphs(text) {
  return String(text||'').split(/\n+/).filter(Boolean).map(p=>'<p>'+esc(p)+'</p>').join('');
}
function ext(label,url) {
  return '<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
}
function externalLinks(refs) {
  return refs.map(ref=>ext(ref[0],ref[1])).join(' ');
}
for (const el of document.querySelectorAll('[data-ico]')) el.innerHTML=icon(el.dataset.ico);

/* Adaptive System Theme (Follows OS dark/light by default, one-tap manual override) */
const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');
function isDarkMode() {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === 'dark') return true;
  if (explicit === 'light') return false;
  return darkMedia.matches;
}
function syncThemeIcon() {
  const btn = $('themeToggle');
  if (!btn) return;
  const dark = isDarkMode();
  btn.innerHTML = icon(dark ? 'sun' : 'theme');
  btn.setAttribute('aria-label', dark ? '切换到浅色地图' : '切换到深色地图');
  btn.title = dark ? '切换到浅色模式' : '切换到深色模式';
}
$('themeToggle')?.addEventListener('click', () => {
  const next = isDarkMode() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  remember('theme', next);
  syncThemeIcon();
  if (typeof schedule === 'function') schedule();
  if (typeof glisse !== 'undefined') glisse.refreshTheme();
  showToast(next === 'dark' ? '已切换深色地图' : '已切换浅色地图');
});
darkMedia.addEventListener?.('change', () => {
  if (!document.documentElement.dataset.theme) {
    syncThemeIcon();
    if (typeof schedule === 'function') schedule();
    if (typeof glisse !== 'undefined') glisse.refreshTheme();
  }
});
syncThemeIcon();

/* Toast & Clipboard Helper */
let toastTimer=0, toastHideTimer=0;
function showToast(msg) {
  const el=$('toast');
  if(!el)return;
  clearTimeout(toastTimer);clearTimeout(toastHideTimer);
  el.textContent=msg;
  el.hidden=false;
  el.classList.remove('is-show');
  void el.offsetWidth;
  el.classList.add('is-show');
  if(typeof glisse!=='undefined')glisse.sync(220);
  toastTimer=setTimeout(()=>{
    el.classList.remove('is-show');
    toastHideTimer=setTimeout(()=>{if(!el.classList.contains('is-show'))el.hidden=true},210);
  },1900);
}
window.showToast=showToast;

function copyText(text,msg='已复制') {
  if(!text)return;
  const fallback=()=>{
    const ta=document.createElement('textarea');
    ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
    document.body.append(ta);ta.select();
    try{document.execCommand('copy');showToast(msg);}catch{showToast('请手动长按复制');}
    ta.remove();
  };
  if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
    navigator.clipboard.writeText(text).then(()=>showToast(msg),fallback);
  }else fallback();
}

const {places,photos,hotel,plans}=trip;
const pickedPlans=[0,0,0];
const days=plans.map(variants=>variants[0]);
const initialDay=Number(document.querySelector('.qr-day-choice:checked')?.dataset.day ?? 0);
const st={day:initialDay,idx:0,expanded:-1,alt:-1,point:days[initialDay].stations[0].p,popup:false,photo:0,meal:-1,tab:'travel',detent:'half'};
const selected=()=>days[st.day].stations[st.idx];
const optionLetter=i=>String.fromCharCode(65+i);

/* Spatial Floating Sheet Controller (Glisse Spring Detents & 1:1 Pointer Drag Physics) */
const appEl=$('map'), sheetEl=$('sheet'), sheetScroll=$('sheetScroll');
const isMobileLayout=()=>window.innerWidth<900;

function detentOffsets() {
  const h=sheetEl?.offsetHeight||600;
  return {
    full: 0,
    half: Math.round(h*0.42),
    peek: Math.max(0, h-156)
  };
}
let sheetY=0;
const sheetSpring=glisse.createSpring(0, 380, 39, y=>{
  sheetY=y;
  if(!sheetEl)return;
  sheetEl.style.setProperty('--sheet-y', y.toFixed(1)+'px');
  glisse.sync();
});
function applyDetent(name,refitMap=true,opts={}) {
  st.detent=name;
  if(!sheetEl)return;
  sheetEl.dataset.detent=name;
  if(isMobileLayout()){
    const off=detentOffsets();
    const target=off[name]??off.half;
    if(opts.velocity!==undefined){
      sheetSpring.tune(380, 31);
      sheetSpring.set(target, false, opts.velocity);
    }else{
      sheetSpring.tune(380, 39);
      sheetSpring.set(target, Boolean(opts.instant));
    }
    const expBtn=$('sheetExpandBtn');
    if(expBtn)expBtn.setAttribute('aria-label',name==='full'?'收起到半屏':'展开到全屏');
  }else{
    sheetSpring.stop();
    sheetEl.style.removeProperty('--sheet-y');
    glisse.sync(60);
  }
  if(refitMap&&typeof refitForSheet==='function'){
    setTimeout(refitForSheet,40);
  }
}

function setDesktopCollapsed(collapsed) {
  appEl?.classList.toggle('sheet-collapsed',collapsed);
  const reopen=$('sheetReopen');
  if(reopen)reopen.hidden=!collapsed;
  glisse.sync(320);
  if(typeof refitForSheet==='function')setTimeout(refitForSheet,50);
}
$('sheetCollapseBtn')?.addEventListener('click',()=>setDesktopCollapsed(true));
$('sheetReopen')?.addEventListener('click',()=>setDesktopCollapsed(false));

$('sheetHandleBtn')?.addEventListener('click',()=>{
  if(!isMobileLayout())return;
  const order={half:'full',full:'peek',peek:'half'};
  applyDetent(order[st.detent]||'half',true);
});
$('sheetExpandBtn')?.addEventListener('click',()=>{
  if(!isMobileLayout())return;
  applyDetent(st.detent==='full'?'half':'full',true);
});
$('peekOpenBtn')?.addEventListener('click',()=>applyDetent('half',true));

// 1:1 Drag with Glisse spring projection & rubber-banding
{
  const dragZone=$('sheetDrag');
  let activeId=null,startY=0,baseY=0,curY=0,moved=false;
  const hist=[];
  function rubber(over,dim=140){return (over*dim*0.55)/(dim+0.55*Math.abs(over))}
  dragZone?.addEventListener('pointerdown',e=>{
    if(!isMobileLayout()||e.target.closest('button:not(#sheetHandleBtn),a,input,.lg-tab-bar,.lg-segmented'))return;
    activeId=e.pointerId;
    sheetSpring.stop();
    const off=detentOffsets();
    baseY=Number.isFinite(sheetY)?sheetY:(off[st.detent]??off.half);
    curY=baseY;startY=e.clientY;moved=false;hist.length=0;
    hist.push({y:e.clientY,t:performance.now()});
  });
  dragZone?.addEventListener('pointermove',e=>{
    if(e.pointerId!==activeId)return;
    const dy=e.clientY-startY;
    if(!moved&&Math.abs(dy)<6)return;
    if(!moved){moved=true;try{dragZone.setPointerCapture(activeId)}catch{};sheetEl.classList.add('is-dragging');}
    const off=detentOffsets();
    let y=baseY+dy;
    if(y<off.full)y=off.full+rubber(y-off.full);
    else if(y>off.peek)y=off.peek+rubber(y-off.peek);
    curY=y;
    sheetSpring.set(y,true);
    const now=performance.now();
    hist.push({y:e.clientY,t:now});
    while(hist.length>5)hist.shift();
  });
  function finishDrag(e){
    if(e.pointerId!==activeId)return;
    activeId=null;
    if(!moved)return;
    sheetEl.classList.remove('is-dragging');
    const first=hist[0],last=hist[hist.length-1];
    const dt=Math.max(1,(last?.t||0)-(first?.t||0));
    const vel=((last?.y||0)-(first?.y||0))/dt; // px/ms
    const projected=curY+vel*180;
    const off=detentOffsets();
    const candidates=['full','half','peek'];
    const best=candidates.reduce((a,b)=>Math.abs(off[a]-projected)<=Math.abs(off[b]-projected)?a:b);
    applyDetent(best,true,{velocity:vel*1000});
  }
  dragZone?.addEventListener('pointerup',finishDrag);
  dragZone?.addEventListener('pointercancel',finishDrag);
}
window.addEventListener('resize',()=>{applyDetent(st.detent,false,{instant:true})});

/* 5-Tab Switcher */
const VALID_TABS=['travel','packing','route','meals','refs'];
function switchTab(tab,opts={}) {
  if(!VALID_TABS.includes(tab))return;
  st.tab=tab;
  if(st.popup&&!opts.keepPopup){
    st.popup=false;
    $('mapPopup').hidden=true;
    if(typeof buildPins==='function')buildPins();
  }
  for(const btn of document.querySelectorAll('#sheetTabs [role="tab"]')){
    btn.setAttribute('aria-selected',String(btn.dataset.tab===tab));
  }
  $('sheetTabs')?.__lgSeg?.setActive(VALID_TABS.indexOf(tab));
  for(const panel of document.querySelectorAll('.tab-panel')){
    panel.hidden=st.popup||panel.dataset.panel!==tab;
  }
  if(tab==='route')requestAnimationFrame(()=>$('planTabs')?.__lgSeg?.refit());
  if(sheetScroll)sheetScroll.scrollTop=0;
  if(isMobileLayout()&&st.detent==='peek'&&!opts.keepDetent){
    applyDetent('half',true);
  }
  if(!isMobileLayout()&&appEl?.classList.contains('sheet-collapsed')){
    setDesktopCollapsed(false);
  }
}

function syncPeekSummary() {
  const el=$('peekText');
  if(!el)return;
  const d=days[st.day];
  if(st.popup){
    const s=selected();
    el.textContent=d.w+' · '+(st.idx+1)+'/'+d.stations.length+' · '+places[st.point].n+'（'+s.clock+'）';
  }else{
    const nextIdx=firstUndoneIndex(st.day);
    const s=d.stations[nextIdx>=0?nextIdx:0];
    el.textContent=d.w+' '+d.date+' · '+(nextIdx>0?'下一站 ':'')+s.clock+' '+s.title;
  }
}

/* Itinerary Progress Check-in State */
function doneKey(day,key){return 'done/'+day+'-'+key}
function isStopDone(day,key){return recall(doneKey(day,key),false)===true}
function toggleStopDone(day,key) {
  const next=!isStopDone(day,key);
  remember(doneKey(day,key),next);
  const stop=days[day].stations.find(s=>s.key===key);
  renderTimeline();
  renderDoneBar();
  if(typeof buildPins==='function'){buildPins();schedule();}
  if(st.popup)syncPlaceDoneBtn();
  syncPeekSummary();
  showToast(next?'已打卡：'+(stop?stop.title:'本环节'):'已取消打卡');
}
function firstUndoneIndex(day) {
  return days[day].stations.findIndex(s=>!isStopDone(day,s.key));
}
function renderDoneBar() {
  const stations=days[st.day].stations;
  const doneCount=stations.filter(s=>isStopDone(st.day,s.key)).length;
  const countEl=$('doneCount'), jumpBtn=$('jumpNextStop'), resetBtn=$('resetDone');
  if(countEl)countEl.textContent=doneCount?('已打卡 '+doneCount+'/'+stations.length):(stations.length+' 站 · 点序号打卡');
  const nextIdx=firstUndoneIndex(st.day);
  if(jumpBtn)jumpBtn.hidden=!(doneCount>0&&nextIdx>=0);
  if(resetBtn)resetBtn.hidden=doneCount===0;
}
$('jumpNextStop')?.addEventListener('click',()=>{
  const nextIdx=firstUndoneIndex(st.day);
  if(nextIdx<0)return;
  st.expanded=nextIdx;
  select(st.day,nextIdx,-1,{from:'timeline',stayInTab:true});
  $('timeline').querySelector('[data-card="'+nextIdx+'"]')?.scrollIntoView({block:'nearest',behavior:'smooth'});
});
$('resetDone')?.addEventListener('click',()=>{
  for(const s of days[st.day].stations)remember(doneKey(st.day,s.key),false);
  renderTimeline();renderDoneBar();
  if(typeof buildPins==='function'){buildPins();schedule();}
  if(st.popup)syncPlaceDoneBtn();
  syncPeekSummary();
  showToast('已重置当日打卡');
});
window.addEventListener('storage',e=>{
  if(e.key===null||e.key.startsWith(ns+'done/')){
    renderTimeline();renderDoneBar();
    if(typeof buildPins==='function'){buildPins();schedule();}
    if(st.popup)syncPlaceDoneBtn();
    syncPeekSummary();
  }
});

function stopIcon(tag) {
  if (['高铁','交通','地铁','候车','接驳'].includes(tag)) return 'train';
  if (['美食','早餐','取餐','午餐','晚餐','咖啡'].includes(tag)) return 'meal';
  if (['市集','早市','夜市'].includes(tag)) return 'basket';
  if (['住宿','按摩','放松'].includes(tag)) return 'bed';
  if (tag==='日落') return 'sun';
  if (tag==='看海') return 'gull';
  if (tag==='拍照') return 'camera';
  return 'walk';
}

function choiceButtons(node,items,fn,active,segOpts=null) {
  if (!node) return;
  if(segOpts&&typeof glisse!=='undefined'){
    glisse.mountSegments(node,{
      ...segOpts,
      items:items.map((it,i)=>typeof it==='string'?{value:String(i),label:it}:it),
      active,
      onSelect:i=>fn(i)
    });
    return;
  }
  node.replaceChildren();
  items.forEach((it,i)=>{
    const b=document.createElement('button');
    b.type='button'; b.innerHTML=typeof it==='string'?it:(it.html??esc(it.label));
    b.setAttribute('aria-pressed',String(i===active));
    b.addEventListener('click',()=>fn(i));
    node.append(b);
  });
}
function dayTabs() {
  const fullItems=days.map((d,i)=>({value:String(i),label:d.w,html:esc(d.w)+'<small>'+esc(d.date)+'</small>'}));
  const shortItems=days.map((d,i)=>({value:String(i),label:d.w}));
  choiceButtons($('days'),fullItems,i=>setDay(i,'days'),st.day,{kind:'tab-bar',role:'group',itemRole:'button'});
  choiceButtons($('sheetDays'),shortItems,i=>setDay(i,'sheetDays'),st.day);
}
function setDay(day,source='days') {
  const host=$(source);
  const keepFocus=host?.contains(document.activeElement);
  st.expanded=-1;
  select(day,0,-1,{overview:true,from:source});
  if(keepFocus)host.querySelectorAll('.lg-tab, button')[day]?.focus({preventScroll:true});
}

const modeNames={car:'四人打车',walk:'步行',inside:'市场内步行',metro:'地铁 1 号线'};
const modeShort={car:'打车',walk:'步行',inside:'场内步行',metro:'地铁'};
function legNav(l) {
  if(!l||l.mode==='inside')return '';
  const pos=id=>places[id].gcj.join(',')+','+(places[id].navName||places[id].n);
  const params=new URLSearchParams({from:pos(l.a),to:pos(l.b),mode:{car:'car',walk:'walk',metro:'bus'}[l.mode],src:'QingdaoWeekendGuide',callnative:'0'});
  return 'https://uri.amap.com/navigation?'+params;
}
function legInfo(l) {return modeNames[l.mode]+' '+l.low+'–'+l.high+' 分钟'+(l.km?' · 约 '+l.km+' km':'')}
function legCompact(l) {return (modeShort[l.mode]||modeNames[l.mode])+' '+l.low+'–'+l.high+'分'+(l.km?' · '+l.km+'km':'')}
function railInfo(t) {return t.num+' '+t.dep+' '+places[t.origin].n+' → '+t.arr+' '+places[t.dest].n+(t.car?' · '+t.car:'')}
function ticketLink(day) {return trip.urls[day===0?'去程订票':'返程订票']}
function splitClock(clock) {
  const parts=String(clock||'').split(/[–-]/);
  return [parts[0]||'', parts[1]||''];
}
function transferLine(l){
  if(!l)return '';
  const nav=legNav(l);
  return '<div class="transfer-bar"><span class="transfer-time">'+esc(l.clock.split('–')[0]||'')+'</span><span class="transfer-spine" aria-hidden="true"></span><div class="transfer-pill"><strong>'+esc(legCompact(l))+'</strong>'+(nav?'<a class="transfer-nav" href="'+esc(nav)+'" target="_blank" rel="noopener">导航 ↗</a>':'')+'</div></div>';
}

function renderPace() {
  const d=days[st.day];
  const hasAlts=plans[st.day].length>=2;
  $('planLabel').textContent=['周五方案','周六方案','周日方案'][st.day];
  const planItems=plans[st.day].map((p,i)=>({value:String(i),label:p.tab||p.name}));
  $('planTabs').parentElement.hidden=!hasAlts;
  $('mapPlans').hidden=!hasAlts;
  if(hasAlts){
    choiceButtons($('planTabs'),planItems,i=>choosePlan(st.day,i,st.day===1?null:'supper',-1,{from:'planTabs'}),pickedPlans[st.day],{kind:'segmented',size:'sm',role:'group',itemRole:'button'});
    choiceButtons($('mapPlans'),planItems,i=>choosePlan(st.day,i,st.day===1?null:'supper',-1,{from:'mapPlans'}),pickedPlans[st.day],{kind:'segmented',size:'sm',role:'group',itemRole:'button'});
  }
  $('paceNote').textContent=d.pace;
  renderDoneBar();
  syncPeekSummary();
  const rows=[];
  if(st.day===0){
    const meet=d.stations[0].clock.split('–')[0];
    rows.push([meet+' 前','上海住处 → 上海虹桥站','地铁或四人合乘','按当天导航倒推，另留 15 分钟机动。','']);
  }
  for(const e of d.stations) {
    const l=e.leg;
    if(l)rows.push([l.clock,places[l.a].n+' → '+places[l.b].n,legInfo(l),l.note,legNav(l)]);
    if(e.rail){const t=e.rail;rows.push([e.clock,places[t.origin].n+' → '+places[t.dest].n,t.num+' · '+(t.car||'')+' '+(t.seats?t.seats.map(s=>s[0]).join('/'):''),'检票口 '+(t.gate||'以现场公告为准')+'。',ticketLink(st.day)]);}
  }
  if(st.day===2){
    const end=d.stations[d.stations.length-1];
    rows.push([end.clock,places[end.p].n+'站台 → 地铁或网约车上客层','出站与接驳','先按指示出站，晚到核对末班车，可分开叫车。','']);
  }
  const weekendMetres=days.reduce((sum,day)=>sum+day.roadMetres,0);
  $('legCount').textContent='当天 '+(d.roadMetres/1000).toFixed(1)+' km · 共 '+(weekendMetres/1000).toFixed(1)+' km';
  $('legRows').innerHTML=rows.map(([time,route,mode,note,url])=>'<div class="road-row"><time>'+esc(time)+'</time><div><strong>'+esc(route)+'</strong><b>'+esc(mode)+'</b><p>'+esc(note)+'</p></div>'+(url?ext(url===ticketLink(st.day)?'12306 ↗':'导航 ↗',url):'<small></small>')+'</div>').join('');
}

function choosePlan(d,index,step=null,alt=-1,opts={}) {
  const changing=pickedPlans[d]!==index;
  if(changing){
    pickedPlans[d]=index;days[d]=plans[d][index];
    dayVisits[d]=visitsForDay(days[d]);stationOffsets[d]=offsetsForDay(dayVisits[d]);savedGeometry.key='';
    st.meal=-1;
  }
  const target=step?days[d].stations.findIndex(e=>e.key===step):0;
  const openCard=opts.openCard ?? Boolean(step);
  st.expanded=openCard?Math.max(0,target):-1;
  select(d,Math.max(0,target),alt,{...opts,overview:!step});
  renderPace();
  if(changing){renderMeals()}
}

function renderTimeline() {
  const d=days[st.day], list=$('timeline');
  const nextUndone=firstUndoneIndex(st.day);
  const anyDone=d.stations.some(s=>isStopDone(st.day,s.key));
  $('dayTitle').textContent=d.w+' '+d.date+' · '+d.name;
  $('prevStop').disabled=st.idx===0;
  $('nextStop').disabled=st.idx===d.stations.length-1;
  list.innerHTML=d.stations.map((e,i)=>{
    const open=i===st.expanded;
    const isSel=i===st.idx&&(st.popup||st.expanded>=0);
    const done=isStopDone(st.day,e.key);
    const isNext=anyDone&&i===nextUndone;
    const activeAlt=open&&st.alt>=0?e.opts[st.alt]:null;
    const targetPid=activeAlt?activeAlt.p:(e.rail?(st.day===0?e.rail.dest:e.rail.origin):e.p);
    const pl=places[targetPid];
    const directNav=(!activeAlt&&e.leg&&legNav(e.leg))||pl.nav;
    const pic=photos.findIndex(f=>f.day===st.day&&f.step===e.key&&f.alt===(open?st.alt:-1)&&(f.plan==null||f.plan===pickedPlans[st.day]));
    const [tStart,tEnd]=splitClock(e.clock);

    let body='';
    if (open) {
      const actions=[
        '<a class="mini-btn nav" href="'+esc(directNav)+'" target="_blank" rel="noopener">'+icon('direction')+'导航</a>',
        '<button type="button" class="mini-btn" data-mapstop="'+i+'">'+icon('pin')+'地图详情</button>',
        '<button type="button" class="mini-btn" data-copy="'+esc(pl.n+'｜'+pl.a)+'" data-copy-label="已复制 '+esc(pl.n)+' 地址">'+icon('copy')+'复制</button>',
        pl.phone?'<a class="mini-btn" href="tel:'+esc(pl.phone)+'">'+icon('phone')+'致电</a>':'',
        e.rail?'<a class="mini-btn" href="'+esc(ticketLink(st.day))+'" target="_blank" rel="noopener">12306 ↗</a>':'',
        pic>=0?'<button type="button" class="mini-btn" data-photo="'+pic+'">'+icon('camera')+'实景</button>':''
      ].filter(Boolean).join('');
      const options=e.opts.map((o,k)=>'<button type="button" class="opt'+(st.alt===k?' picked':'')+'" data-alt="'+k+'" aria-pressed="'+(st.alt===k)+'"><strong>备选 '+optionLetter(k)+(o.plan!=null?' · 换路线':'')+'</strong><span>'+esc(o.desc)+'</span><small>'+esc(o.travel)+'</small></button>').join('');
      const nav=legNav(e.leg);
      const detail=activeAlt
        ?'<div class="arrival-note"><strong>备选 '+optionLetter(st.alt)+' 接驳</strong> · '+esc(activeAlt.travel)+'</div>'
        :e.leg?'<div class="arrival-note">'+esc(e.leg.note)+(nav?' '+ext('两点导航 ↗',nav):'')+'</div>':'';
      let railBadge='';
      if(e.rail){
        const t=e.rail;
        const seats=t.seats?t.seats.map(s=>s[0]+(s[1]?'('+s[1]+')':'')).join(' / '):'';
        railBadge='<div class="rail-strip"><span>'+esc(t.num)+' · '+esc(t.seatClass||'')+' '+esc(t.car||'')+'</span><span>'+esc(seats)+'</span><span>检票口 '+esc(t.gate||'')+'</span></div>';
      }
      let mealNote='';
      if((e.key==='supper'||e.key==='lunch')&&e.meal&&st.alt<0){
        const fromXhs=e.meal.url.includes('xiaohongshu.com');
        mealNote='<p class="supper-evidence">'+esc(e.meal.desc)+' '+ext(fromXhs?'小红书原帖 ↗':'食客点评 ↗',e.meal.url)+'</p>';
      }
      body='<div class="stop-body"><div class="stop-actions">'+actions+'</div>'+railBadge+detail+'<div class="stop-copy">'+paragraphs(activeAlt?activeAlt.desc:e.main)+'</div>'+mealNote+pointChoices(i)+'<details class="options"'+(st.alt>=0?' open':'')+'><summary>'+e.opts.length+' 个备选方案 ▾</summary><div class="opts">'+options+'</div>'+(st.alt>=0?'<button type="button" class="return-main" data-main>返回主线位置</button>':'')+'</details></div>';
    }

    const locText=pl.a||pl.n;
    const noteText=e.note||(e.rail?(e.rail.num+' · '+(e.rail.car||'')+' · 检票口 '+(e.rail.gate||'')):'');
    return (open&&st.alt>=0?'':transferLine(e.leg))
      +'<article class="stop'+(open?' is-open':'')+(isSel?' is-selected':'')+(done?' is-done':'')+(isNext?' is-next':'')+'" data-card="'+i+'">'
      +'<div class="stop-row">'
      +'<div class="stop-clock"><time>'+esc(open&&st.alt>=0?'备'+optionLetter(st.alt):tStart)+'</time>'+(tEnd&&!(open&&st.alt>=0)?'<span>'+esc(tEnd)+'</span>':'')+'</div>'
      +'<div class="stop-rail"><button type="button" class="stop-check" data-donekey="'+esc(e.key)+'" aria-pressed="'+done+'" aria-label="'+(done?'取消打卡 ':'打卡完成 ')+esc(e.title)+'" title="'+(done?'点击取消打卡':'点击标记已到达')+'">'+(done?icon('check'):String(i+1))+'</button></div>'
      +'<button type="button" class="stop-head" data-stop="'+i+'" aria-expanded="'+open+'"'+(isSel?' aria-current="step"':'')+'>'
      +'<span class="stop-main">'
      +'<span class="stop-title-row"><span class="stop-title">'+esc(e.title)+'</span><span class="stop-tag">'+esc(e.tag)+'</span>'+(isNext?'<span class="next-pill">下一站</span>':'')+(done?'<span class="done-pill">已到</span>':'')+'</span>'
      +'<span class="stop-loc">'+icon('pin')+'<span>'+esc(locText)+'</span></span>'
      +(noteText?'<span class="stop-note">'+esc(noteText)+'</span>':'')
      +'</span>'
      +'<span class="stop-chev" aria-hidden="true"></span></button>'
      +'<a class="stop-quick-nav" href="'+esc(directNav)+'" target="_blank" rel="noopener" aria-label="导航至 '+esc(pl.n)+'" title="高德导航">'+icon('direction')+'</a>'
      +'</div>'+body+'</article>';
  }).join('');
}

// Full-screen Apple Maps-style interactive engine with Dark/Light dual cartography,
// dynamic animated routes, and interruptible smooth camera flights.
const metroWorld = 2 ** 21;
function mercator(lon,lat) {
  const sine=Math.sin(lat*Math.PI/180);
  return [(lon+180)*metroWorld/360,(.5-Math.log((1+sine)/(1-sine))/(4*Math.PI))*metroWorld];
}
const cityOrigin=mercator(120.32,36.067);
function world(lon,lat) {const p=mercator(lon,lat);return [p[0]-cityOrigin[0],p[1]-cityOrigin[1]]}
for(const p of Object.values(places)) p.w=world(...p.xy);
const visit=(id,i,part='main',alt=-1)=>({id,i,part,alt});
function visitsForDay(day) {
  const visits=[];
  if(day.start)visits.push(visit(day.start,0,'start'));
  day.stations.forEach((e,i)=>{
    visits.push(visit(e.p,i));
    for(const id of e.via)visits.push(visit(id,i,'via'));
  });
  return visits;
}
const dayVisits=days.map(visitsForDay);
const inShanghai=id=>id==='hong';
const northern=new Set(['north','lv','niu','de']);
function alternatives(d,i,k) {
  if(k<0)return [];
  const opt=days[d].stations[i].opts[k];
  return [visit(opt.p,i,'option',k)];
}
function defaultPoint(d,i,alt) {
  const e=days[d].stations[i];
  if(alt>=0)return e.opts[alt].p;
  return e.rail?(d===0?e.rail.dest:e.rail.origin):e.p;
}
function pointChoices(i) {
  const seq=st.alt<0?dayVisits[st.day].filter(v=>v.i===i):alternatives(st.day,i,st.alt);
  if(seq.length<2)return '';
  return '<div class="point-choices" aria-label="此段地点">'+seq.map(v=>
    '<button type="button" data-point="'+v.id+'" aria-pressed="'+(v.id===st.point)+'">'+esc(places[v.id].n)+'</button>').join('<span aria-hidden="true">→</span>')+'</div>';
}

const atlas=$('atlas'),canvas=$('mapCanvas'),ctx=canvas.getContext('2d');
const popup=$('mapPopup');
const cam={x:0,y:0,s:1};
let width=1,height=1,frame=0,hover=-1,manual=false,pinCache=[],popupReturn=null,flight=null;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function cancelFlight(){flight=null}

function mapPalette() {
  if(isDarkMode()) {
    return {
      land:'#1c2533', water:'#0c2642', park:'#123f32', sand:'#2b2d29',
      path:'#263346', street:'#32435c', roadCase:'#131a25', roadFill:'#536b8a',
      route:{city:'#38bdf8', rail:'#94a3b8', option:'#fbbf24'},
      routeSteps:['#38bdf8','#60a5fa','#a5b4fc'],
      routeHalo:'rgba(10,18,32,0.92)', pulse:'#e0f2fe',
      pillBg:'rgba(15,24,40,0.92)', pillInk:'#f8fafc',
      leader:'#64748b', leaderDot:'#38bdf8',
      label:'#f8fafc', labelActive:'#7cc4ff', labelHalo:'rgba(10,18,32,0.94)',
      sea:'#5da9e9', seaHalo:'#0c2642', area:'#8499b5', areaHalo:'#1c2533',
      boxBg:'rgba(18,28,44,0.9)', boxBorder:'rgba(148,163,184,0.42)', boxTitle:'#f8fafc', boxSub:'#94a3b8'
    };
  }
  return {
    land:'#edf1f5', water:'#b8daf6', park:'#cde6d2', sand:'#ebe7da',
    path:'#dfe6ee', street:'#ffffff', roadCase:'#c8d3e0', roadFill:'#ffffff',
    route:{city:'#007aff', rail:'#475569', option:'#c25e00'},
    routeSteps:['#0095ff','#0066e6','#5856d6'],
    routeHalo:'rgba(255,255,255,0.95)', pulse:'#ffffff',
    pillBg:'rgba(255,255,255,0.94)', pillInk:'#0f172a',
    leader:'#64748b', leaderDot:'#007aff',
    label:'#0f2942', labelActive:'#0066dd', labelHalo:'rgba(255,255,255,0.96)',
    sea:'#366d96', seaHalo:'#cde4f8', area:'#64748b', areaHalo:'#edf1f5',
    boxBg:'rgba(255,255,255,0.92)', boxBorder:'rgba(148,163,184,0.48)', boxTitle:'#0f2942', boxSub:'#64748b'
  };
}

// Compute unobstructed visible rectangle of the full-screen map around the floating sheet & HUD
function visibleRect() {
  const hudTop=$('hudTop');
  const topClear=hudTop&&hudTop.offsetHeight?hudTop.offsetTop+hudTop.offsetHeight+12:96;
  const rightClear=width-66;
  if(width>=900){
    const collapsed=appEl?.classList.contains('sheet-collapsed');
    const leftClear=collapsed?16:(sheetEl?.offsetWidth?sheetEl.offsetLeft+sheetEl.offsetWidth+16:438);
    return {left:leftClear, right:Math.max(leftClear+160,rightClear), top:topClear, bottom:Math.max(topClear+140,height-42)};
  }
  const off=detentOffsets();
  const sheetH=sheetEl?.offsetHeight||Math.round(height*0.86);
  const sheetVisible=Math.max(120,sheetH-(off[st.detent]??off.half)+8);
  const bottomClear=st.detent==='full'?Math.round(height*0.35):Math.max(topClear+110,height-sheetVisible-10);
  return {left:22, right:Math.max(160,rightClear), top:topClear, bottom:bottomClear};
}

function selectedVisit() {
  return (st.alt<0?dayVisits[st.day]:alternatives(st.day,st.idx,st.alt)).find(v=>v.i===st.idx&&v.id===st.point);
}

function syncPlaceDoneBtn() {
  const btn=$('placeDoneBtn');
  if(!btn)return;
  const e=selected();
  const done=isStopDone(st.day,e.key);
  btn.classList.toggle('is-done',done);
  btn.setAttribute('aria-pressed',String(done));
  btn.querySelector('span:last-child').textContent=done?'已打卡':'打卡已到';
}

function renderCurrent() {
  const e=selected(),p=places[st.point],v=selectedVisit();
  const cell=pinCache.find(pin=>pin.active);
  const opt=st.alt>=0?e.opts[st.alt]:null;
  const timing=v?.part==='start'?e.leg.clock.slice(0,5)+' 出发':opt?'备选 '+optionLetter(st.alt):e.clock;
  const total=days[st.day].stations.length;
  $('mapWhen').textContent=(st.idx+1)+' / '+total+' · '+timing;
  $('currentIcon').innerHTML=icon(stopIcon(e.tag));
  $('mapTitle').textContent=p.n;
  $('mapAddress').innerHTML=icon('pin')+'<span>'+esc(p.a)+'</span>';
  const noteEl=$('mapNote');
  if(noteEl){
    const noteText=st.alt<0?(e.note||''):'';
    noteEl.textContent=noteText;
    noteEl.hidden=!noteText;
  }
  $('mapCopyAddr').dataset.copy=p.n+'｜'+p.a;

  let detail=e.rail?railInfo(e.rail):'';
  const incoming=st.alt<0&&e.leg&&st.point===e.p?e.leg:null;
  if(incoming)detail='抵达前 '+incoming.clock+' '+modeNames[incoming.mode]+'（预留 '+incoming.high+' 分钟）';
  if(opt)detail=opt.travel;
  $('mapContext').textContent=detail;$('mapContext').hidden=!detail;

  const railStrip=$('placeRailStrip');
  if(e.rail){
    const t=e.rail;
    const seats=t.seats?t.seats.map(s=>s[0]+(s[1]?'('+s[1]+')':'')).join(' / '):'';
    railStrip.innerHTML='<span>'+esc(t.num)+' · '+esc(t.seatClass||'')+' '+esc(t.car||'')+'</span><span>'+esc(seats)+'</span><span>检票口 '+esc(t.gate||'')+'</span>';
    railStrip.hidden=false;
  }else railStrip.hidden=true;

  $('railLookup').hidden=!e.rail;
  if(e.rail)$('railLookup').href=ticketLink(st.day);
  const link=incoming&&legNav(incoming);
  $('navigate').href=link||p.nav;
  $('navigate').innerHTML=icon('direction')+(link?'两点导航':'高德导航');
  $('mapPhone').hidden=!p.phone;
  if(p.phone){$('mapPhone').href='tel:'+p.phone;$('mapPhone').innerHTML=icon('phone')+'致电门店';}

  const same=$('samePlace');
  same.replaceChildren();
  const group=cell?.entries||[];
  if(group.length>1) {
    const cue=document.createElement('span');cue.textContent='同址行程';same.append(cue);
    group.forEach(item=>{
      const b=document.createElement('button');
      b.type='button';
      const step=days[st.day].stations[item.i];
      const a=item.alt>=0?'备选 '+optionLetter(item.alt):({start:'出发',return:'返程',end:'返店'}[item.part]||step.tag);
      b.textContent=(item.i+1)+' '+a;
      b.title=step.title+' · '+places[item.id].n;
      b.setAttribute('aria-pressed',String(item.i===st.idx&&item.id===st.point&&item.alt===st.alt));
      b.onclick=()=>select(st.day,item.i,item.alt,{point:item.id,from:'group'});
      same.append(b);
    });
  }
  same.hidden=group.length<2;

  // Full place details inside the floating sheet
  $('placeMainText').innerHTML=paragraphs(opt?opt.desc:e.main);
  const evEl=$('placeMealEvidence');
  if((e.key==='supper'||e.key==='lunch')&&e.meal&&st.alt<0){
    const fromXhs=e.meal.url.includes('xiaohongshu.com');
    evEl.innerHTML=esc(e.meal.desc)+' '+ext(fromXhs?'小红书原帖评论 ↗':'食客点评 ↗',e.meal.url);
    evEl.hidden=false;
  }else evEl.hidden=true;

  $('placePoints').innerHTML=pointChoices(st.idx);
  const optHtml=e.opts.map((o,k)=>'<button type="button" class="opt'+(st.alt===k?' picked':'')+'" data-palt="'+k+'" aria-pressed="'+(st.alt===k)+'"><strong>备选 '+optionLetter(k)+(o.plan!=null?' · 换路线':'')+'</strong><span>'+esc(o.desc)+'</span><small>'+esc(o.travel)+'</small></button>').join('');
  $('placeOptions').innerHTML='<details class="options"'+(st.alt>=0?' open':'')+'><summary>'+e.opts.length+' 个备选方案 ▾</summary><div class="opts">'+optHtml+'</div>'+(st.alt>=0?'<button type="button" class="return-main" data-pmain>返回主线位置</button>':'')+'</details>';

  const pic=photos.findIndex(f=>f.day===st.day&&f.step===e.key&&f.alt===st.alt&&(f.plan==null||f.plan===pickedPlans[st.day]));
  const photoBtn=$('placePhotoBtn');
  photoBtn.hidden=pic<0;
  if(pic>=0)photoBtn.dataset.photo=String(pic);

  syncPlaceDoneBtn();
  [$('dayEnds').textContent,$('routeExtent').textContent]=days[st.day].caption;
  $('railLegend').hidden=st.day===1;
  $('optionLegend').hidden=!opt||coordKey(opt.p)===coordKey(e.p);
  $('announce').textContent=st.popup?days[st.day].w+'，'+(st.idx+1)+'/'+total+'，'+p.n:days[st.day].w+'完整路线';

  popup.hidden=!st.popup;
  popup.dataset.point=st.point;
  for(const panel of document.querySelectorAll('.tab-panel')){
    panel.hidden=st.popup||panel.dataset.panel!==st.tab;
  }
  syncPeekSummary();
}

function select(d,i,alt=-1,opts={}) {
  if(!days[d]?.stations[i])return;
  const changed=st.day!==d;
  const opt=alt>=0?days[d].stations[i].opts[alt]:null;
  if(opt?.plan!=null){choosePlan(d,opt.plan,opt.step,-1,{from:opts.from});return}
  st.day=d;st.idx=i;st.alt=alt;st.point=opts.point||defaultPoint(d,i,alt);
  st.popup=!opts.overview && !opts.stayInTab;
  if(changed){dayTabs();renderPace();}

  if(st.popup){
    if(isMobileLayout()&&st.detent!=='half')applyDetent('half',false);
    if(!isMobileLayout()&&appEl?.classList.contains('sheet-collapsed'))setDesktopCollapsed(false);
    if(sheetScroll)sheetScroll.scrollTop=0;
  }

  renderTimeline();buildPins();renderCurrent();
  resizeMap(false);
  const animate=!opts.instant;
  if(opts.overview) fitMap(animate);
  else flyToPoint(st.point,animate);

  if(st.popup)popupReturn=opts.from==='pin'||opts.from==='group'?'pin':'timeline';
  if(opts.from==='pin')pinCache.find(pin=>pin.active)?.b.focus({preventScroll:true});
  if(opts.from==='group')requestAnimationFrame(()=>samePlaceActive()?.focus({preventScroll:true}));
}
const samePlaceActive=()=>$('samePlace').querySelector('[aria-pressed="true"]');

function closePopup(restore=false) {
  st.popup=false;popup.hidden=true;
  for(const pin of pinCache)pin.b.setAttribute('aria-expanded','false');
  for(const panel of document.querySelectorAll('.tab-panel')){
    panel.hidden=panel.dataset.panel!==st.tab;
  }
  syncPeekSummary();
  if(restore&&popupReturn==='pin')pinCache.find(pin=>pin.active)?.b.focus({preventScroll:true});
  schedule();
}
function wholeDay() {closePopup();fitMap(true)}
function refitForSheet() {
  if(st.popup)flyToPoint(st.point,true);
  else fitMap(true);
}

$('closePopup').onclick=()=>closePopup(true);
$('prevStop').onclick=()=>{if(st.idx>0)select(st.day,st.idx-1,-1,{from:'arrow'})};
$('nextStop').onclick=()=>{if(st.idx<days[st.day].stations.length-1)select(st.day,st.idx+1,-1,{from:'arrow'})};
$('mapCopyAddr').onclick=()=>copyText($('mapCopyAddr').dataset.copy||'','已复制地点地址');
$('placeDoneBtn').onclick=()=>toggleStopDone(st.day,selected().key);
$('placePhotoBtn').onclick=()=>openGallery(Number($('placePhotoBtn').dataset.photo||0));
$('placePoints').addEventListener('click',e=>{
  const b=e.target.closest('[data-point]');
  if(b)select(st.day,st.idx,st.alt,{point:b.dataset.point,from:'point'});
});
$('placeOptions').addEventListener('click',e=>{
  const altBtn=e.target.closest('[data-palt]');
  if(altBtn){select(st.day,st.idx,Number(altBtn.dataset.palt),{from:'alt'});return}
  if(e.target.closest('[data-pmain]'))select(st.day,st.idx,-1,{from:'alt'});
});
$('tourNext')?.addEventListener('click',()=>{
  const nextIdx=st.popup?(st.idx+1)%days[st.day].stations.length:0;
  select(st.day,nextIdx,-1,{from:'tour'});
});

$('timeline').addEventListener('click',ev=>{
  const copyBtn=ev.target.closest('[data-copy]');
  if(copyBtn){copyText(copyBtn.dataset.copy,copyBtn.dataset.copyLabel||'已复制地址');return}
  const checkBtn=ev.target.closest('[data-donekey]');
  if(checkBtn){toggleStopDone(st.day,checkBtn.dataset.donekey);return}
  const b=ev.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-photo')){openGallery(Number(b.dataset.photo));return}
  if(b.hasAttribute('data-mapstop')){
    const idx=Number(b.dataset.mapstop);
    select(st.day,idx,st.expanded===idx?st.alt:-1,{from:'mapjump'});
    return;
  }
  const opts={from:'timeline',stayInTab:true};
  if(b.hasAttribute('data-alt')){const k=Number(b.dataset.alt);st.expanded=st.idx;select(st.day,st.idx,k,opts);return}
  if(b.hasAttribute('data-main')){st.expanded=st.idx;select(st.day,st.idx,-1,opts);return}
  if(b.hasAttribute('data-point')){select(st.day,st.idx,st.alt,{...opts,point:b.dataset.point});return}
  if(b.hasAttribute('data-stop')){
    const idx=Number(b.dataset.stop);
    if(st.expanded===idx){
      st.expanded=-1;
      renderTimeline();
      fitMap(true);
      return;
    }
    st.expanded=idx;
    select(st.day,idx,-1,opts);
    return;
  }
});

// Offsets for Shanghai, Northern district, and ultra-close seaside pair (computed ONCE in world space)
function offsetsForDay(visits){
  const core=visits.filter(v=>!inShanghai(v.id)&&!northern.has(v.id)).map(v=>places[v.id].w);
  const xs=core.map(p=>p[0]),ys=core.map(p=>p[1]);
  const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
  const dx=xmax-xmin,dy=ymax-ymin;
  const hong=[xmax+42+dx*.12,ymax+48+Math.min(58,dy*.16)];
  const positions={hong};
  if(visits.some(v=>v.id==='shore')&&visits.some(v=>v.id===hotel.id)){
    // Keep seaside photo spot cleanly separated from adjacent hotel without screen-space jumping
    const h=places[hotel.id].w;
    positions.shore=[h[0]+68,h[1]+24];
  }
  if(visits.some(v=>v.id==='yonghong')&&visits.some(v=>v.id==='fuqiao')){
    // Separate adjacent Minjiang Rd & Yunxiao Rd stops cleanly in world space
    const y=places.yonghong.w;
    positions.yonghong=[y[0]+18,y[1]-26];
    positions.fuqiao=[y[0]-22,y[1]+30];
  }
  if(visits.some(v=>v.id==='sailing')&&visits.some(v=>v.id==='denganchuan')){
    // Keep Fushan Bay marina & seaside restaurant cleanly separated on overview zoom
    const s=places.sailing.w;
    positions.sailing=[s[0]-10,s[1]+16];
    positions.denganchuan=[s[0]+28,s[1]-26];
  }
  if(visits.some(v=>v.id==='north')){
    const anchor=[xmax+24,ymin-82], station=places.north.w;
    for(const id of northern){
      if(id==='de'){positions[id]=[anchor[0]+66,anchor[1]+42];continue}
      const local=places[id].w;
      const factor=id==='niu'?0.72:0.22;
      positions[id]=[anchor[0]+(local[0]-station[0])*factor,anchor[1]+(local[1]-station[1])*factor];
    }
  }
  return positions;
}
const stationOffsets=dayVisits.map(offsetsForDay);
function displayXY(id){return stationOffsets[st.day][id]||places[id].w}
function mapScreen(p){return [(p[0]-cam.x)*cam.s+width/2,(p[1]-cam.y)*cam.s+height/2]}
const px=id=>mapScreen(displayXY(id));
function toMap(x,y){return [(x-width/2)/cam.s+cam.x,(y-height/2)/cam.s+cam.y]}
function clampCam(c) {
  const lo=world(120.16,36.25),hi=world(120.52,35.96);
  c.x=clamp(c.x,lo[0],hi[0]);c.y=clamp(c.y,lo[1],hi[1]);
  c.s=clamp(c.s,.12,11);
  return c;
}
function limits() {clampCam(cam)}

function overviewTarget() {
  const v=dayVisits[st.day].concat(alternatives(st.day,st.idx,st.alt));
  const pts=v.map(item=>displayXY(item.id));
  for(const curve of routeGeometry()){
    for(const pt of curve.pts)pts.push([pt.x,pt.y]);
  }
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
  const vr=visibleRect();
  const padX=width<600?42:52,padY=width<600?28:42;
  const availW=Math.max(120,(vr.right-vr.left)-2*padX);
  const availH=Math.max(110,(vr.bottom-vr.top)-2*padY);
  const s=Math.min(availW/Math.max(100,xmax-xmin),availH/Math.max(85,ymax-ymin),3.2);
  const targetScreenX=(vr.left+vr.right)/2;
  const targetScreenY=(vr.top+vr.bottom)/2;
  const cx=(xmin+xmax)/2-(targetScreenX-width/2)/s;
  const cy=(ymin+ymax)/2-(targetScreenY-height/2)/s;
  return clampCam({x:cx,y:cy,s});
}

function focusTarget(id) {
  const ov=overviewTarget();
  const p=displayXY(id);
  const vr=visibleRect();
  let targetS=width<600?1.75:2.35;
  if(inShanghai(id))targetS=Math.min(ov.s*1.15,1.25);
  else if(northern.has(id))targetS=Math.max(ov.s*1.35,width<600?1.35:1.75);
  else targetS=clamp(Math.max(ov.s*1.55,targetS),1.45,2.95);
  const targetScreenX=(vr.left+vr.right)/2;
  const targetScreenY=(vr.top+vr.bottom)/2;
  return clampCam({x:p[0]-(targetScreenX-width/2)/targetS,y:p[1]-(targetScreenY-height/2)/targetS,s:targetS});
}

function animateTo(target,animate=true,duration=440) {
  if(!animate||reducedMotion()||width<=1||height<=1){
    cancelFlight();
    cam.x=target.x;cam.y=target.y;cam.s=target.s;limits();
    schedule();
    return;
  }
  flight={x0:cam.x,y0:cam.y,s0:cam.s,x1:target.x,y1:target.y,s1:target.s,start:performance.now(),duration};
  schedule();
}

function fitMap(animate=false) {
  manual=false;
  animateTo(overviewTarget(),animate,420);
}

function flyToPoint(id,animate=true) {
  manual=false;
  animateTo(focusTarget(id),animate,450);
}

function zoom(factor,x=width/2,y=height/2) {
  cancelFlight();
  manual=true;const pre=toMap(x,y);
  cam.s*=factor;limits();
  cam.x=pre[0]-(x-width/2)/cam.s;cam.y=pre[1]-(y-height/2)/cam.s;limits();schedule();
}

function schedule(){if(!frame)frame=requestAnimationFrame(step)}
function step(now) {
  frame=0;
  if(flight){
    const t=clamp((now-flight.start)/flight.duration,0,1);
    const e=1-(1-t)**3;
    cam.x=flight.x0+(flight.x1-flight.x0)*e;
    cam.y=flight.y0+(flight.y1-flight.y0)*e;
    cam.s=flight.s0*Math.pow(flight.s1/flight.s0,e);
    limits();
    if(t>=1)flight=null;
  }
  draw();
  if(flight&&!document.hidden&&!mapFailed)schedule();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});

function mapTiles(rows) {
  return rows.map(([z,x,y,data])=>{const size=256*2**(13-z);return {z,x:x*size-cityOrigin[0],y:y*size-cityOrigin[1],size,data,paths:{}}}).sort((a,b)=>a.z-b.z);
}
let tiles=mapTiles(baseTiles);
function paintTile(c,t,unit,pal) {
  const layers=[['park',pal.park,0],['sand',pal.sand,0],['water',pal.water,0],['river',pal.water,1.8],['path',pal.path,.78],['street',pal.street,1.55],['road',pal.roadCase,3.2],['road',pal.roadFill,1.85]];
  c.fillStyle=pal.land;c.fillRect(0,0,512,512);
  for(const [key,col,weight] of layers){
    if(!t.data[key])continue;
    const path=t.paths[key]||(t.paths[key]=new Path2D(t.data[key]));
    if(!weight){c.fillStyle=col;c.fill(path);continue}
    c.lineWidth=weight*unit*(t.z===11 ? .77 : 1);c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.stroke(path);
  }
}
function drawBase(pal) {
  ctx.fillStyle=pal.land;ctx.fillRect(0,0,width,height);
  for(const t of tiles) {
    const a=mapScreen([t.x,t.y]),size=t.size*cam.s;
    if(a[0]>=width||a[1]>=height||a[0]+size<=0||a[1]+size<=0)continue;
    ctx.save();ctx.beginPath();ctx.rect(a[0]-.15,a[1]-.15,size+.3,size+.3);ctx.clip();
    ctx.translate(...a);ctx.scale(size/512,size/512);paintTile(ctx,t,512/size,pal);ctx.restore();
  }
}
// Fixed world-space route layout: curves and direction arrows are solved ONCE per
// (day, plan, alt) in geographic world coordinates so they never jump, flip, or
// recompute when panning, zooming, resizing, or dragging the sheet.
const routeInk={city:'#0f4c81',rail:'#475569',option:'#b45309'};
let savedGeometry={key:'',edges:[]};
const coordKey=id=>places[id].xy.join(',');

function legList() {
  const legs=[];
  function add(from,to,kind,stopIdx) {
    if(coordKey(from)===coordKey(to))return;
    if(kind==='option'&&legs.some(l=>coordKey(l.from)===coordKey(from)&&coordKey(l.to)===coordKey(to)))return;
    const a=displayXY(from),b=displayXY(to);
    const distance=Math.hypot(b[0]-a[0],b[1]-a[1]);
    legs.push({
      a:{x:a[0],y:a[1]},b:{x:b[0],y:b[1]},
      from,to,kind,stopIdx,distance,
      offscale:inShanghai(from)||inShanghai(to)||northern.has(from)!==northern.has(to)
    });
  }
  const main=dayVisits[st.day];
  for(let i=1;i<main.length;i++) {
    const from=main[i-1].id,to=main[i].id;
    add(from,to,inShanghai(from)!==inShanghai(to)?'rail':'city',main[i].i);
  }
  if(st.alt>=0&&coordKey(st.point)!==coordKey(selected().p)){
    const first=main.findIndex(v=>v.i===st.idx&&v.part==='main');
    const following=main.slice(first+1).find(v=>v.i!==st.idx);
    if(first>0)add(main[first-1].id,st.point,'option',st.idx);
    if(following)add(st.point,following.id,'option',following.i);
  }
  return legs;
}

function onCurve(curve,t) {
  const u=1-t,aa=u*u*u,cc=3*u*u*t,dd=3*u*t*t,bb=t*t*t;
  return {
    x:aa*curve.a.x+cc*curve.c.x+dd*curve.d.x+bb*curve.b.x,
    y:aa*curve.a.y+cc*curve.c.y+dd*curve.d.y+bb*curve.b.y
  };
}
function tangent(curve,t) {
  const u=1-t;
  return {
    x:3*(u*u*(curve.c.x-curve.a.x)+2*u*t*(curve.d.x-curve.c.x)+t*t*(curve.b.x-curve.d.x)),
    y:3*(u*u*(curve.c.y-curve.a.y)+2*u*t*(curve.d.y-curve.c.y)+t*t*(curve.b.y-curve.d.y))
  };
}
function segmentDistance(p,a,b) {
  const dx=b.x-a.x,dy=b.y-a.y;
  const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);
}
function segmentsCross(a,b,c,d) {
  const ux=b.x-a.x,uy=b.y-a.y,vx=d.x-c.x,vy=d.y-c.y;
  const cross=ux*vy-uy*vx;
  if(Math.abs(cross)<1e-6)return false;
  const x=c.x-a.x,y=c.y-a.y;
  const ta=(x*vy-y*vx)/cross,tb=(x*uy-y*ux)/cross;
  return ta>0.005&&ta<0.995&&tb>0.005&&tb<0.995;
}

function worldCandidate(leg,bendFrac,shape,allPins,refScale) {
  const {a,b,distance}=leg;
  const dx=b.x-a.x,dy=b.y-a.y;
  const nx=-dy/(distance||1),ny=dx/(distance||1);
  const bend=bendFrac*distance;
  const ctrl=(along,offset)=>({x:a.x+dx*along+nx*offset,y:a.y+dy*along+ny*offset});
  const curve={
    a,b,
    c:ctrl(1/3,bend*(4/3)*(1-shape)),
    d:ctrl(2/3,bend*(4/3)*(1+shape)),
    bend,bendFrac,shape,kind:leg.kind,
    from:leg.from,to:leg.to,stopIdx:leg.stopIdx,offscale:leg.offscale
  };
  const steps=28;
  const pts=[];
  let worldLen=0,prev=null;
  for(let i=0;i<=steps;i++){
    const t=i/steps,p=onCurve(curve,t);
    if(prev)worldLen+=Math.hypot(p.x-prev.x,p.y-prev.y);
    pts.push({x:p.x,y:p.y,t,len:worldLen});
    prev=p;
  }
  curve.pts=pts;
  curve.worldLen=worldLen;
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
  curve.bounds={x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};

  // Gentle, proportional curvature preference (avoid unnecessarily wide loops)
  const targetFrac=leg.kind==='rail'?0.13:0;
  const excess=Math.abs(Math.abs(bendFrac)-targetFrac);
  let cost=excess*170+bendFrac*bendFrac*360+Math.abs(shape)*35;

  // Obstacle avoidance for non-endpoint pins (fair to closely-spaced neighbor endpoints)
  const fromK=coordKey(leg.from),toK=coordKey(leg.to);
  for(const pin of allPins){
    if(pin.key===fromK||pin.key===toK)continue;
    const endDist=Math.min(Math.hypot(pin.x-a.x,pin.y-a.y),Math.hypot(pin.x-b.x,pin.y-b.y))*refScale;
    const req=Math.min(15,endDist*0.85);
    if(req<2)continue;
    let minD=Infinity;
    for(let i=2;i<pts.length-1;i++){
      const d=segmentDistance(pin,pts[i-1],pts[i])*refScale;
      if(d<minD)minD=d;
    }
    if(minD<req)cost+=1800+(req-minD)*120;
    else if(minD<req+7)cost+=(req+7-minD)*18;
  }
  curve.cost=cost;
  curve.pairs=new WeakMap();
  return curve;
}

function worldSeparation(first,second,refScale) {
  if(first.pairs.has(second))return first.pairs.get(second);
  const pad=22/refScale;
  const fb=first.bounds,sb=second.bounds;
  let score=0;
  if(fb.x-pad<=sb.x+sb.w&&fb.x+fb.w+pad>=sb.x&&fb.y-pad<=sb.y+sb.h&&fb.y+fb.h+pad>=sb.y){
    const f=first.pts,s=second.pts;
    const fStartShared=Math.hypot(first.a.x-second.a.x,first.a.y-second.a.y)<1e-3||Math.hypot(first.a.x-second.b.x,first.a.y-second.b.y)<1e-3;
    const fEndShared=Math.hypot(first.b.x-second.a.x,first.b.y-second.a.y)<1e-3||Math.hypot(first.b.x-second.b.x,first.b.y-second.b.y)<1e-3;
    const sStartShared=Math.hypot(second.a.x-first.a.x,second.a.y-first.a.y)<1e-3||Math.hypot(second.a.x-first.b.x,second.a.y-first.b.y)<1e-3;
    const sEndShared=Math.hypot(second.b.x-first.a.x,second.b.y-first.a.y)<1e-3||Math.hypot(second.b.x-first.b.x,second.b.y-first.b.y)<1e-3;
    const fi0=fStartShared?3:1, fi1=fEndShared?f.length-3:f.length-1;
    const sj0=sStartShared?3:1, sj1=sEndShared?s.length-3:s.length-1;

    let crossed=0,closePenalty=0;
    const minSep=Math.min(13,Math.min(first.worldLen,second.worldLen)*refScale*0.42);
    for(let i=fi0;i<fi1;i++){
      const a=f[i-1],b=f[i];
      const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
      for(let j=sj0;j<sj1;j++){
        const c=s[j-1],d=s[j];
        if(segmentsCross(a,b,c,d))crossed++;
        if(minSep>2){
          const dist=segmentDistance(mid,c,d)*refScale;
          if(dist<minSep){
            const gap=minSep-dist;
            closePenalty+=gap*gap*3.4;
          }
        }
      }
    }
    score=crossed*3400+closePenalty;
  }
  first.pairs.set(second,score);
  second.pairs.set(first,score);
  return score;
}

function pickBestCurve(choices,others,refScale) {
  let best=choices[0],bestScore=Infinity;
  for(const c of choices){
    let s=c.cost;
    if(s>=bestScore)continue;
    for(const o of others){
      s+=worldSeparation(c,o,refScale);
      if(s>=bestScore)break;
    }
    if(s<bestScore){best=c;bestScore=s;}
  }
  return best;
}

function placeWorldArrows(curves,allPins,refScale) {
  const placed=[];
  for(const curve of curves){
    let bestT=0.55,bestScore=Infinity,bestPt=onCurve(curve,0.55);
    for(let n=8;n<=22;n++){
      const t=n/30;
      const pt=onCurve(curve,t);
      let score=Math.abs(t-0.55)*16;
      for(const pin of allPins){
        const d=Math.hypot(pt.x-pin.x,pt.y-pin.y)*refScale;
        if(d<16)score+=600+(16-d)*40;
      }
      for(const other of curves){
        if(other===curve)continue;
        for(let j=1;j<other.pts.length;j++){
          const d=segmentDistance(pt,other.pts[j-1],other.pts[j])*refScale;
          if(d<13)score+=450+(13-d)*30;
        }
      }
      for(const prev of placed){
        const d=Math.hypot(pt.x-prev.x,pt.y-prev.y)*refScale;
        if(d<20)score+=700+(20-d)*40;
      }
      if(score<bestScore){bestScore=score;bestT=t;bestPt=pt;}
    }
    curve.arrowT=bestT;
    // Fixed world-space anchor for the active-leg duration pill (outward side of arc)
    curve.pillT=clamp(bestT>0.54?bestT-0.15:bestT+0.15,0.3,0.7);
    curve.pillSide=curve.bendFrac>=0?1:-1;
    placed.push(bestPt);
  }
}

function routeGeometry() {
  const altKey=st.alt>=0?st.idx+':'+st.alt+':'+st.point:'';
  const key=[st.day,pickedPlans[st.day],altKey].join('|');
  if(savedGeometry.key===key)return savedGeometry.edges;

  const legs=legList();
  if(!legs.length){savedGeometry={key,edges:[]};return [];}

  // Unique world-space pin coordinates for this day/plan/alt
  const pinMap=new Map();
  for(const v of dayVisits[st.day].concat(alternatives(st.day,st.idx,st.alt))){
    const k=coordKey(v.id);
    if(!pinMap.has(k)){
      const xy=displayXY(v.id);
      pinMap.set(k,{key:k,x:xy[0],y:xy[1]});
    }
  }
  const allPins=[...pinMap.values()];
  const xs=allPins.map(p=>p.x),ys=allPins.map(p=>p.y);
  const span=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),140);
  const refScale=380/span;

  const options=legs.map(leg=>{
    if(leg.distance<8){
      return [worldCandidate(leg,0.42,0,allPins,refScale)];
    }
    const list=[];
    const fracs=leg.kind==='rail'
      ?[0.12,-0.12,0.19,-0.19,0.27,-0.27,0.36,-0.36,0.06,-0.06,0]
      :[0,0.08,-0.08,0.14,-0.14,0.2,-0.2,0.27,-0.27,0.35,-0.35,0.45,-0.45];
    for(const f of fracs){
      list.push(worldCandidate(leg,f,0,allPins,refScale));
      if(Math.abs(f)>=0.12&&Math.abs(f)<=0.45){
        list.push(worldCandidate(leg,f,0.35,allPins,refScale));
        list.push(worldCandidate(leg,f,-0.35,allPins,refScale));
      }
    }
    return list.sort((a,b)=>a.cost-b.cost);
  });

  const order=legs.map((_,i)=>i).sort((i,j)=>{
    const rank=l=>l.kind==='option'?2:l.kind==='rail'?1:0;
    return rank(legs[i])-rank(legs[j])||legs[j].distance-legs[i].distance;
  });
  const main=order.filter(i=>legs[i].kind!=='option');
  const chrono=main.slice().sort((i,j)=>i-j);

  let chosen=null,bestTotal=Infinity;
  for(const seed of [main,main.slice().reverse(),chrono,chrono.slice().reverse()]){
    const cur=new Array(legs.length);
    for(const i of seed)cur[i]=pickBestCurve(options[i],cur.filter(Boolean),refScale);
    for(let pass=0;pass<3;pass++){
      let changed=false;
      for(const i of seed.slice().reverse()){
        const picked=pickBestCurve(options[i],cur.filter((_,j)=>j!==i&&cur[j]),refScale);
        if(picked!==cur[i]){cur[i]=picked;changed=true;}
      }
      if(!changed)break;
    }
    const lines=cur.filter(Boolean);
    let total=lines.reduce((sum,c)=>sum+c.cost,0);
    for(let i=0;i<lines.length;i++)for(let j=0;j<i;j++)total+=worldSeparation(lines[i],lines[j],refScale);
    if(total<bestTotal){bestTotal=total;chosen=cur;}
  }
  for(const i of order){
    if(legs[i].kind==='option')chosen[i]=pickBestCurve(options[i],chosen.filter((_,j)=>j!==i&&chosen[j]),refScale);
  }
  placeWorldArrows(chosen,allPins,refScale);
  savedGeometry={key,edges:chosen};
  return chosen;
}

function legColor(curve,cityIdx,cityTotal,pal) {
  const inks=pal?pal.route:routeInk;
  if(curve.kind!=='city')return inks[curve.kind];
  const stops=pal?.routeSteps;
  if(!stops||cityTotal<=1)return inks.city;
  const frac=cityIdx/Math.max(1,cityTotal-1);
  return frac<0.38?stops[0]:frac<0.76?stops[1]:stops[2];
}

function activeLegLabel(curve) {
  const station=days[st.day]?.stations[curve.stopIdx];
  if(!station)return '';
  if(curve.kind==='rail'&&station.rail)return station.rail.num+' · '+(station.rail.duration||'高铁');
  if(curve.kind==='city'&&station.leg&&typeof legCompact==='function')return legCompact(station.leg);
  return '';
}

function paintDirections(curves,pal) {
  const halo=pal?pal.routeHalo:'#ffffffed';
  const arrowBoxes=[];
  const focused=st.popup||st.expanded>=0;
  const cityCurves=curves.filter(c=>c.kind==='city');
  const cityTotal=cityCurves.length;
  let cityIdx=0;
  const colored=curves.map(curve=>{
    const idx=curve.kind==='city'?cityIdx++:0;
    const isActive=focused&&curve.stopIdx===st.idx&&((st.alt>=0&&curve.kind==='option')||(st.alt<0&&curve.kind!=='option'));
    return {curve,color:legColor(curve,idx,cityTotal,pal),isActive};
  });
  const hasActive=colored.some(item=>item.isActive);
  ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash([]);

  // Draw inactive legs first, then active leg on top so active leg is always crystal clear
  const ordered=colored.slice().sort((a,b)=>Number(a.isActive)-Number(b.isActive));
  for(const {curve,color,isActive} of ordered) {
    const a=mapScreen([curve.a.x,curve.a.y]);
    const c=mapScreen([curve.c.x,curve.c.y]);
    const d=mapScreen([curve.d.x,curve.d.y]);
    const b=mapScreen([curve.b.x,curve.b.y]);
    const screenLen=curve.worldLen*cam.s;
    if(screenLen<8)continue;

    const path=new Path2D();
    path.moveTo(a[0],a[1]);
    if(Math.abs(curve.bendFrac)>1e-4)path.bezierCurveTo(c[0],c[1],d[0],d[1],b[0],b[1]);
    else path.lineTo(b[0],b[1]);

    ctx.save();
    if(hasActive&&!isActive)ctx.globalAlpha=0.38;

    ctx.strokeStyle=halo;
    ctx.lineWidth=isActive?8.2:6;
    ctx.stroke(path);

    ctx.strokeStyle=color;
    ctx.lineWidth=isActive?4.2:2.9;
    ctx.setLineDash(curve.kind==='rail'?[7,5]:curve.kind==='option'?[3,5]:[]);
    ctx.stroke(path);
    ctx.setLineDash([]);

    if(curve.offscale&&screenLen>64){
      const cutT=curve.arrowT>0.5?0.28:0.74;
      const wp=onCurve(curve,cutT),wt=tangent(curve,cutT);
      const sp=mapScreen([wp.x,wp.y]);
      const angle=Math.atan2(wt.y,wt.x);
      ctx.save();ctx.translate(sp[0],sp[1]);ctx.rotate(angle);
      ctx.beginPath();ctx.moveTo(-4.5,4);ctx.lineTo(-1,-4);ctx.moveTo(1,4);ctx.lineTo(4.5,-4);
      ctx.strokeStyle=halo;ctx.lineWidth=5.2;ctx.stroke();
      ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  for(const {curve,color,isActive} of ordered){
    const screenLen=curve.worldLen*cam.s;
    if(screenLen<18)continue;
    const wp=onCurve(curve,curve.arrowT),wt=tangent(curve,curve.arrowT);
    const sp=mapScreen([wp.x,wp.y]);
    if(sp[0]<-20||sp[1]<-20||sp[0]>width+20||sp[1]>height+20)continue;
    const angle=Math.atan2(wt.y,wt.x);
    const size=isActive?1.22:clamp(screenLen/44,0.72,1.08);
    ctx.save();
    if(hasActive&&!isActive)ctx.globalAlpha=0.45;
    ctx.translate(sp[0],sp[1]);ctx.rotate(angle);ctx.scale(size,size);
    ctx.beginPath();ctx.moveTo(7.4,0);ctx.lineTo(-4.8,-5);ctx.lineTo(-2.6,0);ctx.lineTo(-4.8,5);ctx.closePath();
    ctx.strokeStyle=halo;ctx.lineWidth=2.6;ctx.stroke();
    ctx.fillStyle=color;ctx.fill();
    ctx.restore();
    arrowBoxes.push({x:sp[0]-9,y:sp[1]-9,w:18,h:18});

    // Fixed world-anchored floating duration pill on the active leg (never flips/jumps)
    if(isActive&&screenLen>54){
      const label=activeLegLabel(curve);
      if(label){
        const ptT=curve.pillT??0.5;
        const lwp=onCurve(curve,ptT),lwt=tangent(curve,ptT);
        const tl=Math.hypot(lwt.x,lwt.y)||1;
        const onx=(-lwt.y/tl)*(curve.pillSide||1), ony=(lwt.x/tl)*(curve.pillSide||1);
        const lsp=mapScreen([lwp.x,lwp.y]);
        ctx.save();
        ctx.font='600 11px -apple-system, "PingFang SC", system-ui, sans-serif';
        const tw=ctx.measureText(label).width, pw=tw+16, ph=22;
        const cx=lsp[0]+onx*24, cy=lsp[1]+ony*22;
        const rx=cx-pw/2, ry=cy-ph/2;
        ctx.beginPath();
        if(typeof ctx.roundRect==='function')ctx.roundRect(rx,ry,pw,ph,11);
        else ctx.rect(rx,ry,pw,ph);
        ctx.fillStyle=pal.pillBg||pal.boxBg;
        ctx.fill();
        ctx.strokeStyle=color;
        ctx.lineWidth=1.2;
        ctx.stroke();
        ctx.fillStyle=pal.pillInk||pal.boxTitle;
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(label,rx+pw/2,ry+ph/2+0.5);
        ctx.restore();
        arrowBoxes.push({x:rx-2,y:ry-2,w:pw+4,h:ph+4});
      }
    }
  }
  return arrowBoxes;
}

window.__routeSnapshot=()=>savedGeometry.edges.map(e=>({
  from:e.from,to:e.to,
  a:[+e.a.x.toFixed(2),+e.a.y.toFixed(2)],
  c:[+e.c.x.toFixed(2),+e.c.y.toFixed(2)],
  d:[+e.d.x.toFixed(2),+e.d.y.toFixed(2)],
  b:[+e.b.x.toFixed(2),+e.b.y.toFixed(2)],
  arrowT:+e.arrowT.toFixed(4),
  pillT:+(e.pillT??0.5).toFixed(4),
  pillSide:e.pillSide||1
}));

function buildPins() {
  const grouped=new Map();
  const visits=dayVisits[st.day].concat(alternatives(st.day,st.idx,st.alt));
  for(const v of visits) {
    const p=places[v.id],key=p.xy.join(',');
    if(!grouped.has(key))grouped.set(key,{id:v.id,entries:[]});
    grouped.get(key).entries.push(v);
  }
  const holder=$('pins');holder.replaceChildren();
  pinCache=[...grouped.values()].map(group=>{
    const {entries}=group,match=entries.find(v=>v.i===st.idx&&v.id===st.point&&v.alt===st.alt);
    const ids=[...new Set(entries.filter(v=>v.alt<0&&v.part==='main').map(v=>v.i+1))];
    const item=match||entries.find(v=>v.part==='main')||entries[0];
    const allDone=entries.some(v=>v.part==='main')&&entries.filter(v=>v.part==='main').every(v=>isStopDone(st.day,days[st.day].stations[v.i].key));
    const name=places[item.id].n,b=document.createElement('button');
    let text=ids.length?ids.join('/') : (entries.every(v=>v.part==='start')?'起':String(item.i+1));
    if(group.id===days[st.day].start&&entries.some(v=>v.part==='main'))text='起/返';
    if(match&&match.alt>=0)text='备'+optionLetter(match.alt);
    b.type='button';b.textContent=text;
    b.className='pin'+(inShanghai(group.id)?' offscale':'')+(match?' sel':'')+(allDone?' done':'')+(text.length>1?' multi':'')+(match&&match.alt>=0?' alt':'');
    b.dataset.place=group.id;b.dataset.visits=entries.map(v=>v.id).join(' ');
    b.setAttribute('aria-label','查看地点 '+name+'，行程 '+text);
    b.setAttribute('aria-pressed',String(!!match));b.setAttribute('aria-expanded',String(!!match&&st.popup));b.setAttribute('aria-controls','mapPopup');
    b.title=[...new Set(entries.map(v=>places[v.id].n))].join(' / ');
    b.onclick=()=>select(st.day,item.i,item.alt,{point:item.id,from:'pin'});
    holder.append(b);
    return {...group,b,active:!!match,name};
  });
}
function controlBoxes(){
  const boxes=[$('hudTop'),$('hudRight'),document.querySelector('.hud-bottom-meta')]
    .filter(e=>e&&e.offsetWidth>0&&e.offsetHeight>0)
    .map(e=>({x:e.offsetLeft-4,y:e.offsetTop-4,w:e.offsetWidth+8,h:e.offsetHeight+8}));
  if(width>=900&&!appEl?.classList.contains('sheet-collapsed')&&sheetEl?.offsetWidth){
    boxes.push({x:0,y:0,w:sheetEl.offsetLeft+sheetEl.offsetWidth+12,h:height});
  }else if(width<900){
    const vr=visibleRect();
    boxes.push({x:0,y:vr.bottom,w:width,h:Math.max(0,height-vr.bottom)});
  }
  return boxes;
}
const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function placedPins() {
  const out=[];
  for(const pin of pinCache) {
    const [sx,sy]=px(pin.id);
    const visible=sx>-48&&sx<width+48&&sy>-48&&sy<height+48;
    pin.b.hidden=!visible;if(!visible)continue;
    const hw=pin.b.offsetWidth/2||13,hh=pin.b.offsetHeight/2||13;
    // Always lock every pin to its exact projected world coordinate (zero jumping/dodging on pan/zoom/detent)
    pin.b.style.left=sx.toFixed(2)+'px';
    pin.b.style.top=sy.toFixed(2)+'px';
    pin.b.classList.toggle('hovered',pin.entries.some(v=>v.i===hover));
    out.push({x:sx,y:sy,sx,sy,pin,box:{x:sx-hw,y:sy-hh,w:2*hw,h:2*hh}});
  }
  return out;
}
window.__pinDrift=()=>{
  let maxDrift=0;
  for(const pin of pinCache){
    if(pin.b.hidden)continue;
    const [sx,sy]=px(pin.id);
    const lx=parseFloat(pin.b.style.left||'0'),ly=parseFloat(pin.b.style.top||'0');
    maxDrift=Math.max(maxDrift,Math.hypot(lx-sx,ly-sy));
  }
  return +maxDrift.toFixed(3);
};
const geography=[
 ['青 岛 湾',120.317,36.047,'sea'],['汇 泉 湾',120.337,36.043,'sea'],['浮 山 湾',120.385,36.043,'sea'],['胶 州 湾',120.28,36.115,'sea'],
 ['市 南 区',120.322,36.078,'area'],['市 北 区',120.348,36.098,'area'],['团 岛',120.287,36.058,'area'],['八 大 关',120.352,36.06,'area'],
 ['小青岛',120.3203,36.0534,'minor'],['中山公园',120.3448,36.0695,'minor'],['李沧',120.41,36.159,'area']
];
function labels(positions,blocked,pal) {
  const claimed=blocked.concat(positions.map(p=>p.box));
  function write(name,x,y,font,colour,halocolour) {
    ctx.font=font;ctx.textAlign='left';ctx.textBaseline='middle';
    const w=ctx.measureText(name).width;
    const rect={x:x-3,y:y-8,w:w+6,h:16};
    if(rect.x<4||rect.y<4||rect.x+rect.w>width-4||rect.y+rect.h>height-4||claimed.some(r=>intersects(rect,r)))return false;
    ctx.strokeStyle=halocolour;ctx.lineWidth=3.4;ctx.lineJoin='round';ctx.strokeText(name,x,y);
    ctx.fillStyle=colour;ctx.fillText(name,x,y);claimed.push(rect);return true;
  }
  const priority=({pin})=>inShanghai(pin.id)||pin.id==='north'?0:pin.active?1:['qd','pier','market','qinyu','bad',hotel.id].includes(pin.id)?2:3;
  // Deterministic preferred label side per place so labels stay calm on pan/zoom
  const prefSide={market:'left',orange:'bottom',dumpling:'top',pier:'right',small:'right',qinyu:'bottom',meda:'left',shore:'right',church:'top',hill:'top',longjiang:'left',uni:'right',yonghong:'top',fuqiao:'bottom',haibo:'top',bad:'left',bath:'bottom',taiping:'bottom',mixc:'top',may4:'left',sailing:'bottom',denganchuan:'right',yipin:'left',lv:'right',niu:'right',de:'right'};
  for(const p of positions.slice().sort((a,b)=>priority(a)-priority(b))){
    if(inShanghai(p.pin.id)||p.pin.id==='north') {
      const title=p.pin.name,caption=inShanghai(p.pin.id)?'沪青段缩距':'北站片区缩距';
      ctx.font='600 11px -apple-system, "PingFang SC", system-ui, sans-serif';
      const sw=Math.max(ctx.measureText(title).width,64)+14,sh=34;
      const preferLeft=p.pin.id==='north'||(p.box.x+p.box.w+6+sw>width-66);
      const rx=preferLeft?p.box.x-sw-6:p.box.x+p.box.w+6;
      const rect={x:rx,y:p.y-sh/2,w:sw,h:sh};
      ctx.save();ctx.beginPath();
      if(typeof ctx.roundRect==='function')ctx.roundRect(rect.x,rect.y,sw,sh,8);
      else ctx.rect(rect.x,rect.y,sw,sh);
      ctx.fillStyle=pal.boxBg;ctx.fill();ctx.strokeStyle=pal.boxBorder;ctx.lineWidth=1;ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle=pal.boxTitle;ctx.fillText(title,rect.x+sw/2,rect.y+11);
      ctx.font='10px -apple-system, "PingFang SC", system-ui, sans-serif';ctx.fillStyle=pal.boxSub;ctx.fillText(caption,rect.x+sw/2,rect.y+24);
      ctx.restore();claimed.push(rect);continue;
    }
    const name=p.pin.id==='market'&&!p.pin.active?'团岛市场':p.pin.name;
    const font=(p.pin.active?'600':'500')+' 11.5px -apple-system, "PingFang SC", system-ui, sans-serif';
    ctx.font=font;const w=ctx.measureText(name).width;
    const {x,y}=p;
    const spots={
      right:[p.box.x+p.box.w+6,y],
      left:[p.box.x-w-6,y],
      top:[x-w/2,p.box.y-10],
      bottom:[x-w/2,p.box.y+p.box.h+10]
    };
    const first=prefSide[p.pin.id]||'right';
    const order=[first,'right','left','top','bottom'].filter((s,idx,arr)=>arr.indexOf(s)===idx);
    for(const side of order)if(write(name,spots[side][0],spots[side][1],font,p.pin.active?pal.labelActive:pal.label,pal.labelHalo))break;
  }
  for(const [name,lon,lat,t] of geography) {
    const [x,y]=mapScreen(world(lon,lat));
    const font=t==='sea'?'500 13px -apple-system, "PingFang SC", system-ui, sans-serif':'11px -apple-system, "PingFang SC", system-ui, sans-serif';
    ctx.font=font;const w=ctx.measureText(name).width;
    write(name,x-w/2,y,font,t==='sea'?pal.sea:pal.area,t==='sea'?pal.seaHalo:pal.areaHalo);
  }
  ctx.textBaseline='alphabetic';
}
function updateScale() {
  const scale=document.querySelector('.hud-bottom-meta .scale');
  if(!scale)return;
  scale.hidden=st.day!==1;
  if(scale.hidden)return;
  const lat=Math.atan(Math.sinh(Math.PI*(1-2*(cam.y+cityOrigin[1])/metroWorld)));
  const metres=40075017*Math.cos(lat)/(metroWorld*cam.s),target=metres*48;
  const mag=10**Math.floor(Math.log10(target)),step=(target/mag>=5?5:target/mag>=2?2:1)*mag;
  $('scaleText').textContent=step>=1000?step/1000+' km':step+' m';$('scaleBar').style.width=step/metres+'px';
}
let mapFailed=false;
function draw() {
  if(!ctx||mapFailed)return;
  try {paintMap()} catch(error) {
    if(!$('firstMaps'))throw error;
    mapFailed=true;
    const day=$('qrday'+st.day);
    if(day)day.checked=true;
    const picked=document.querySelector('.qrd'+st.day+' .qr-point[data-index="'+st.idx+'"][data-place="'+st.point+'"]');
    if(st.popup&&picked)picked.checked=true;
    $('map').classList.remove('route-ready');
  }
}
function paintMap() {
  const pal=mapPalette();
  const ratio=canvas.width/width;ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,width,height);drawBase(pal);updateScale();
  const positions=placedPins();
  const directions=routeGeometry();
  const arrowBoxes=paintDirections(directions,pal);
  labels(positions,arrowBoxes,pal);
  if(typeof glisse!=='undefined')glisse.notifyBackdrop();
}
function resizeMap(refit=true) {
  const r=atlas.getBoundingClientRect();if(!r.width||!r.height)return;
  const changed=Math.abs(width-r.width)>1||Math.abs(height-r.height)>1,ratio=Math.min(2,devicePixelRatio||1);
  width=r.width;height=r.height;
  if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  }
  if(changed&&refit&&!manual){
    if(st.popup)flyToPoint(st.point,false);
    else fitMap(false);
  }else schedule();
}
if(typeof ResizeObserver==='function')new ResizeObserver(()=>resizeMap(true)).observe(atlas);
else window.addEventListener('resize',()=>resizeMap(true));

const fingers=new Map();
function mid() {
  const [a,b]=fingers.values();
  return b?{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,dist:Math.hypot(a[0]-b[0],a[1]-b[1])}:{x:a[0],y:a[1],dist:0};
}
function cursor(e){const r=atlas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
atlas.onpointerdown=e=>{
  if(e.target.closest('button,a')||e.button!==0||fingers.size>=2)return;
  cancelFlight();
  fingers.set(e.pointerId,cursor(e));atlas.setPointerCapture(e.pointerId);atlas.classList.add('dragging');
};
atlas.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return;
  manual=true;const before=mid(),p=toMap(before.x,before.y);fingers.set(e.pointerId,cursor(e));const after=mid();
  if(before.dist>3&&after.dist>3)cam.s*=after.dist/before.dist;
  limits();cam.x=p[0]-(after.x-width/2)/cam.s;cam.y=p[1]-(after.y-height/2)/cam.s;limits();schedule();
};
function lift(e){fingers.delete(e.pointerId);if(!fingers.size)atlas.classList.remove('dragging')}
atlas.onpointerup=lift;atlas.onpointercancel=lift;atlas.onlostpointercapture=lift;
atlas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-90,90)*.008),...cursor(e))},{passive:false});
atlas.addEventListener('keydown',e=>{
  if(e.target!==atlas)return;
  if(['+','=','-','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home'].includes(e.key))e.preventDefault();
  if(e.key==='+'||e.key==='=')zoom(1.4);if(e.key==='-')zoom(1/1.4);if(e.key==='Home')wholeDay();
  if(e.key.startsWith('Arrow')){
    cancelFlight();
    const d=54/cam.s;manual=true;
    if(e.key==='ArrowLeft')cam.x-=d;if(e.key==='ArrowRight')cam.x+=d;if(e.key==='ArrowUp')cam.y-=d;if(e.key==='ArrowDown')cam.y+=d;
    limits();schedule();
  }
});
$('zoomIn').onclick=()=>zoom(1.45);$('zoomOut').onclick=()=>zoom(1/1.45);$('fitMap').onclick=wholeDay;
$('timeline').addEventListener('pointerover',e=>{const c=e.target.closest('[data-card]');hover=c?Number(c.dataset.card):-1;schedule()});
$('timeline').addEventListener('pointerleave',()=>{hover=-1;schedule()});


/* Gallery & Reference Photo Strip */
function renderPhotoStrip() {
  const strip=$('photoStrip');
  if(!strip)return;
  strip.innerHTML=photos.map((p,i)=>
    '<button type="button" class="photo-tile" data-openphoto="'+i+'" aria-label="放大查看 '+esc(p.t)+'">'
    +'<img src="'+esc(p.preview||p.src)+'" alt="'+esc(p.t)+'" loading="lazy">'
    +'<span>'+esc(p.a)+'</span></button>'
  ).join('');
  strip.onclick=e=>{
    const b=e.target.closest('[data-openphoto]');
    if(b)openGallery(Number(b.dataset.openphoto));
  };
}

function showPhoto(index) {
  st.photo=(index+photos.length)%photos.length;
  const p=photos[st.photo],count=String(st.photo+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
  if($('gallery').open||!p.preview){$('largeImg').src=p.src;$('largeImg').alt=p.t}
  $('picCount').textContent=count+' · '+p.a;
  $('picTitle').textContent=p.t;
  $('picCredit').innerHTML=ext(p.by,p.url)+' · '+ext(p.license,p.lu);
  [...$('thumbs').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===st.photo)));
}
function openGallery(index=st.photo) {
  if(!$('gallery').open){
    if(typeof $('gallery').showModal==='function')$('gallery').showModal();
    else $('gallery').setAttribute('open','');
  }
  for(const img of $('thumbs').querySelectorAll('img[data-src]')){
    img.src=img.dataset.src;img.removeAttribute('data-src');
  }
  showPhoto(index);
}
function closeGallery(){if(typeof $('gallery').close==='function')$('gallery').close();else $('gallery').removeAttribute('open')}
$('thumbs').replaceChildren(...photos.map((p,i)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','查看'+p.t);
  const img=new Image();if(p.thumb)img.dataset.src=p.thumb;else img.src=p.src;img.alt='';b.append(img);b.onclick=()=>showPhoto(i);return b;
}));
$('largePrev').onclick=()=>showPhoto(st.photo-1);
$('largeNext').onclick=()=>showPhoto(st.photo+1);
$('openGalleryBtn').onclick=()=>openGallery();
$('closeGallery').onclick=closeGallery;
$('photoMap').onclick=()=>{
  const p=photos[st.photo];closeGallery();
  choosePlan(p.day,p.plan??pickedPlans[p.day],p.step,p.alt,{from:'photo'});
};
$('gallery').addEventListener('click',e=>{
  if(e.target!==$('gallery'))return;
  const r=$('gallery').getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeGallery();
});
$('gallery').addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showPhoto(st.photo+(e.key==='ArrowRight'?1:-1))}
});

/* Meals & Seafood */
const money=n=>'¥'+Math.round(n).toLocaleString('zh-CN');
function mealRows() {
  return days.flatMap((day,d)=>day.stations.flatMap((e,i)=>e.meal?[{...e.meal,d,i}]:[]));
}
function renderMeals() {
  const meals=mealRows();
  $('mealList').innerHTML=meals.map((m,i)=>
    '<div class="meal-item"><button type="button" class="meal" data-meal="'+i+'" aria-expanded="'+(st.meal===i)+'"><time>'+esc(m.when)+'</time><span class="meal-name"><strong>'+esc(m.name)+'</strong>'+(m.sub?'<small>'+esc(m.sub)+'</small>':'')+'</span><b>'+(m.amount?'¥'+m.amount:'房含')+'</b>'+icon('chevron')+'</button>'+
    (st.meal===i?'<div class="meal-detail"><p>'+esc(m.desc)+'</p><div class="meal-detail-links"><button type="button" data-mealmap="'+i+'">在地图查看</button>'+ext(m.url.includes('xiaohongshu.com')?'小红书原帖评论 ↗':'门店信息 ↗',m.url)+'</div></div>':'')+'</div>').join('');
  const total=meals.reduce((sum,m)=>sum+m.amount,0);
  $('foodSum').textContent=money(total);
}
$('mealList').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-meal')){const i=Number(b.dataset.meal);st.meal=st.meal===i?-1:i;renderMeals();$('mealList').querySelector('[data-meal="'+i+'"]').focus({preventScroll:true})}
  if(b.hasAttribute('data-mealmap')){const m=mealRows()[Number(b.dataset.mealmap)];select(m.d,m.i,-1,{from:'meal'})}
};

const savedSea=recall('sea',[]), checks=new Set(Array.isArray(savedSea)?savedSea.filter(x=>Number.isInteger(x)&&x>=0&&x<trip.seafood.length):[]);
function updateChecks() {
  $('checkCount').textContent='已勾选 '+checks.size+' / '+trip.seafood.length+' 项';
  remember('sea',[...checks]);
}
$('seaChecks').innerHTML=trip.seafood.map(([name,qty,prep],i)=>'<label class="check-row"><input type="checkbox" data-sea="'+i+'"'+(checks.has(i)?' checked':'')+'><span><strong>'+esc(name)+'</strong><small>'+esc(prep)+'</small></span><em>'+esc(qty)+'</em></label>').join('');
$('seaChecks').onchange=e=>{const i=Number(e.target.dataset.sea);if(e.target.checked)checks.add(i);else checks.delete(i);updateChecks()};
$('seaMap').onclick=()=>choosePlan(1,pickedPlans[1],'market',-1,{from:'meal'});
$('foodSources').onclick=()=>{switchTab('refs');$('research').open=true;$('research').scrollIntoView({block:'start'})};

/* Travel: Information-first Boarding-pass Tickets & Hotel Pass */
function renderTrains() {
  $('trainRows').innerHTML=[0,2].map(d=>{
    const t=plans[d][0].stations.find(e=>e.rail).rail;
    const dir=d===0?'去程':'返程';
    const seatChips=(t.seats||[]).map(([num,tag])=>'<span class="seat-chip">'+esc(num)+(tag?'<em>'+esc(tag)+'</em>':'')+'</span>').join('');
    return '<article class="ticket-card">'
      +'<div class="ticket-top"><div class="ticket-id"><span class="ticket-dir">'+dir+'</span><span class="ticket-num">'+esc(t.num)+'</span><span class="ticket-date">'+esc(t.date||'')+'</span></div>'
      +(t.gate?'<span class="ticket-gate">检票口 '+esc(t.gate)+'</span>':'')+'</div>'
      +'<div class="ticket-route"><div class="ticket-end"><time>'+esc(t.dep)+'</time><span>'+esc(places[t.origin].n)+'</span></div>'
      +'<div class="ticket-span"><span>'+esc(t.duration||'')+'</span><div class="ticket-line" aria-hidden="true"></div></div>'
      +'<div class="ticket-end is-arr"><time>'+esc(t.arr)+'</time><span>'+esc(places[t.dest].n)+'</span></div></div>'
      +'<div class="ticket-seats"><span class="seat-car"><small>'+esc(t.seatClass||'二等座')+'</small>'+esc(t.car||'')+'</span><div class="seat-list" aria-label="四人座位号">'+seatChips+'</div></div>'
      +'</article>';
  }).join('');
}

function renderHotel(){
  const hp=places[hotel.id];
  $('hotelInfo').innerHTML=
    '<div class="hotel-head"><div class="hotel-title-wrap"><h3 class="hotel-name">'+esc(hotel.name)+'</h3>'+(hotel.status?'<span class="hotel-status">'+esc(hotel.status)+'</span>':'')+'</div>'
    +(hotel.room?'<p class="hotel-room-sub">'+esc(hotel.room)+'</p>':'')+'</div>'
    +'<dl class="hotel-facts">'
    +'<div class="hotel-fact"><dt>地址</dt><dd><a class="fact-link" href="'+esc(hp.nav)+'" target="_blank" rel="noopener">市南区'+esc(hotel.address)+' ↗</a></dd></div>'
    +'<div class="hotel-fact"><dt>入离店</dt><dd>'+esc(hotel.checkin||'12.11 14:00 入住')+' – '+esc(hotel.checkout||'12.13 14:00 退房')+'</dd></div>'
    +'<div class="hotel-fact"><dt>前台/早餐</dt><dd><a class="fact-link" href="tel:'+esc(hotel.phone)+'">'+esc(hotel.phone)+'</a> · 另购 ¥'+esc(hotel.breakfast)+'/人</dd></div>'
    +(hotel.cancel?'<div class="hotel-fact"><dt>取消政策</dt><dd>'+esc(hotel.cancel)+'</dd></div>':'')
    +'</dl>';
}

/* References */
$('sourceCards').innerHTML=trip.sources.map(([title,body,links])=>'<article class="source-card"><h4>'+esc(title)+'</h4><p>'+esc(body)+'</p><div class="source-links">'+externalLinks(links)+'</div></article>').join('');
$('practical').innerHTML='<div class="practical-links">'+externalLinks([['景点锐评原帖 ↗',trip.urls['景点锐评']],['观鸥时段 ↗',trip.urls['观鸥']],['栈桥通行 ↗',trip.urls['修缮']],['日落时间 ↗',trip.urls['日落核对']],['台东夜市 ↗',trip.urls['台东夜市']],['青岛天气 ↗',trip.urls['天气']],['虹桥夜间接驳 ↗',trip.urls['虹桥夜间交通']]])+'</div>';
$('credits').innerHTML='<div class="credits"><p>路网与里程：'+ext('OpenStreetMap / OSRM',trip.urls['路网'])+'</p>'+photos.map(p=>'<p>'+ext(p.t,p.url)+' · '+esc(p.by)+' · '+ext(p.license,p.lu)+'</p>').join('')+'</div>';

/* Hash Routing (supports #travel, #packing, #route, #meals, #refs) */
function syncTabFromHash() {
  const h=location.hash.replace(/^#/,'');
  if(VALID_TABS.includes(h))switchTab(h);
}
window.addEventListener('hashchange',syncTabFromHash);

window.qingdaoAppReady = true;
dayTabs();renderTimeline();buildPins();renderCurrent();renderPhotoStrip();showPhoto(0);
renderPace();renderMeals();updateChecks();renderTrains();renderHotel();
syncTabFromHash();

if(ctx&&typeof Path2D==='function'){
  const point=document.querySelector('.qrd'+initialDay+' .qr-point:checked');
  const dinnerLink=new URLSearchParams(location.search).get('stop')==='sunday-dinner';
  $('map').classList.add('route-ready');
  applyDetent('half',false,{instant:true});
  glisse.init();
  const sheetTabsEl=$('sheetTabs');
  if(sheetTabsEl){
    glisse.mountSegments(sheetTabsEl,{
      kind:'segmented',
      size:'md',
      role:'tablist',
      itemRole:'tab',
      active:VALID_TABS.indexOf(st.tab),
      items:[
        {value:'travel',label:'票宿',attrs:{'data-tab':'travel','aria-controls':'panel-travel'}},
        {value:'packing',label:'清单',attrs:{'data-tab':'packing','aria-controls':'panel-packing'}},
        {value:'route',label:'行程',attrs:{'data-tab':'route','aria-controls':'panel-route'}},
        {value:'meals',label:'餐饮',attrs:{'data-tab':'meals','aria-controls':'panel-meals'}},
        {value:'refs',label:'参考',attrs:{'data-tab':'refs','aria-controls':'panel-refs'}}
      ],
      onSelect:(_i,item)=>switchTab(item.value)
    });
  }
  requestAnimationFrame(()=>glisse.refreshTheme());
  if(point){
    st.expanded=Number(point.dataset.index);
    select(initialDay,Number(point.dataset.index),-1,{point:point.dataset.place,instant:true,from:'deeplink'});
  } else if(dinnerLink) {
    choosePlan(2,0,'supper',-1,{instant:true,from:'deeplink'});
  }
  resizeMap(true);
  const details=$('map').dataset.streets;
  if(details&&window.fetch)fetch(details).then(r=>{
    if(!r.ok)throw Error('Street detail unavailable');
    return r.json();
  }).then(rows=>{tiles=mapTiles(rows);schedule()}).catch(()=>{});
} else {
  applyDetent('half',false,{instant:true});
  $('sheetTabs')?.addEventListener('click',e=>{
    const btn=e.target.closest('[data-tab]');
    if(btn)switchTab(btn.dataset.tab);
  });
}
