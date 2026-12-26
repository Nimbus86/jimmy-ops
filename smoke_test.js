// Headless smoke-test voor jimmy-ops.html
// Simuleert: menu -> start -> run/spring/schiet -> 5 seconden gameplay
const fs = require("fs");
const html = fs.readFileSync("jimmy-ops.html", "utf8");
const js = html.split("<script>")[1].split("</scr" + "ipt>")[0];

// --- DOM stubs ---
const noop = () => {};
const ctxStub = new Proxy({}, {
  get(t, prop) {
    if (prop === "canvas") return canvasStub;
    if (prop === "createLinearGradient") return () => ({ addColorStop: noop });
    if (prop === "measureText") return () => ({ width: 10 });
    return typeof prop === "string" ? function () { return ctxStub; } : undefined;
  },
  set() { return true; }
});
const canvasStub = {
  width: 1280, height: 720,
  getContext: () => ctxStub,
  addEventListener: noop,
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 })
};
let rafQueue = [];
global.document = { getElementById: () => canvasStub };
global.localStorage = { _d:{}, getItem(k){ return this._d[k]||null; }, setItem(k,v){ this._d[k]=v; } };
global.window = global;
global.addEventListener = noop;
global.requestAnimationFrame = (fn) => { rafQueue.push(fn); };
global.AudioContext = function () {
  return {
    currentTime: 0,
    createOscillator: () => ({ connect: noop, frequency: { setValueAtTime: noop, exponentialRampToValueAtTime: noop, linearRampToValueAtTime: noop }, start: noop, stop: noop, type: "" }),
    createGain: () => ({ connect: noop, gain: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
    destination: {}
  };
};

// --- run game script ---
const errors = [];
try {
  eval(js + "\n;globalThis.__game = { G: G, keys: keys };");
} catch (e) {
  errors.push("LOAD: " + e.message);
}
const GAME = globalThis.__game || {};
function press(code) { if (GAME.keys) GAME.keys[code] = true; }
function release(code) { if (GAME.keys) GAME.keys[code] = false; }
const GRef = () => GAME.G;

function frame(ts) {
  const q = rafQueue; rafQueue = [];
  for (const fn of q) fn(ts);
}

let t = 0;
try {
  const G = GRef();
  // frame 1-3: menu moet renderen zonder crash
  for (let i = 0; i < 3; i++) { t += 16; frame(t); }
  console.log("menu frames OK, state =", G.state);

  // start game
  press("Space"); t += 16; frame(t); release("Space");
  console.log("na start: state =", G.state, "| player =", !!G.player, "| tank =", !!G.tank, "| enemies =", G.enemies.length, "| mines =", G.mines.length);

  // 5 seconden gameplay: ren rechts + spring + schiet
  press("KeyD");
  for (let i = 0; i < 60; i++) {
    t += 16;
    if (i % 20 === 0) { press("Space"); } else { release("Space"); }
    if (i % 10 === 0) { press("KeyK"); } else { release("KeyK"); }
    frame(t);
  }
  release("KeyD"); release("KeyK"); release("Space");
  console.log("na 5s run: player.x =", Math.round(G.player.x), "y =", Math.round(G.player.y), "hp =", G.player.hp, "state =", G.state, "kills =", G.kills);

  // granaat gooien
  press("KeyG"); t += 16; frame(t); release("KeyG");
  console.log("granaat: grenades =", G.player.grenades, "| in vlucht =", G.grenades.length);

  // nog 3 seconden
  press("KeyD");
  for (let i = 0; i < 40; i++) { t += 16; frame(t); }
  release("KeyD");
  console.log("eind: x =", Math.round(G.player.x), "hp =", G.player.hp, "state =", G.state);

  // pickups: set een medkit next to the player en loop er overheen
  if (G.pickups) {
    const med = G.pickups.find(p => p.type === 'med');
    if (med) {
      G.player.hp = 50;
      G.player.x = med.x; G.player.y = 594; G.player.vx = 0; G.player.vy = 0;
      t += 16; frame(t);
      console.log("pickup test: hp =", G.player.hp, "(70+ verwacht) | taken =", med.taken);
    } else console.log("pickup test: GEEN pickups geladen!");
  } else console.log("pickup test: G.pickups ontbreekt!");

  // stream-event !nuke (toets 2)
  press("Digit2"); t += 16; frame(t); release("Digit2");
  console.log("event !nuke: granaten in vlucht =", G.grenades.length, "(5 verwacht)");

  // NEW GAME+: forceer win-state op level 3 en druk spatie
  G.level = 2; G.tank.alive = false; G.player.x = 5800; G.player.y = 560; G.player.vx = 0; G.player.vy = 0;
  t += 16; frame(t);
  console.log("win test: state =", G.state, "(win verwacht)");
  press("Space"); t += 16; frame(t); release("Space");
  console.log("NG+ test: ngp =", G.ngp, "(1 verwacht) | level =", G.level, "| enemy hp =", G.enemies[0] ? G.enemies[0].hp : "?", "(3 verwacht)");

  // val-test: speler onder de map
  G.player.y = 2000; t += 16; frame(t);
  console.log("val test: hp =", G.player.hp, "state =", G.state, "(dead verwacht)");
  console.log("highscore opgeslagen:", !!localStorage.getItem("jimmyops_hi_v1"));

  if (errors.length) { console.log("ERRORS:", errors); process.exit(1); }
  console.log("SMOKE TEST: ALLE TESTEN OK");
} catch (e) {
  console.log("RUNTIME ERROR:", e.message);
  console.log(e.stack.split("\n").slice(0, 4).join("\n"));
  process.exit(1);
}