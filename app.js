const MODES = {
  work: { label: "スタート", seconds: 25 * 60, break: false },
  short: { label: "スタート", seconds: 5 * 60, break: true },
  long: { label: "スタート", seconds: 15 * 60, break: true },
};

const CIRCUMFERENCE = 2 * Math.PI * 90;

let mode = "work";
let remaining = MODES.work.seconds;
let total = MODES.work.seconds;
let running = false;
let interval = null;
let sessions = 0;

const timeEl = document.getElementById("time");
const ring = document.getElementById("ring");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const sessionsEl = document.getElementById("sessions");

ring.style.strokeDasharray = CIRCUMFERENCE;

function pad(n) {
  return String(n).padStart(2, "0");
}

function render() {
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  timeEl.textContent = `${pad(m)}:${pad(s)}`;
  const offset = CIRCUMFERENCE * (1 - remaining / total);
  ring.style.strokeDashoffset = offset;
}

function beep() {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.5, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.8);
}

function finish() {
  running = false;
  clearInterval(interval);
  startBtn.textContent = "スタート";
  beep();
  if (mode === "work") {
    sessions++;
    sessionsEl.textContent = sessions;
  }
}

function tick() {
  remaining--;
  render();
  if (remaining <= 0) finish();
}

startBtn.addEventListener("click", () => {
  if (running) {
    running = false;
    clearInterval(interval);
    startBtn.textContent = "スタート";
  } else {
    running = true;
    interval = setInterval(tick, 1000);
    startBtn.textContent = "一時停止";
  }
});

resetBtn.addEventListener("click", () => {
  running = false;
  clearInterval(interval);
  remaining = total;
  startBtn.textContent = "スタート";
  render();
});

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    running = false;
    clearInterval(interval);
    startBtn.textContent = "スタート";

    document
      .querySelectorAll(".mode-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    mode = btn.dataset.mode;
    total = MODES[mode].seconds;
    remaining = total;
    document.body.classList.toggle("break", MODES[mode].break);
    render();
  });
});

render();
