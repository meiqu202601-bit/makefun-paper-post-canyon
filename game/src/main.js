import { createWorld, updateWorld, resolveEncounter, clamp, lerp } from "./world.js";
import { createInput } from "./input.js";
import { createAudio } from "./audio.js";
import { render } from "./render.js";

const canvas = document.querySelector("#flight-canvas");
const ctx = canvas.getContext("2d");
const overlay = document.querySelector("#overlay");
const title = document.querySelector("#screen-title");
const subtitle = document.querySelector("#screen-subtitle");
const button = document.querySelector("#primary-button");
const statsPanel = document.querySelector("#result-stats");
const toast = document.querySelector("#toast");
const pauseCard = document.querySelector("#pause-card");
const landButton = document.querySelector("#land-button");
const scene = new URLSearchParams(location.search).get("scene") || "title";
const audio = createAudio();

const newState = (mode = "title", stagedScene = null) => ({
  mode,
  stagedScene,
  staged: Boolean(stagedScene),
  world: createWorld(stagedScene || "title"),
  x: stagedScene === "nearmiss" ? .2 : 0,
  y: stagedScene === "thermal" ? .12 : 0,
  roll: stagedScene === "nearmiss" ? -.15 : 0,
  pitch: 0,
  speed: 330,
  heading: 84,
  distance: stagedScene === "end" ? 36000 : stagedScene ? 7380 : 0,
  score: 0,
  carried: stagedScene === "end" ? 0 : stagedScene ? 2 : 0,
  delivered: stagedScene === "end" ? 8 : 0,
  rings: stagedScene === "end" ? 12 : 3,
  combo: stagedScene === "nearmiss" ? 3 : 2,
  bestCombo: stagedScene === "end" ? 5 : 3,
  stall: false,
  stallTime: 0,
  comboTimer: 0,
  crashTimer: 0,
  flutterTimer: 0,
  gustTimer: 0,
  gustX: 0,
  nextMailboxX: .48,
  muted: false,
  shake: 0
});

let state = scene === "end" ? newState("ended", "end")
  : ["thermal", "gust", "nearmiss"].includes(scene) ? newState("playing", scene)
    : newState("title");
let lastTime = performance.now();
let toastTimer = 0;
let attractTime = 0;
let raf = 0;

function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = 1.4;
}

function setScreen(mode) {
  state.mode = mode;
  pauseCard.hidden = mode !== "paused" || state.staged || mode === "title";
  landButton.classList.toggle("visible", mode === "playing");
  if (mode === "title") {
    overlay.classList.remove("hidden");
    statsPanel.classList.remove("visible");
    title.innerHTML = "PAPER POST<br><span>CANYON</span>";
    subtitle.textContent = "A little paper. A long way home.";
    button.innerHTML = 'START FLIGHT <span>↗</span>';
  } else if (mode === "ended") {
    overlay.classList.remove("hidden");
    statsPanel.classList.add("visible");
    title.innerHTML = state.crashReason ? "CRUMPLED" : "DELIVERY<br><span>COMPLETE</span>";
    subtitle.textContent = state.crashReason ? "Every letter deserves a soft landing." : "The last letter found its way home.";
    const score = getScore();
    const grade = score >= 14000 ? "S" : score >= 8500 ? "A" : score >= 4000 ? "B" : "C";
    statsPanel.innerHTML = `<span>DISTANCE <b>${Math.floor(state.distance / 10).toLocaleString()} m</b></span><span>DELIVERED <b>${state.delivered}</b></span><span>RINGS <b>${state.rings}</b></span><span>BEST COMBO <b>×${state.bestCombo}</b></span><span>SCORE <b>${score.toLocaleString()}</b></span><span>LETTER GRADE <b>${grade}</b></span>`;
    button.innerHTML = 'FLY AGAIN <span>↗</span>';
  } else {
    overlay.classList.add("hidden");
  }
}

function getScore() {
  return Math.floor(state.distance / 4) + state.score + state.delivered * 100 + state.rings * 70;
}

function startFlight() {
  state = newState("playing");
  state.world = createWorld("flight");
  state.x = 0;
  state.y = 0;
  state.distance = 0;
  state.score = 0;
  state.delivered = 0;
  state.carried = 1;
  state.rings = 0;
  state.combo = 1;
  state.bestCombo = 1;
  setScreen("playing");
  audio.unlock();
}

function endFlight(reason = "") {
  if (state.mode === "ended") return;
  state.crashReason = reason;
  if (reason) {
    state.crashTimer = .75;
    state.shake = .6;
    audio.crash();
    showToast("PAPER DOWN!");
    setScreen("crashing");
    return;
  }
  setScreen("ended");
}

function handleAction(kind, value) {
  if (kind === "key") {
    if (value === "m" || value === "M") {
      state.muted = audio.toggleMute();
      showToast(state.muted ? "SOUND OFF" : "SOUND ON");
    } else if (value === "p" || value === "P" || value === "Escape") {
      if (state.mode === "playing" && !state.staged) setScreen("paused");
      else if (state.mode === "paused") setScreen("playing");
    } else if (value === "r" || value === "R") {
      startFlight();
    } else if ((value === "Enter" || value === " ") && state.mode === "title") {
      startFlight();
    } else if ((value === "l" || value === "L") && state.mode === "playing" && !state.staged) {
      endFlight("");
    }
  }
}

const input = createInput(canvas, handleAction);
button.addEventListener("click", () => {
  audio.unlock();
  startFlight();
});
landButton.addEventListener("click", () => endFlight(""));
window.addEventListener("resize", resize);
window.addEventListener("blur", () => {
  if (state.mode === "playing" && !state.staged) setScreen("paused");
});
resize();
if (scene === "end") setScreen("ended");
else if (state.staged) {
  setScreen("playing");
  if (scene === "gust") showToast("CROSSWIND!");
} else setScreen("title");

function update(dt) {
  if (state.mode === "crashing") {
    state.crashTimer -= dt;
    state.roll += dt * 4.2;
    state.y -= dt * .34;
    if (state.crashTimer <= 0) setScreen("ended");
    return;
  }
  if (state.mode === "title") {
    attractTime += dt;
    state.x = Math.sin(attractTime * .37) * .08;
    state.y = Math.sin(attractTime * .52) * .035;
    state.roll = lerp(state.roll, Math.sin(attractTime * .37) * .07, dt * 1.2);
    state.speed = 360;
    updateWorld(state.world, dt * .34, state.speed);
    return;
  }
  if (state.mode !== "playing") return;
  if (state.staged) {
    for (const object of state.world.objects) object.spin += dt * (object.type === "windmill" ? 3.8 : 1.1);
    return;
  }
  const steer = input.pointerSteer === null ? input.steer : clamp(input.pointerSteer, -1, 1);
  const speedRatio = clamp(state.speed / 480, .45, 1.2);
  const targetRoll = steer * .4;
  state.roll = lerp(state.roll, targetRoll, Math.min(1, dt * 5.2));
  state.pitch = lerp(state.pitch, input.lift ? .22 : -.12, Math.min(1, dt * 2.6));
  state.x += steer * dt * .55 * speedRatio;
  state.x = clamp(state.x, -1.3, 1.3);
  state.y += (input.lift ? .34 : -.16) * dt;
  if (state.world.objects.some((object) => object.type === "thermal" && object.z > .25 && object.z < .88 && Math.abs(object.x - state.x) < .24)) {
    state.y += .48 * dt;
    state.score += 4;
  }
  state.y = clamp(state.y, -1.15, 1.1);
  state.distance += state.speed * dt;
  state.speed = Math.min(610, 285 + state.distance * .006);
  state.heading = (84 + state.x * 36 + state.roll * 22 + 360) % 360;
  state.stall = state.stallTime > 3.1;
  if (input.lift && state.speed < 390) state.stallTime += dt;
  else state.stallTime = Math.max(0, state.stallTime - dt * 1.6);
  if (state.stall) state.y -= .38 * dt;
  updateWorld(state.world, dt, state.speed);

  if (state.combo > 1) {
    state.comboTimer += dt;
    if (state.comboTimer > 5.5) {
      state.combo = Math.max(1, state.combo - dt * .24);
      state.combo = Math.round(state.combo * 100) / 100;
    }
  }
  for (const object of state.world.objects) {
    if (object.z < .78 || object.processed) continue;
    const event = resolveEncounter(state, object);
    if (!event) continue;
    if (event.kind === "thermal") object.processed = true;
    if (event.kind === "ring") {
      audio.ring();
      showToast("RING  +180");
    } else if (event.kind === "letter") {
      audio.letter();
      showToast("LETTER COLLECTED");
    } else if (event.kind === "delivery") {
      audio.deliver();
      showToast("MAIL DELIVERED!");
    } else if (event.kind === "near") {
      state.comboTimer = 0;
      showToast(`NEAR MISS  +×${state.combo}`);
    } else if (event.kind === "crash") {
      endFlight("obstacle");
      return;
    } else if (event.kind === "thermal") {
      showToast("THERMAL LIFT!");
    } else if (event.kind === "gust") {
      state.gustTimer = 1.6;
      state.gustX = Math.random() < .5 ? -1 : 1;
      audio.gust();
      showToast("GUST!");
    }
  }
  if (state.gustTimer > 0) {
    state.x += state.gustX * dt * .34;
    state.gustTimer = Math.max(0, state.gustTimer - dt);
  }
  const nextMailbox = state.world.objects.find((object) => object.type === "mailbox" && object.z < .94);
  if (nextMailbox) state.nextMailboxX = clamp(nextMailbox.x - state.x, -1, 1);
  if (Math.abs(state.x) > 1.08) {
    state.combo = 1;
    endFlight("canyon wall");
    return;
  }
  if (state.y < -.9) {
    endFlight("ground");
    return;
  }
  if (state.distance > 18000) endFlight("");
  state.flutterTimer += dt;
  if (state.flutterTimer > 2.8) {
    audio.flutter();
    state.flutterTimer = 0;
  }
  audio.setSpeed(state.speed);
}

function frame(time) {
  const dt = Math.min(.035, (time - lastTime) / 1000);
  lastTime = time;
  update(dt);
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) toast.classList.remove("show");
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.width / dpr, h = canvas.height / dpr;
  const shaking = state.shake > 0;
  if (shaking) {
    state.shake = Math.max(0, state.shake - dt);
    ctx.save();
    ctx.translate((Math.random() - .5) * state.shake * 13, (Math.random() - .5) * state.shake * 9);
  }
  render(ctx, w, h, state, time);
  if (shaking) ctx.restore();
  raf = requestAnimationFrame(frame);
}

raf = requestAnimationFrame(frame);
