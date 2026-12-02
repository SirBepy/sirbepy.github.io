// Every floating card on a landing page (popover, chart tooltip, opened feature card) is ONE element
// that is reused: moving to another target while it is open glides it there, resizes it to the new
// content and crosses the two contents over, all eased in and out. Only opening from closed and
// closing use the element's own CSS entrance.
export const GLIDE_MS = 380;
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const SLIDE = 16; // px the contents travel as they cross over

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isGliding = (box) => box.__glide?.some((a) => a.playState === "running");

// The size the card is heading for: mid-glide its layout box is still on the way there.
export const sizeOf = (box) => (isGliding(box) ? box.__size : { w: box.offsetWidth, h: box.offsetHeight });

// The unit direction of a move, used to slide the contents the way the card travels.
export function heading(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  return length > 1 ? { x: dx / length, y: dy / length } : { x: 0, y: 0 };
}

const place = (p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;
const readPlace = (box) => {
  const [x, y] = getComputedStyle(box).translate.split(" ").map((v) => parseFloat(v) || 0);
  return { x: x || 0, y: y || 0 };
};

// Puts `html` into `box` and moves it to `locate(width, height)`. A card still on screen (open, or
// part-way through fading out) travels there; a hidden one is simply placed.
export function glideTo(box, html, locate) {
  const travel = getComputedStyle(box).visibility === "visible" && !still();
  const from = travel ? { ...readPlace(box), w: box.offsetWidth, h: box.offsetHeight } : null;
  const old = box.querySelector(":scope > .lp-glide-layer");
  const oldWidth = old?.offsetWidth;
  // Interrupted mid-glide, the outgoing content leaves from however visible it had actually become.
  const seen = travel && old ? { opacity: getComputedStyle(old).opacity, translate: getComputedStyle(old).translate } : null;
  box.__glide?.forEach((a) => a.cancel());
  old?.getAnimations().forEach((a) => a.cancel());
  box.querySelectorAll(":scope > .lp-glide-old").forEach((el) => el.remove());

  const layer = document.createElement("div");
  layer.className = "lp-glide-layer";
  layer.innerHTML = html;
  if (travel && old) {
    old.className = "lp-glide-old";
    old.setAttribute("aria-hidden", "true");
    old.style.width = `${oldWidth}px`;
    box.append(layer);
  } else box.replaceChildren(layer);

  const size = { w: box.offsetWidth, h: box.offsetHeight };
  const to = locate(size.w, size.h);
  box.__size = size;
  box.style.translate = place(to);
  if (!travel) return;

  const timing = { duration: GLIDE_MS, easing: EASE };
  // The travel is an offset added on top of `style.translate`, so a caller that keeps following its
  // anchor (scrolling mid-glide) moves the card along while it is still on its way.
  box.__glide = [
    box.animate([{ translate: place({ x: from.x - to.x, y: from.y - to.y }) }, { translate: "0px 0px" }], { ...timing, composite: "add" }),
    box.animate(
      [
        { width: `${from.w}px`, height: `${from.h}px` },
        { width: `${size.w}px`, height: `${size.h}px` },
      ],
      timing
    ),
  ];
  const way = heading(from, to);
  const off = (sign) => `${(way.x * SLIDE * sign).toFixed(1)}px ${(way.y * SLIDE * sign).toFixed(1)}px`;
  layer.animate(
    [
      { opacity: 0, translate: off(1) },
      { opacity: 0, translate: off(0.7), offset: 0.25 },
      { opacity: 1, translate: "0px 0px" },
    ],
    timing
  );
  if (old) {
    const leave = old.animate(
      [
        { opacity: seen.opacity, translate: seen.translate === "none" ? "0px 0px" : seen.translate },
        { opacity: 0, translate: off(-1) },
      ],
      { duration: GLIDE_MS * 0.55, easing: EASE, fill: "forwards" }
    );
    leave.onfinish = () => old.remove();
  }
}
