/**
 * The small browser chrome around the scrollytelling scene: a local clock, a
 * persistent theme switch, a grid overlay easter egg, and a difference-blended
 * cursor. None of it touches the WebGL scene — it only styles the page around it.
 */

const root = document.documentElement;

const clock = document.querySelector("#clock");
if (clock) {
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString("en-GB", { hour12: false });
  };
  tick();
  window.setInterval(tick, 1000);
}

const themeToggle = document.querySelector("#theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  const isLight = theme === "light";
  root.classList.toggle("is-light", isLight);
  root.classList.toggle("is-dark", !isLight);
  themeToggle?.setAttribute("aria-label", `theme: ${theme}`);
  if (themeToggle) themeToggle.textContent = theme;
  themeMeta?.setAttribute("content", isLight ? "#ffffff" : "#000000");
}

applyTheme(root.classList.contains("is-light") ? "light" : "dark");

themeToggle?.addEventListener("click", () => {
  const next = root.classList.contains("is-light") ? "dark" : "light";
  applyTheme(next);
  try {
    localStorage.setItem("shells-theme", next);
  } catch {}
});

// ↑ ↑ ↓ ↓ ← → ← → b a
const KONAMI = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
];
const gridOverlay = document.querySelector(".grid-overlay");
let konamiStep = 0;

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === KONAMI[konamiStep]) {
    konamiStep += 1;
    if (konamiStep === KONAMI.length) {
      gridOverlay?.classList.toggle("is-visible");
      konamiStep = 0;
    }
    return;
  }
  konamiStep = key === KONAMI[0] ? 1 : 0;
});

const cursor = document.querySelector(".cursor");
if (
  cursor &&
  window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1200px)").matches
) {
  const dot = cursor.querySelector(".cursor-dot");
  let x = -100;
  let y = -100;
  let targetX = -100;
  let targetY = -100;
  let visible = false;

  window.addEventListener("pointermove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      x = targetX;
      y = targetY;
      visible = true;
      cursor.classList.add("is-live");
    }
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", () => {
    visible = false;
    cursor.classList.remove("is-live");
  });

  const renderCursor = () => {
    x += (targetX - x) * 0.22;
    y += (targetY - y) * 0.22;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(renderCursor);
  };
  requestAnimationFrame(renderCursor);
}
