import http from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PET_VERSION = '1.1.0';
const POLL_INTERVAL_MS = 3500;
const SPRITES = JSON.parse(readFileSync(join(__dirname, 'sprites.json'), 'utf8'));

function resolveDevToolsPortFile() {
  if (process.env.ANTIGRAVITY_CDP_PORT_FILE) return process.env.ANTIGRAVITY_CDP_PORT_FILE;
  if (process.env.AGY_BROWSER_ACTIVE_PORT_FILE) return process.env.AGY_BROWSER_ACTIVE_PORT_FILE;
  const userDataDir = process.env.ANTIGRAVITY_USER_DATA_DIR || (
    process.platform === 'win32'
      ? join(process.env.APPDATA || join(homedir(), 'AppData', 'Roaming'), 'Antigravity')
      : process.platform === 'darwin'
        ? join(homedir(), 'Library', 'Application Support', 'Antigravity')
        : join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'Antigravity')
  );
  return join(userDataDir, 'DevToolsActivePort');
}

function readDebugPort() {
  const portFile = resolveDevToolsPortFile();
  if (!existsSync(portFile)) return null;
  try {
    const firstLine = readFileSync(portFile, 'utf8').split(/\r?\n/)[0].trim();
    const port = Number(firstLine);
    return Number.isInteger(port) && port > 0 && port <= 65535 ? port : null;
  } catch {
    return null;
  }
}

function fetchLocalJson(port, path, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    const req = http.get(
      { host: '127.0.0.1', port, path, timeout: timeoutMs },
      res => {
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        let body = '';
        res.setEncoding('utf8');
        res.on('data', chunk => { body += chunk; });
        res.on('end', () => {
          try { resolve(JSON.parse(body)); }
          catch (err) { reject(err); }
        });
      }
    );
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.on('error', reject);
  });
}

function isAntigravityPageTarget(target) {
  if (!target || target.type !== 'page' || !target.webSocketDebuggerUrl) return false;
  try {
    const u = new URL(target.url || '');
    const isLoopback = u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '::1';
    if (!isLoopback) return false;
    if (/devtools/i.test(target.title || '') || u.protocol === 'devtools:') return false;
    return true;
  } catch {
    return false;
  }
}

function connectCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    let seq = 0;
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try { ws.close(); } catch {}
        reject(new Error('CDP connect timeout'));
      }
    }, 4000);

    ws.addEventListener('open', () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(client);
      }
    });

    ws.addEventListener('error', err => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(err instanceof Error ? err : new Error('CDP websocket error'));
      }
    });

    ws.addEventListener('message', event => {
      let msg;
      try { msg = JSON.parse(String(event.data)); } catch { return; }
      if (typeof msg.id === 'number' && pending.has(msg.id)) {
        const entry = pending.get(msg.id);
        pending.delete(msg.id);
        clearTimeout(entry.timer);
        if (msg.error) entry.reject(new Error(msg.error.message || 'CDP error'));
        else entry.resolve(msg.result);
      }
    });

    ws.addEventListener('close', () => {
      for (const entry of pending.values()) {
        clearTimeout(entry.timer);
        entry.reject(new Error('CDP closed'));
      }
      pending.clear();
    });

    const client = {
      ws,
      wsUrl,
      isOpen: () => ws.readyState === WebSocket.OPEN,
      send(method, params = {}, timeoutMs = 4000) {
        return new Promise((res, rej) => {
          if (ws.readyState !== WebSocket.OPEN) {
            rej(new Error('CDP not open'));
            return;
          }
          const id = ++seq;
          const t = setTimeout(() => {
            pending.delete(id);
            rej(new Error(`CDP ${method} timeout`));
          }, timeoutMs);
          pending.set(id, { resolve: res, reject: rej, timer: t });
          ws.send(JSON.stringify({ id, method, params }));
        });
      },
      close() {
        try { ws.close(); } catch {}
      }
    };
  });
}

function buildInjectScript(version, sprites) {
  const payload = JSON.stringify({ version, sprites });
  return `(() => {
    const PAYLOAD = ${payload};
    const STYLE_ID = 'jkmpet-style';
    const ROOT_ATTR = 'data-agy-ext-root';
    const ROOT_VAL = 'jikimao-pet';
    const SIZE_KEY = 'jkmpet-size-mode';
    const EXPR_KEY = 'jkmpet-expr';

    if (globalThis.__jikimaoPet && globalThis.__jikimaoPet.version === PAYLOAD.version) {
      globalThis.__jikimaoPet.ensureMounted();
      return 'already-mounted';
    }
    if (globalThis.__jikimaoPet && typeof globalThis.__jikimaoPet.dispose === 'function') {
      try { globalThis.__jikimaoPet.dispose(); } catch {}
    }

    const EXPRESSIONS = [
      {
        id: 'happy',
        particle: '✨',
        lines: [
          '哼哼，今天也要把代码写得漂漂亮亮哦！',
          '本猫盯着你敲键盘呢，不许摸鱼！',
          '需要帮忙就直接丢需求过来吧～'
        ]
      },
      {
        id: 'starry',
        particle: '⭐',
        lines: [
          '哇！这个点子极其厉害耶！！',
          '有小鱼干吗？给一口就帮你全自动写完！',
          '眼睛都在发光啦，快让我大显身手！'
        ]
      },
      {
        id: 'shy',
        particle: '💗',
        lines: [
          '呀！干嘛突然戳本猫的脸啦 >///<',
          '再、再摸耳朵的话尾巴要炸开了！',
          '笨蛋人类，别老是逗猫玩呀……'
        ]
      },
      {
        id: 'tsundere',
        particle: '💢',
        lines: [
          '哼！谁准你叫我“极其猫”的！',
          '才不是专门趴在这里陪你的呢，只是输入框暖和！',
          '快干活啦，盯着我看能自动修 Bug 吗！'
        ]
      },
      {
        id: 'sleepy',
        particle: '💤',
        lines: [
          '呼呼……在输入框上晒暖气好舒服……',
          '咪呜……等你想好提示词再喊我起来……',
          '小猫待机节能模式中……Zzz'
        ]
      },
      {
        id: 'teary',
        particle: '💧',
        lines: [
          '呜呜……欺负小猫算什么本事嘛……',
          '好痛呀，再戳就要掉小珍珠了！',
          '给一颗小鱼干我就原谅你，哼……'
        ]
      }
    ];

    const SIZE_MODES = [
      { id: 'auto', label: '自适应尺寸', css: 'clamp(78px, 11.5%, 108px)' },
      { id: 'sm',   label: '精致小只 (78px)', css: '78px' },
      { id: 'md',   label: '标准中只 (98px)', css: '98px' },
      { id: 'lg',   label: '显眼大只 (122px)', css: '122px' }
    ];

    let currentExprIdx = 0;
    try {
      const savedExpr = localStorage.getItem(EXPR_KEY);
      const idx = EXPRESSIONS.findIndex(e => e.id === savedExpr);
      if (idx >= 0) currentExprIdx = idx;
    } catch {}

    let currentSizeIdx = 0;
    try {
      const savedSize = localStorage.getItem(SIZE_KEY);
      const idx = SIZE_MODES.findIndex(s => s.id === savedSize);
      if (idx >= 0) currentSizeIdx = idx;
    } catch {}

    const styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = \`
      .surface-composer-card {
        position: relative !important;
        overflow: visible !important;
      }
      .jkmpet-root {
        position: absolute;
        right: clamp(16px, 3.6%, 44px);
        bottom: calc(100% - 2px);
        width: var(--jkmpet-w, clamp(78px, 11.5%, 108px));
        aspect-ratio: 240 / 234;
        z-index: 15;
        pointer-events: none;
        user-select: none;
        -webkit-user-select: none;
        transform-origin: center bottom;
      }
      .jkmpet-btn {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        cursor: pointer;
        pointer-events: auto;
        outline: none;
        -webkit-tap-highlight-color: transparent;
        transform-origin: center bottom;
        animation: jkmpet-idle 4.2s ease-in-out infinite;
        transition: filter 0.2s ease;
      }
      .jkmpet-btn:hover {
        filter: drop-shadow(0 4px 12px rgba(167, 139, 250, 0.45));
      }
      .jkmpet-btn:hover .jkmpet-img {
        transform: translateY(-2px) scale(1.035);
      }
      .jkmpet-img {
        width: 100%;
        height: 100%;
        display: block;
        object-fit: contain;
        object-position: center bottom;
        pointer-events: none;
        -webkit-user-drag: none;
        filter: drop-shadow(0 3px 8px rgba(18, 16, 29, 0.28));
        transform-origin: center bottom;
        transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .jkmpet-btn.jkmpet-poke {
        animation: jkmpet-squish 0.46s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .jkmpet-btn.jkmpet-shake {
        animation: jkmpet-wiggle 0.45s ease-in-out;
      }
      .surface-composer-card:has([data-testid="input-cancel-button"]) .jkmpet-btn:not(.jkmpet-poke):not(.jkmpet-shake) {
        animation: jkmpet-think 0.78s cubic-bezier(0.22, 0.85, 0.3, 1) infinite;
        filter: drop-shadow(0 0 12px rgba(167, 139, 250, 0.65));
      }
      .jkmpet-bubble {
        position: absolute;
        bottom: calc(100% + 6px);
        right: 0;
        max-width: min(230px, 60vw);
        width: max-content;
        padding: 6px 11px;
        border-radius: 12px 12px 4px 12px;
        font-size: 12px;
        line-height: 1.45;
        font-weight: 500;
        color: var(--foreground, #ede8f8);
        background: color-mix(in srgb, var(--card, #1b172c) 92%, transparent);
        border: 1px solid color-mix(in srgb, var(--primary, #a78bfa) 42%, var(--border, rgba(167,139,250,0.3)));
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        pointer-events: none;
        opacity: 0;
        transform: translateY(6px) scale(0.95);
        transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
        z-index: 20;
      }
      .jkmpet-bubble.jkmpet-show {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      .jkmpet-particles {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: visible;
      }
      .jkmpet-particle {
        position: absolute;
        top: 12%;
        font-size: 14px;
        line-height: 1;
        pointer-events: none;
        animation: jkmpet-float 0.95s ease-out forwards;
      }
      @keyframes jkmpet-idle {
        0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
        30% { transform: translate3d(0, -2px, 0) rotate(-1.4deg); }
        65% { transform: translate3d(0, -1px, 0) rotate(1.4deg); }
      }
      @keyframes jkmpet-think {
        0%, 100% { transform: translate3d(0, 0, 0) scale3d(1, 1, 1) rotate(0deg); }
        25% { transform: translate3d(0, -6px, 0) scale3d(0.96, 1.05, 1) rotate(-2.2deg); }
        55% { transform: translate3d(0, 1px, 0) scale3d(1.05, 0.94, 1) rotate(0deg); }
        80% { transform: translate3d(0, -4px, 0) scale3d(0.98, 1.03, 1) rotate(2.2deg); }
      }
      @keyframes jkmpet-squish {
        0% { transform: scale3d(1, 1, 1); }
        22% { transform: scale3d(1.13, 0.85, 1) translateY(2px); }
        55% { transform: scale3d(0.93, 1.08, 1) translateY(-6px); }
        80% { transform: scale3d(1.03, 0.97, 1); }
        100% { transform: scale3d(1, 1, 1); }
      }
      @keyframes jkmpet-wiggle {
        0%, 100% { transform: translateX(0) rotate(0deg); }
        20% { transform: translateX(-5px) rotate(-4deg); }
        40% { transform: translateX(5px) rotate(4deg); }
        60% { transform: translateX(-4px) rotate(-3deg); }
        80% { transform: translateX(4px) rotate(3deg); }
      }
      @keyframes jkmpet-float {
        0% { opacity: 0; transform: translate3d(0, 4px, 0) scale(0.6); }
        20% { opacity: 1; transform: translate3d(var(--dx, 0px), -10px, 0) scale(1.05); }
        100% { opacity: 0; transform: translate3d(calc(var(--dx, 0px) * 1.6), -38px, 0) scale(0.85); }
      }
      @media (prefers-reduced-motion: reduce) {
        .jkmpet-btn { animation: none !important; }
      }
    \`;
    const oldStyle = document.getElementById(STYLE_ID);
    if (oldStyle) oldStyle.remove();
    document.head.appendChild(styleEl);

    const mountedMap = new WeakMap();
    let clickTimes = [];
    let bubbleTimer = null;

    function pickRandom(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }

    function applyStateToAll(animateClass) {
      const expr = EXPRESSIONS[currentExprIdx] || EXPRESSIONS[0];
      const size = SIZE_MODES[currentSizeIdx] || SIZE_MODES[0];
      const src = PAYLOAD.sprites[expr.id] || PAYLOAD.sprites.happy;
      document.querySelectorAll('[' + ROOT_ATTR + '="' + ROOT_VAL + '"]').forEach(root => {
        root.style.setProperty('--jkmpet-w', size.css);
        const img = root.querySelector('.jkmpet-img');
        if (img && img.getAttribute('src') !== src) img.setAttribute('src', src);
        const btn = root.querySelector('.jkmpet-btn');
        if (btn && animateClass) {
          btn.classList.remove('jkmpet-poke', 'jkmpet-shake');
          void btn.offsetWidth;
          btn.classList.add(animateClass);
          setTimeout(() => btn.classList.remove(animateClass), 500);
        }
      });
    }

    function showBubble(root, text) {
      const bubble = root.querySelector('.jkmpet-bubble');
      if (!bubble) return;
      bubble.textContent = text;
      bubble.classList.add('jkmpet-show');
      if (bubbleTimer) clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => {
        document.querySelectorAll('.jkmpet-bubble').forEach(b => b.classList.remove('jkmpet-show'));
      }, 2700);
    }

    function spawnParticles(root, symbol) {
      const box = root.querySelector('.jkmpet-particles');
      if (!box) return;
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const span = document.createElement('span');
        span.className = 'jkmpet-particle';
        span.textContent = symbol;
        span.style.left = (20 + Math.random() * 60).toFixed(0) + '%';
        span.style.setProperty('--dx', ((Math.random() - 0.5) * 34).toFixed(0) + 'px');
        span.style.animationDelay = (i * 0.08) + 's';
        box.appendChild(span);
        setTimeout(() => span.remove(), 1100);
      }
    }

    function buildPetDom() {
      const root = document.createElement('div');
      root.className = 'jkmpet-root';
      root.setAttribute(ROOT_ATTR, ROOT_VAL);
      root.style.setProperty('--jkmpet-w', SIZE_MODES[currentSizeIdx].css);

      const bubble = document.createElement('div');
      bubble.className = 'jkmpet-bubble';
      root.appendChild(bubble);

      const particles = document.createElement('div');
      particles.className = 'jkmpet-particles';
      root.appendChild(particles);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jkmpet-btn';
      btn.setAttribute('aria-label', '极其猫互动挂件（单击换表情 / 双击调大小 / 右键随机）');
      btn.setAttribute('title', '单击换表情 · 双击调大小 · 右键抽彩蛋');

      const img = document.createElement('img');
      img.className = 'jkmpet-img';
      img.setAttribute('alt', '极其猫');
      img.setAttribute('draggable', 'false');
      img.setAttribute('src', PAYLOAD.sprites[EXPRESSIONS[currentExprIdx].id] || PAYLOAD.sprites.happy);
      btn.appendChild(img);
      root.appendChild(btn);

      let clickDelayTimer = null;

      btn.addEventListener('click', e => {
        e.stopPropagation();
        const now = Date.now();
        clickTimes = clickTimes.filter(t => now - t < 2800);
        clickTimes.push(now);

        if (clickDelayTimer) {
          clearTimeout(clickDelayTimer);
          clickDelayTimer = null;
          // Double click -> cycle size mode
          currentSizeIdx = (currentSizeIdx + 1) % SIZE_MODES.length;
          try { localStorage.setItem(SIZE_KEY, SIZE_MODES[currentSizeIdx].id); } catch {}
          applyStateToAll('jkmpet-poke');
          showBubble(root, '尺寸已切到：' + SIZE_MODES[currentSizeIdx].label + '～');
          spawnParticles(root, '✨');
          return;
        }

        clickDelayTimer = setTimeout(() => {
          clickDelayTimer = null;
          if (clickTimes.length >= 5) {
            clickTimes = [];
            currentExprIdx = EXPRESSIONS.findIndex(item => item.id === 'teary');
            if (currentExprIdx < 0) currentExprIdx = 0;
            try { localStorage.setItem(EXPR_KEY, EXPRESSIONS[currentExprIdx].id); } catch {}
            applyStateToAll('jkmpet-shake');
            showBubble(root, '呜呜别连戳啦，猫耳朵都要被你戳秃了…！');
            spawnParticles(root, '💧');
            return;
          }
          currentExprIdx = (currentExprIdx + 1) % EXPRESSIONS.length;
          const expr = EXPRESSIONS[currentExprIdx];
          try { localStorage.setItem(EXPR_KEY, expr.id); } catch {}
          applyStateToAll('jkmpet-poke');
          showBubble(root, pickRandom(expr.lines));
          spawnParticles(root, expr.particle);
        }, 210);
      });

      btn.addEventListener('contextmenu', e => {
        e.preventDefault();
        e.stopPropagation();
        let next = Math.floor(Math.random() * EXPRESSIONS.length);
        if (next === currentExprIdx) next = (next + 1) % EXPRESSIONS.length;
        currentExprIdx = next;
        const expr = EXPRESSIONS[currentExprIdx];
        try { localStorage.setItem(EXPR_KEY, expr.id); } catch {}
        applyStateToAll('jkmpet-poke');
        showBubble(root, pickRandom(expr.lines));
        spawnParticles(root, expr.particle);
      });

      return root;
    }

    function ensureMounted() {
      const cards = document.querySelectorAll('.surface-composer-card');
      cards.forEach(card => {
        if (card.closest('[data-agy-management-page]')) return;
        let existing = card.querySelector(':scope > [' + ROOT_ATTR + '="' + ROOT_VAL + '"]');
        if (!existing) {
          existing = buildPetDom();
          card.appendChild(existing);
          mountedMap.set(card, existing);
        }
        // Wake up from sleepy mode if AI starts generating
        if (card.querySelector('[data-testid="input-cancel-button"]') && EXPRESSIONS[currentExprIdx]?.id === 'sleepy') {
          currentExprIdx = 1; // starry
          try { localStorage.setItem(EXPR_KEY, 'starry'); } catch {}
          applyStateToAll('');
        }
      });
    }

    let rafPending = false;
    const observer = new MutationObserver(() => {
      if (rafPending) return;
      rafPending = true;
      setTimeout(() => {
        rafPending = false;
        ensureMounted();
      }, 150);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    ensureMounted();

    globalThis.__jikimaoPet = {
      version: PAYLOAD.version,
      ensureMounted,
      dispose() {
        try { observer.disconnect(); } catch {}
        if (bubbleTimer) clearTimeout(bubbleTimer);
        document.querySelectorAll('[' + ROOT_ATTR + '="' + ROOT_VAL + '"]').forEach(el => el.remove());
        const st = document.getElementById(STYLE_ID);
        if (st) st.remove();
        delete globalThis.__jikimaoPet;
      }
    };
    return 'mounted:' + PAYLOAD.version;
  })()`;
}

const INJECT_EXPR = buildInjectScript(PET_VERSION, SPRITES);
const clients = new Map();
let stopping = false;

async function syncOnce() {
  if (stopping) return;
  const port = readDebugPort();
  if (!port) return;
  let targets;
  try {
    targets = await fetchLocalJson(port, '/json/list', 2500);
  } catch {
    return;
  }
  if (!Array.isArray(targets)) return;

  const activeIds = new Set();
  for (const target of targets) {
    if (stopping) return;
    if (!isAntigravityPageTarget(target)) continue;
    activeIds.add(target.id);

    let client = clients.get(target.id);
    if (client && (!client.isOpen() || client.wsUrl !== target.webSocketDebuggerUrl)) {
      client.close();
      clients.delete(target.id);
      client = null;
    }

    try {
      if (!client) {
        client = await connectCdp(target.webSocketDebuggerUrl);
        clients.set(target.id, client);
      }
      const check = await client.send('Runtime.evaluate', {
        expression: `globalThis.__jikimaoPet?.version === ${JSON.stringify(PET_VERSION)} ? (globalThis.__jikimaoPet.ensureMounted(), 'ok') : 'need'`,
        returnByValue: true
      });
      if (check?.result?.value !== 'ok') {
        await client.send('Runtime.evaluate', {
          expression: INJECT_EXPR,
          returnByValue: true
        }, 8000);
      }
    } catch {
      if (client) {
        client.close();
        clients.delete(target.id);
      }
    }
  }

  for (const [id, client] of clients.entries()) {
    if (!activeIds.has(id)) {
      client.close();
      clients.delete(id);
    }
  }
}

async function shutdown() {
  if (stopping) return;
  stopping = true;
  const tasks = [];
  for (const client of clients.values()) {
    if (client.isOpen()) {
      tasks.push(
        client.send('Runtime.evaluate', {
          expression: `try { globalThis.__jikimaoPet?.dispose?.(); } catch {}`,
          returnByValue: true
        }, 1200).catch(() => {})
      );
    }
  }
  await Promise.allSettled(tasks);
  for (const client of clients.values()) client.close();
  clients.clear();
  process.exit(0);
}

process.on('SIGTERM', () => { void shutdown(); });
process.on('SIGINT', () => { void shutdown(); });

// Initial sync + gentle background watch loop
void syncOnce();
setInterval(() => { void syncOnce(); }, POLL_INTERVAL_MS);
