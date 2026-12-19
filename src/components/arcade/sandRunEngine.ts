// Sand Run: a small canvas shooter for the Arcade section.
// The engine owns the canvas, input and game loop; React owns the menus and the score board.

export const SAND_RUN_WIDTH = 540;
export const SAND_RUN_HEIGHT = 680;
export const MAX_LIVES = 3;

const W = SAND_RUN_WIDTH;
const H = SAND_RUN_HEIGHT;

export interface SandRunResult {
  score: number;
  durationMs: number;
}

export interface SandRunCallbacks {
  onGameOver: (result: SandRunResult) => void;
  onPauseChange: (paused: boolean) => void;
}

export interface SandRunHandle {
  /** Starts a fresh run. */
  start: () => void;
  setPaused: (paused: boolean) => void;
  /** Tell the engine whether the canvas is on screen; it stops drawing (and pauses) when it is not. */
  setVisible: (visible: boolean) => void;
  /** Drops the current run and shows the idle backdrop. */
  toMenu: () => void;
  destroy: () => void;
}

type Phase = 'menu' | 'playing' | 'paused' | 'over';
type EnemyType = 'scout' | 'weaver' | 'heavy';

interface Enemy {
  type: EnemyType;
  x: number;
  y: number;
  r: number;
  hp: number;
  vy: number;
  fire: number;
  pts: number;
  t: number;
  x0: number;
  hit: number;
  dead?: boolean;
}
interface Bullet { x: number; y: number; vy: number; dead?: boolean }
interface Shot { x: number; y: number; vx: number; vy: number; dead?: boolean }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; r: number }
interface Pickup { x: number; y: number; vy: number; t: number; dead?: boolean }

const GAME_KEYS = new Set([
  'Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS',
]);

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function isEditable(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== 'function') return false;
  return Boolean(el.closest('input, textarea, select, [contenteditable="true"]'));
}

function heartPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 2.1, cy - s * 0.35, cx - s * 0.95, cy - s * 1.55, cx, cy - s * 0.5);
  ctx.bezierCurveTo(cx + s * 0.95, cy - s * 1.55, cx + s * 2.1, cy - s * 0.35, cx, cy + s * 0.9);
  ctx.closePath();
}

export function createSandRun(canvas: HTMLCanvasElement, callbacks: SandRunCallbacks): SandRunHandle {
  const context = canvas.getContext('2d');
  if (!context) {
    // No 2D canvas support: return a handle that does nothing so the page still renders.
    const noop = () => {};
    return { start: noop, setPaused: noop, setVisible: noop, toMenu: noop, destroy: noop };
  }
  const ctx: CanvasRenderingContext2D = context;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let phase: Phase = 'menu';
  let visible = true;
  let destroyed = false;
  let rafId = 0;
  let overTimer = 0;
  let last = performance.now();

  const player = { x: W / 2, y: H - 90, r: 13, lives: MAX_LIVES, cool: 0, inv: 0, tilt: 0 };
  let bullets: Bullet[] = [];
  let shots: Shot[] = [];
  let enemies: Enemy[] = [];
  let particles: Particle[] = [];
  let pickups: Pickup[] = [];
  let score = 0;
  let elapsed = 0;
  let spawnTimer = 0;
  let wave = 1;
  let shake = 0;
  let waveFlash = 0;
  let scroll = 0;

  const keys: Record<string, boolean> = Object.create(null);
  const pointer = { x: W / 2, y: H - 90, has: false, down: false, touch: false };

  // Backdrop: sand specks and dune ridges that scroll past underneath
  const specks = Array.from({ length: 70 }, () => ({
    x: rand(0, W), y: rand(0, H), v: rand(30, 140), r: rand(0.5, 1.6), a: rand(0.12, 0.5),
  }));
  const ridges = Array.from({ length: 5 }, (_, i) => ({
    y: i * 170 - 80, amp: rand(14, 30), freq: rand(0.008, 0.016), phase: rand(0, 6.28), tilt: rand(-0.06, 0.06),
  }));

  function clearInput() {
    for (const k of Object.keys(keys)) keys[k] = false;
    pointer.down = false;
  }

  function resetRun() {
    player.x = W / 2; player.y = H - 90; player.lives = MAX_LIVES;
    player.cool = 0; player.inv = 0; player.tilt = 0;
    bullets = []; shots = []; enemies = []; particles = []; pickups = [];
    score = 0; elapsed = 0; spawnTimer = 0.8; wave = 1; shake = 0; waveFlash = 2;
    pointer.has = false;
    clearInput();
  }

  function spawnEnemy() {
    const roll = Math.random();
    let type: EnemyType = 'scout';
    if (wave >= 2 && roll > 0.62) type = 'weaver';
    if (wave >= 3 && roll > 0.88) type = 'heavy';
    const x = rand(36, W - 36);
    if (type === 'scout') {
      enemies.push({ type, x, y: -24, r: 14, hp: 1, vy: Math.min(85 + wave * 7, 230), fire: rand(0.7, 1.8), pts: 10, t: 0, x0: x, hit: 0 });
    } else if (type === 'weaver') {
      enemies.push({ type, x, y: -24, r: 15, hp: 2, vy: Math.min(70 + wave * 5, 190), fire: rand(0.9, 1.9), pts: 25, t: rand(0, 6), x0: x, hit: 0 });
    } else {
      const hx = clamp(x, 60, W - 60);
      enemies.push({ type, x: hx, y: -36, r: 24, hp: 6, vy: Math.min(38 + wave * 2, 90), fire: rand(1.2, 2), pts: 60, t: 0, x0: hx, hit: 0 });
    }
  }

  function burst(x: number, y: number, color: string, n: number, speed: number) {
    if (particles.length > 260) return;
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(speed * 0.25, speed);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.25, 0.7), max: 0.7, color, r: rand(1.2, 3.2) });
    }
  }

  // Every hit that lands costs exactly one life; a short shield follows so one volley cannot take two.
  function hurtPlayer() {
    if (player.inv > 0 || phase !== 'playing') return;
    player.lives -= 1;
    player.inv = 1.6;
    shake = reducedMotion ? 0 : 0.35;
    burst(player.x, player.y, '#FFB45A', 18, 220);
    if (player.lives <= 0) endRun();
  }

  function endRun() {
    phase = 'over';
    clearInput();
    burst(player.x, player.y, '#FFB45A', 40, 320);
    burst(player.x, player.y, '#EFE6D8', 20, 180);
    const result: SandRunResult = { score, durationMs: Math.round(elapsed * 1000) };
    // Let the explosion play before the result panel covers the canvas
    overTimer = window.setTimeout(() => {
      overTimer = 0;
      if (!destroyed && phase === 'over') callbacks.onGameOver(result);
    }, 700);
  }

  function update(dt: number) {
    scroll += dt * 60;
    for (const s of specks) {
      s.y += s.v * dt;
      if (s.y > H + 4) { s.y = -4; s.x = rand(0, W); }
    }
    for (const p of particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.life -= dt;
    }
    particles = particles.filter((p) => p.life > 0);
    if (shake > 0) shake = Math.max(0, shake - dt);
    if (phase !== 'playing') return;

    elapsed += dt;
    const newWave = 1 + Math.floor(elapsed / 18);
    if (newWave !== wave) { wave = newWave; waveFlash = 2; }
    if (waveFlash > 0) waveFlash -= dt;

    // Movement: keyboard first, otherwise ease toward the pointer
    let dx = 0;
    let dy = 0;
    if (keys.ArrowLeft || keys.KeyA) dx -= 1;
    if (keys.ArrowRight || keys.KeyD) dx += 1;
    if (keys.ArrowUp || keys.KeyW) dy -= 1;
    if (keys.ArrowDown || keys.KeyS) dy += 1;
    const before = player.x;
    if (dx || dy) {
      const len = Math.hypot(dx, dy) || 1;
      player.x += (dx / len) * 330 * dt;
      player.y += (dy / len) * 330 * dt;
      pointer.has = false;
    } else if (pointer.has) {
      const ty = pointer.touch ? pointer.y - 48 : pointer.y;
      const k = 1 - Math.exp(-14 * dt);
      player.x += (pointer.x - player.x) * k;
      player.y += (ty - player.y) * k;
    }
    player.x = clamp(player.x, 22, W - 22);
    player.y = clamp(player.y, H * 0.42, H - 30);
    if (dt > 0) {
      player.tilt += (clamp((player.x - before) / dt / 330, -1, 1) - player.tilt) * Math.min(1, dt * 10);
    }
    if (player.inv > 0) player.inv -= dt;

    // Player fire
    player.cool -= dt;
    if ((keys.Space || pointer.down) && player.cool <= 0) {
      player.cool = 0.17;
      bullets.push(
        { x: player.x - 7, y: player.y - 14, vy: -640 },
        { x: player.x + 7, y: player.y - 14, vy: -640 }
      );
    }
    for (const b of bullets) b.y += b.vy * dt;

    // Spawning
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnEnemy();
      spawnTimer = Math.max(0.38, 1.15 - wave * 0.085) * rand(0.75, 1.25);
    }

    // Enemies
    for (const e of enemies) {
      e.t += dt;
      e.y += e.vy * dt;
      if (e.hit > 0) e.hit -= dt;
      if (e.type === 'weaver') e.x = clamp(e.x0 + Math.sin(e.t * 2.2) * 70, 20, W - 20);

      e.fire -= dt;
      if (e.fire <= 0 && e.y > 10 && e.y < H * 0.72) {
        const sp = Math.min(190 + wave * 9, 380);
        if (e.type === 'scout') {
          shots.push({ x: e.x, y: e.y + 12, vx: 0, vy: sp });
          e.fire = rand(1.5, 2.6);
        } else if (e.type === 'weaver') {
          const a = Math.atan2(player.y - e.y, player.x - e.x);
          shots.push({ x: e.x, y: e.y + 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp });
          e.fire = rand(1.4, 2.3);
        } else {
          for (const off of [-0.32, 0, 0.32]) {
            shots.push({ x: e.x, y: e.y + 20, vx: Math.sin(off) * sp, vy: Math.cos(off) * sp });
          }
          e.fire = rand(1.7, 2.5);
        }
      }

      // Hit by player fire
      for (const b of bullets) {
        if (b.dead) continue;
        if (Math.abs(b.x - e.x) < e.r && Math.abs(b.y - e.y) < e.r + 6) {
          b.dead = true;
          e.hp -= 1;
          e.hit = 0.08;
          burst(b.x, b.y, '#FFE2A8', 3, 90);
          if (e.hp <= 0) break;
        }
      }
      if (e.hp <= 0) {
        e.dead = true;
        score += e.pts;
        burst(e.x, e.y, '#FF8A3D', e.type === 'heavy' ? 34 : 16, e.type === 'heavy' ? 300 : 220);
        burst(e.x, e.y, '#5A4636', 8, 120);
        if (e.type === 'heavy') {
          if (!reducedMotion) shake = 0.2;
          if (player.lives < MAX_LIVES && Math.random() < 0.6) pickups.push({ x: e.x, y: e.y, vy: 90, t: 0 });
        }
        continue;
      }

      // Ramming
      if (Math.hypot(e.x - player.x, e.y - player.y) < e.r + player.r - 4) {
        if (player.inv <= 0) {
          e.dead = true;
          burst(e.x, e.y, '#FF8A3D', 16, 220);
        }
        hurtPlayer();
        if (phase !== 'playing') return;
      }
    }
    bullets = bullets.filter((b) => b.y > -20 && !b.dead);
    enemies = enemies.filter((e) => !e.dead && e.y < H + 50);

    // Enemy fire
    for (const s of shots) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (!s.dead && player.inv <= 0 && Math.hypot(s.x - player.x, s.y - player.y) < player.r + 2) {
        s.dead = true;
        hurtPlayer();
        if (phase !== 'playing') return;
      }
    }
    shots = shots.filter((s) => !s.dead && s.y < H + 20 && s.y > -20 && s.x > -20 && s.x < W + 20);

    // Extra-life hearts dropped by heavy raiders
    for (const p of pickups) {
      p.y += p.vy * dt;
      p.t += dt;
      if (Math.hypot(p.x - player.x, p.y - player.y) < player.r + 12) {
        p.dead = true;
        player.lives = Math.min(MAX_LIVES, player.lives + 1);
        burst(p.x, p.y, '#FF6B81', 12, 150);
      }
    }
    pickups = pickups.filter((p) => !p.dead && p.y < H + 20);
  }

  function ridgeLine(base: number, r: (typeof ridges)[number]) {
    for (let x = -10; x <= W + 10; x += 18) {
      const y = base + Math.sin(x * r.freq + r.phase) * r.amp + (x - W / 2) * r.tilt;
      if (x === -10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  }

  function drawBackdrop() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1B130C');
    g.addColorStop(0.55, '#2A1B10');
    g.addColorStop(1, '#3A2414');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const span = ridges.length * 170;
    for (const r of ridges) {
      const base = (((r.y + scroll) % span) + span) % span - 110;
      ctx.beginPath();
      ridgeLine(base, r);
      ctx.lineTo(W + 10, base + 120);
      ctx.lineTo(-10, base + 120);
      ctx.closePath();
      const rg = ctx.createLinearGradient(0, base - 30, 0, base + 120);
      rg.addColorStop(0, 'rgba(224,152,63,0.13)');
      rg.addColorStop(0.25, 'rgba(120,72,30,0.10)');
      rg.addColorStop(1, 'rgba(20,14,8,0)');
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.beginPath();
      ridgeLine(base, r);
      ctx.strokeStyle = 'rgba(240,190,120,0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = '#E9C48C';
    for (const s of specks) {
      ctx.globalAlpha = s.a;
      ctx.fillRect(s.x, s.y, s.r, s.r * 2.4);
    }
    ctx.globalAlpha = 1;
  }

  function poly(points: number[]) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
  }

  function drawPlayer() {
    if (phase === 'over') return;
    if (player.inv > 0 && Math.floor(player.inv * 12) % 2 === 0) return;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.scale(1 - Math.abs(player.tilt) * 0.18, 1);
    const fl = phase === 'paused' ? 14 : 10 + Math.random() * 8;
    const eg = ctx.createLinearGradient(0, 14, 0, 14 + fl);
    eg.addColorStop(0, 'rgba(255,214,150,0.95)');
    eg.addColorStop(0.4, 'rgba(255,138,61,0.8)');
    eg.addColorStop(1, 'rgba(255,138,61,0)');
    ctx.fillStyle = eg;
    poly([-5, 14, 0, 14 + fl, 5, 14]); ctx.fill();
    ctx.fillStyle = '#B98F58';
    poly([-6, -2, -20, 12, -17, 15, -6, 10]); ctx.fill();
    poly([6, -2, 20, 12, 17, 15, 6, 10]); ctx.fill();
    ctx.fillStyle = '#E3C592';
    poly([0, -21, 7, -5, 7, 12, 4, 16, -4, 16, -7, 12, -7, -5]); ctx.fill();
    ctx.strokeStyle = '#6B4A26'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#E0983F';
    poly([0, -12, 3.5, -3, 0, 2, -3.5, -3]); ctx.fill();
    ctx.fillStyle = '#FF8A3D';
    ctx.fillRect(-20, 11, 3, 3);
    ctx.fillRect(17, 11, 3, 3);
    ctx.restore();
  }

  function drawEnemy(e: Enemy) {
    ctx.save();
    ctx.translate(e.x, e.y);
    const flash = e.hit > 0;
    ctx.strokeStyle = '#D08A52';
    if (e.type === 'scout') {
      ctx.fillStyle = flash ? '#FFE2A8' : '#2C3138';
      poly([0, 16, 13, -8, 5, -13, 0, -6, -5, -13, -13, -8]); ctx.fill();
      ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#FF5D52'; ctx.fillRect(-2, 2, 4, 6);
    } else if (e.type === 'weaver') {
      ctx.fillStyle = flash ? '#FFE2A8' : '#343A42';
      poly([0, 15, 6, 2, 17, -4, 15, -12, 4, -8, 0, -14, -4, -8, -15, -12, -17, -4, -6, 2]); ctx.fill();
      ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#FF5D52'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = flash ? '#FFE2A8' : '#262B31';
      poly([0, 26, 14, 10, 26, 6, 26, -12, 12, -22, -12, -22, -26, -12, -26, 6, -14, 10]); ctx.fill();
      ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#3C434C'; ctx.fillRect(-16, -14, 32, 8);
      ctx.fillStyle = '#FF5D52';
      ctx.fillRect(-14, 6, 4, 7); ctx.fillRect(-2, 12, 4, 8); ctx.fillRect(10, 6, 4, 7);
    }
    ctx.restore();
  }

  function drawHud() {
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(239,230,216,0.6)';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE', 16, 14);
    ctx.fillStyle = '#EFE6D8';
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    ctx.fillText(String(score).padStart(5, '0'), 16, 30);

    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(239,230,216,0.6)';
    ctx.fillText('WAVE ' + String(wave).padStart(2, '0'), W / 2, 14);
    ctx.textAlign = 'right';
    ctx.fillText('LIVES', W - 16, 14);

    // Three hearts: filled while the life is left, an outline once it is lost
    for (let i = 0; i < MAX_LIVES; i++) {
      const cx = W - 26 - (MAX_LIVES - 1 - i) * 26;
      heartPath(ctx, cx, 41, 18);
      if (i < player.lives) {
        ctx.fillStyle = '#FF4D6A';
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(20,14,8,0.5)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(239,230,216,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    if (waveFlash > 0 && phase === 'playing') {
      ctx.globalAlpha = clamp(waveFlash, 0, 1);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E0983F';
      ctx.font = '400 22px "Michroma", sans-serif';
      ctx.fillText('WAVE ' + wave, W / 2, H * 0.3);
      ctx.globalAlpha = 1;
    }
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate(rand(-1, 1) * shake * 16, rand(-1, 1) * shake * 16);
    drawBackdrop();
    if (phase !== 'menu') {
      for (const p of pickups) {
        const pulse = 1 + Math.sin(p.t * 6) * 0.12;
        heartPath(ctx, p.x, p.y, 20 * pulse);
        ctx.fillStyle = '#FF4D6A';
        ctx.fill();
        ctx.strokeStyle = '#FFD0D8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = '#FFE2A8';
      for (const b of bullets) ctx.fillRect(b.x - 1.5, b.y - 9, 3, 16);
      for (const e of enemies) drawEnemy(e);
      for (const s of shots) {
        ctx.fillStyle = 'rgba(255,93,82,0.3)';
        ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FF5D52';
        ctx.beginPath(); ctx.arc(s.x, s.y, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFD9D0';
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      drawPlayer();
    }
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
    }
    ctx.globalAlpha = 1;
    if (phase !== 'menu') drawHud();
    ctx.restore();
  }

  function frame(now: number) {
    rafId = 0;
    if (destroyed || !visible) return;
    const dt = clamp((now - last) / 1000, 0, 0.033);
    last = now;
    if (phase !== 'paused') update(dt);
    draw();
    rafId = requestAnimationFrame(frame);
  }

  function ensureLoop() {
    if (destroyed || !visible || rafId) return;
    last = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  function setPaused(paused: boolean) {
    if (paused && phase === 'playing') {
      phase = 'paused';
      clearInput();
      callbacks.onPauseChange(true);
    } else if (!paused && phase === 'paused') {
      phase = 'playing';
      last = performance.now();
      callbacks.onPauseChange(false);
      ensureLoop();
    }
  }

  // ---------- Input ----------
  function onKeyDown(ev: KeyboardEvent) {
    if (phase !== 'playing' && phase !== 'paused') return;
    if (isEditable(ev.target) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'KeyP' || ev.code === 'Escape') {
      if (ev.repeat) return;
      ev.preventDefault();
      setPaused(phase === 'playing');
      return;
    }
    if (phase !== 'playing') return;
    if (GAME_KEYS.has(ev.code)) {
      keys[ev.code] = true;
      ev.preventDefault(); // keep Space and the arrows from scrolling the page mid-run
    }
  }
  function onKeyUp(ev: KeyboardEvent) {
    keys[ev.code] = false;
  }
  function onBlur() {
    clearInput();
    setPaused(true);
  }
  function onVisibility() {
    if (document.hidden) onBlur();
  }
  function setPointer(ev: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((ev.clientX - rect.left) / rect.width) * W;
    pointer.y = ((ev.clientY - rect.top) / rect.height) * H;
    pointer.touch = ev.pointerType === 'touch';
    pointer.has = true;
  }
  function onPointerDown(ev: PointerEvent) {
    if (phase !== 'playing') return;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    ev.preventDefault();
    setPointer(ev);
    pointer.down = true;
    try {
      canvas.setPointerCapture(ev.pointerId);
    } catch {
      /* pointer cannot be captured */
    }
  }
  function onPointerMove(ev: PointerEvent) {
    if (phase !== 'playing') return;
    if (ev.pointerType === 'mouse' || pointer.down) setPointer(ev);
  }
  function onPointerUp() {
    pointer.down = false;
  }
  function onContextMenu(ev: Event) {
    if (phase === 'playing') ev.preventDefault();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('contextmenu', onContextMenu);

  resetRun();
  phase = 'menu';
  ensureLoop();

  return {
    start() {
      if (destroyed) return;
      if (overTimer) { window.clearTimeout(overTimer); overTimer = 0; }
      resetRun();
      phase = 'playing';
      ensureLoop();
    },
    setPaused,
    setVisible(next: boolean) {
      visible = next;
      if (!next) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        setPaused(true);
      } else {
        ensureLoop();
      }
    },
    toMenu() {
      if (overTimer) { window.clearTimeout(overTimer); overTimer = 0; }
      resetRun();
      phase = 'menu';
    },
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (overTimer) window.clearTimeout(overTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('contextmenu', onContextMenu);
    },
  };
}
