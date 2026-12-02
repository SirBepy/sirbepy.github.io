// Every floating card on a landing page (popover, chart tooltip, opened feature card) is ONE element
// that is reused: moving to another target while it is open glides it there, resizes it to the new
// content and crosses the two contents over. Only opening from closed and closing use the element's
// own CSS entrance.
//
// The travel is a critically damped spring, not a timed curve: a new target keeps the card's current
// position and speed, so hovering from item to item bends its path instead of restarting it. A timed
// ease-in-out starts again from standstill every time and looks stuck.

export const spring = { stiffness: 16 }; // rad/s: 16 is about 95% of the way after 0.3 s
const SLIDE = 16; // px the contents travel as they cross over
const FADE_IN = 200;
const FADE_OUT = 130;
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const AXES = ["x", "y", "w", "h"];

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// One step of the spring for one value: `d` is the distance left to the target and `v` its speed.
// Solved exactly, so the path is the same at any frame rate and a long frame cannot blow it up.
export function springStep(d, v, dt, k = spring.stiffness) {
  const push = v + k * d;
  const decay = Math.exp(-k * dt);
  return { d: (d + push * dt) * decay, v: (v - k * push * dt) * decay };
}

const place = (box) => {
  const { base, left } = box.__spring;
  box.style.translate = `${(base.x + left.x).toFixed(1)}px ${(base.y + left.y).toFixed(1)}px`;
};

// Where the card belongs. A caller that follows its anchor (scrolling mid-glide) calls this every
// frame: the distance the spring still has to cover rides along on top.
export function moveTo(box, to) {
  if (!box.__spring) return;
  box.__spring.base = to;
  place(box);
}

// The size the card is heading for: mid-glide its layout box is still on the way there.
export const sizeOf = (box) => (box.__spring?.frame ? box.__spring.size : { w: box.offsetWidth, h: box.offsetHeight });

function settle(box) {
  const s = box.__spring;
  cancelAnimationFrame(s.frame);
  s.frame = 0;
  for (const axis of AXES) s.left[axis] = s.speed[axis] = 0;
  box.style.width = box.style.height = "";
  place(box);
}

function run(box) {
  const s = box.__spring;
  if (s.frame) return;
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.max(0, now - last) / 1000;
    last = Math.max(last, now);
    let moving = false;
    for (const axis of AXES) {
      const next = springStep(s.left[axis], s.speed[axis], dt);
      s.left[axis] = next.d;
      s.speed[axis] = next.v;
      moving ||= Math.abs(next.d) > 0.4 || Math.abs(next.v) > 6;
    }
    if (!moving) return settle(box);
    box.style.width = `${(s.size.w + s.left.w).toFixed(1)}px`;
    box.style.height = `${(s.size.h + s.left.h).toFixed(1)}px`;
    place(box);
    s.frame = requestAnimationFrame(tick);
  };
  s.frame = requestAnimationFrame(tick);
}

// The unit direction of a move, used to slide the contents the way the card travels.
export function heading(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  return length > 1 ? { x: dx / length, y: dy / length } : { x: 0, y: 0 };
}

// Puts `html` into `box` and moves it to `locate(width, height)`. A card still on screen (open, or
// part-way through fading out) travels there; a hidden one is simply placed.
export function glideTo(box, html, locate) {
  const s = (box.__spring ??= { base: { x: 0, y: 0 }, left: { x: 0, y: 0, w: 0, h: 0 }, speed: { x: 0, y: 0, w: 0, h: 0 }, size: { w: 0, h: 0 }, frame: 0 });
  const travel = getComputedStyle(box).visibility === "visible" && !still();
  const from = { x: s.base.x + s.left.x, y: s.base.y + s.left.y, w: box.offsetWidth, h: box.offsetHeight };
  const old = box.querySelector(":scope > .lp-glide-layer");
  const oldWidth = old?.offsetWidth;
  // The outgoing content leaves from however visible it had actually become.
  const seen = travel && old ? { opacity: getComputedStyle(old).opacity, translate: getComputedStyle(old).translate } : null;
  old?.getAnimations().forEach((a) => a.cancel());

  const layer = document.createElement("div");
  layer.className = "lp-glide-layer";
  layer.innerHTML = html;
  if (travel && old) {
    old.className = "lp-glide-old";
    old.setAttribute("aria-hidden", "true");
    old.style.width = `${oldWidth}px`;
    box.append(layer);
  } else box.replaceChildren(layer);

  // Measured without the spring's own size on it.
  box.style.width = box.style.height = "";
  s.size = { w: box.offsetWidth, h: box.offsetHeight };
  s.base = locate(s.size.w, s.size.h);
  if (!travel) return settle(box);

  s.left = { x: from.x - s.base.x, y: from.y - s.base.y, w: from.w - s.size.w, h: from.h - s.size.h };
  box.style.width = `${from.w}px`;
  box.style.height = `${from.h}px`;
  place(box);
  run(box);

  const way = heading(from, s.base);
  const off = (sign) => `${(way.x * SLIDE * sign).toFixed(1)}px ${(way.y * SLIDE * sign).toFixed(1)}px`;
  // The new content shows at once: held back, it stays blank while the targets keep changing.
  layer.animate(
    [
      { opacity: 0, translate: off(1) },
      { opacity: 1, translate: "0px 0px" },
    ],
    { duration: FADE_IN, easing: EASE_OUT }
  );
  if (seen) {
    const leave = old.animate(
      [
        { opacity: seen.opacity, translate: seen.translate === "none" ? "0px 0px" : seen.translate },
        { opacity: 0, translate: off(-1) },
      ],
      { duration: FADE_OUT, easing: "ease-out", fill: "forwards" }
    );
    leave.onfinish = () => old.remove();
  }
}
