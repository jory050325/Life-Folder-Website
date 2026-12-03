const story = document.querySelector(".story");
const stage = story.querySelector(".stage");
const scenes = [...story.querySelectorAll(".scene-copy")];
const products = [...story.querySelectorAll(".product")];
const chapters = [...story.querySelectorAll(".chapters a")];
const productWindow = story.querySelector(".product-window");
const sceneLabel = story.querySelector(".scene-label");
const viewLabel = story.querySelector(".view-label");
const labels = [
  ["Everyday storage", "Closed profile"],
  ["Foldable shell", "Fully unfolded"],
  ["Adjustable dividers", "Compartment detail"],
  ["Portable design", "Folded profile"]
];
let current = -1;
let pending = false;

function updateStory() {
  pending = false;
  const distance = story.offsetHeight - stage.offsetHeight;
  const offset = Math.max(0, -story.getBoundingClientRect().top);
  const fraction = distance > 0 ? Math.min(1, offset / distance) : 0;
  const position = offset / stage.offsetHeight;
  const next = Math.min(scenes.length - 1, Math.floor(position + 0.45));
  story.style.setProperty("--progress", fraction);
  story.style.setProperty("--chapter-progress", Math.max(0, Math.min(1, position - next + 0.45)));
  if (next === current) return;
  const shouldScan = current !== -1;
  current = next;
  [sceneLabel.textContent, viewLabel.textContent] = labels[current];
  scenes.forEach((scene, i) => {
    const active = i === current;
    scene.classList.toggle("is-active", active);
    products[i].classList.toggle("is-active", active);
    if (active) chapters[i].setAttribute("aria-current", "step");
    else chapters[i].removeAttribute("aria-current");
  });
  if (shouldScan) {
    productWindow.classList.remove("is-scanning");
    void productWindow.offsetWidth;
    productWindow.classList.add("is-scanning");
  }
}

function scheduleStoryUpdate() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(updateStory);
}
window.addEventListener("scroll", scheduleStoryUpdate, {passive: true});
window.addEventListener("resize", scheduleStoryUpdate);
updateStory();

const intro = document.querySelector(".intro");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(pointer: fine)");
let heroFrame = 0;

function updateIntroScroll() {
  heroFrame = 0;
  const progress = Math.min(1, Math.max(0, -intro.getBoundingClientRect().top / intro.offsetHeight));
  intro.style.setProperty("--hero-scroll", motionPreference.matches ? 0 : progress);
}

window.addEventListener("scroll", () => {
  if (!heroFrame) heroFrame = requestAnimationFrame(updateIntroScroll);
}, {passive: true});

intro.addEventListener("pointermove", event => {
  if (motionPreference.matches || !finePointer.matches) return;
  const box = intro.getBoundingClientRect();
  intro.style.setProperty("--hero-x", ((event.clientX - box.left) / box.width - .5) * 22 + "px");
  intro.style.setProperty("--hero-y", ((event.clientY - box.top) / box.height - .5) * 17 + "px");
});

function resetIntroPointer() {
  intro.style.setProperty("--hero-x", "0px");
  intro.style.setProperty("--hero-y", "0px");
}
intro.addEventListener("pointerleave", resetIntroPointer);
motionPreference.addEventListener("change", () => {
  resetIntroPointer();
  updateIntroScroll();
});
updateIntroScroll();


