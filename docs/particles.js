const canvas = document.querySelector(".hero-particles");
const field = canvas.parentElement;
const visual = field.querySelector(".intro-visual");
const context = canvas.getContext("2d");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarse = window.matchMedia("(pointer: coarse)");
const particles = [];
const pointer = {x: 0, y: 0, active: false};
const launchAt = performance.now();
let width = 0;
let height = 0;
let center = {x: 0, y: 0};
let frame = 0;
let pulse = null;
let visible = true;

function resizeField() {
  const bounds = canvas.getBoundingClientRect();
  const model = visual.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = bounds.width;
  height = bounds.height;
  center = {x: model.left - bounds.left + model.width / 2, y: model.top - bounds.top + model.height / 2};
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  particles.length = 0;
  const count = coarse.matches ? 260 : 670;
  for (let index = 0; index < count; index++) {
    particles.push({
      angle: index * 2.399963,
      band: index % 4,
      radius: .15 + ((index * .618034) % 1) * .43,
      size: .4 + ((index * .413) % 1) * 1.45,
      brightness: .18 + ((index * .256) % 1) * .66,
      edgeX: ((index * .7447) % 1) * width,
      edgeY: ((index * .5749) % 1) * height
    });
  }
  draw(performance.now());
}

function setPointer(event) {
  const bounds = canvas.getBoundingClientRect();
  pointer.x = event.clientX - bounds.left;
  pointer.y = event.clientY - bounds.top;
  pointer.active = true;
}
function makePulse(x,y) {
  if (!reduced.matches) pulse = {x,y,start: performance.now()};
}

function draw(now) {
  context.clearRect(0,0,width,height);
  const seconds = reduced.matches ? 0 : (now - launchAt) / 1000;
  const t = reduced.matches ? 1 : Math.min(1, Math.max(0, seconds / 1.85));
  const assembly = 1 - (1 - t) ** 3;
  const elapsed = pulse ? (now - pulse.start) / 1000 : 2;
  const waveRadius = elapsed * Math.hypot(width,height) * .83;
  const bodySize = Math.min(width,height);
  const tilt = -.44;
  context.globalCompositeOperation = "lighter";
  for (const particle of particles) {
    const stream = particle.band !== 3;
    const a = particle.angle + seconds * (.13 + particle.band * .033) * (particle.band === 1 ? -1 : 1);
    const rx = Math.cos(a) * width * particle.radius;
    const ry = Math.sin(a) * height * particle.radius * (.56 + particle.band * .1);
    const destX = stream ? center.x + rx * Math.cos(tilt) - ry * Math.sin(tilt) : particle.edgeX;
    const destY = stream ? center.y + rx * Math.sin(tilt) + ry * Math.cos(tilt) : particle.edgeY;
    const edgeX = particle.band % 2 ? particle.edgeX : (particle.edgeX < width / 2 ? -40 : width + 40);
    const edgeY = particle.band % 2 ? (particle.edgeY < height / 2 ? -40 : height + 40) : particle.edgeY;
    let x = edgeX + (destX - edgeX) * assembly;
    let y = edgeY + (destY - edgeY) * assembly;
    let boost = 0;
    if (pointer.active && !reduced.matches) {
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const power = Math.max(0,1 - Math.hypot(dx,dy) / (bodySize*.23));
      x += dx * power * .91;
      y += dy * power * .91;
      boost += power * .63;
    }
    if (pulse && elapsed < 1.2) {
      const dx = x - pulse.x;
      const dy = y - pulse.y;
      const power = Math.max(0,1 - Math.abs(Math.hypot(dx,dy) - waveRadius)/(bodySize*.19)) * (1 - elapsed/1.2);
      x += dx * power * .29;
      y += dy * power * .29;
      boost += power * .7;
    }
    const opacity = Math.min(1,particle.brightness * (stream ? .83 : .33) + boost);
    const rgb = particle.band === 0 ? "87,225,255" : particle.band === 1 ? "115,128,255" : "132,183,255";
    if (stream && t < .86) {
      const length = (1 - assembly) * .15;
      context.strokeStyle = "rgba("+rgb+","+opacity*.78+")";
      context.lineWidth = particle.size*.67;
      context.beginPath();
      context.moveTo(x,y);
      context.lineTo(x - (destX - edgeX)*length,y - (destY - edgeY)*length);
      context.stroke();
    }
    context.fillStyle = "rgba("+rgb+","+opacity+")";
    context.beginPath();
    context.arc(x,y,particle.size + boost,0,Math.PI*2);
    context.fill();
  }
  if (pulse && elapsed >= 0 && elapsed < .95) {
    context.strokeStyle = "rgba(110,210,255,"+((1 - elapsed/.95)*.6)+")";
    context.lineWidth = 1.4;
    context.beginPath();
    context.ellipse(pulse.x,pulse.y,Math.max(1,waveRadius),Math.max(1,waveRadius*.75),tilt,0,Math.PI*2);
    context.stroke();
  }
  context.globalCompositeOperation = "source-over";
}

function tick(now) {
  frame = 0;
  draw(now);
  if (visible && !reduced.matches) frame = requestAnimationFrame(tick);
}
function syncAnimation() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  if (visible && !reduced.matches) frame = requestAnimationFrame(tick);
  else draw(performance.now());
}
field.addEventListener("pointermove",setPointer);
field.addEventListener("pointerleave",() => {pointer.active = false;});
field.addEventListener("pointerdown",event => {
  if (event.target.closest("a, button")) return;
  setPointer(event);
  makePulse(pointer.x,pointer.y);
  if (event.pointerType === "touch") pointer.active = false;
});
new ResizeObserver(resizeField).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncAnimation();
}).observe(field);
reduced.addEventListener("change",syncAnimation);
resizeField();
syncAnimation();

