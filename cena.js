// Cena do topo: a tela inicial do jogo, com o brilho dos cajados, brasas e um leve movimento.
// Uso: const cena = criarCena(canvas); cena.queimar(elemento, forca); cena.faiscar(elemento, quantas, forca)
function criarCena(tela) {
  const g = tela.getContext('2d'); if (!g) return null;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const deitada = Object.assign(new Image(), { src: 'img/capa.webp' }), emPe = new Image();
  // onde ficam os cristais dos cajados, em pixels da arte
  const LUZ = { deitada: [[158, 440, '70,255,90'], [1222, 390, '60,170,255']], emPe: [[158, 440, '70,255,90'], [592, 390, '60,170,255']] };
  let W = 0, H = 0, k = 1, visivel = false, mx = 0, my = 0, ax = 0, ay = 0, ult = 0, abalo = 0; const brasas = [], faiscas = [], fogos = new Map();
  const emPeAgora = () => W / H < 1;
  function medir() {
    k = Math.min(devicePixelRatio || 1, 1.75); W = tela.clientWidth; H = tela.clientHeight; tela.width = Math.round(W * k); tela.height = Math.round(H * k);
    if (emPeAgora() && !emPe.src) { emPe.src = 'img/capa-pe.webp'; emPe.onload = () => desenhar(0); }
    const n = calmo ? 0 : Math.round(Math.min(70, W / 16)); brasas.length = 0;
    for (let i = 0; i < n; i++) brasas.push({ x: Math.random() * W, y: Math.random() * H, v: 14 + Math.random() * 42, r: .7 + Math.random() * 1.7, f: Math.random() * 7 });
    desenhar(0);
  }
  function desenhar(t) {
    const pe = emPeAgora(), im = pe ? emPe : deitada; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#050304'; g.fillRect(0, 0, W, H);
    if (im.complete && im.naturalWidth) {
      const iw = im.naturalWidth, ih = im.naturalHeight, topo = W <= 940 ? 56 : 0, folga = 1.025;
      const s = pe ? W / iw : Math.max(W / iw, H / ih) * folga;
      const x = (W - iw * s) / 2 - (pe ? 0 : ax * 9) + (abalo ? (Math.random() - .5) * abalo * 14 : 0), y = (pe ? topo : Math.max(H - ih * s, Math.min(40, H * .05)) - ay * 6) + (abalo ? (Math.random() - .5) * abalo * 14 : 0);
      g.drawImage(im, x, y, iw * s, ih * s);
      g.globalCompositeOperation = 'lighter';
      for (const [px, py, cor] of LUZ[pe ? 'emPe' : 'deitada']) {
        const r = (105 + 26 * Math.sin(t * 2.1 + px)) * s, a = .34 + .14 * Math.sin(t * 2.1 + px) + .05 * Math.sin(t * 13), gr = g.createRadialGradient(x + px * s, y + py * s, 0, x + px * s, y + py * s, r);
        gr.addColorStop(0, `rgba(${cor},${a})`); gr.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = gr; g.fillRect(x + px * s - r, y + py * s - r, r * 2, r * 2);
      }
      g.globalCompositeOperation = 'source-over';
      if (pe) { const b = y + ih * s, gr = g.createLinearGradient(0, b - ih * s * .30, 0, b); gr.addColorStop(0, '#05030400'); gr.addColorStop(1, '#050304'); g.fillStyle = gr; g.fillRect(0, b - ih * s * .30, W, H); }
    }
    g.globalCompositeOperation = 'lighter';
    for (const b of brasas) { g.fillStyle = `rgba(255,${110 + 50 * Math.sin(b.f)},40,${.3 + .3 * Math.sin(t * 3 + b.f)})`; g.beginPath(); g.arc(b.x + Math.sin(t * 1.2 + b.f) * 12, b.y, b.r, 0, 7); g.fill(); }
    for (const f of faiscas) { g.fillStyle = `rgba(255,${120 + 110 * f.a | 0},${60 * f.a | 0},${f.a})`; g.beginPath(); g.arc(f.x, f.y, f.r * (.4 + f.a), 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  }
  const nascer = (x, y, vx, vy, r, d) => faiscas.length < 500 && faiscas.push({ x, y, vx, vy, r, d, a: 1 });
  function laco(agora) {
    if (!visivel) return; requestAnimationFrame(laco); const dt = Math.min(.05, (agora - ult) / 1000 || 0), t = agora / 1000; ult = agora;
    ax += (mx - ax) * dt * 3; ay += (my - ay) * dt * 3; abalo = Math.max(0, abalo - dt * 3);
    for (const b of brasas) { b.y -= b.v * dt; if (b.y < -5) { b.y = H + 5; b.x = Math.random() * W; } }
    for (const [el, f] of fogos) { const r = el.getBoundingClientRect(); for (let i = 0; i < 90 * f * dt + Math.random(); i++) nascer(r.left + Math.random() * r.width, r.top + r.height * (.25 + .6 * Math.random()), (Math.random() - .5) * 30, -40 - Math.random() * 90, 1 + Math.random() * 1.8, 1.2); }
    for (let i = faiscas.length; i--;) { const f = faiscas[i]; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 130 * dt * (f.d > 1.1 ? -.2 : 1); f.a -= dt / f.d; if (f.a <= 0) faiscas.splice(i, 1); }
    desenhar(t);
  }
  const api = {
    pronta: deitada.decode ? deitada.decode() : Promise.resolve(),
    mostrar(v) { if (v === visivel) return; visivel = v; if (v && !calmo) { ult = performance.now(); requestAnimationFrame(laco); } else desenhar(0); },
    tremer(f) { if (!calmo) abalo = f; },
    queimar(el, f) { f ? fogos.set(el, f) : fogos.delete(el); },
    faiscar(el, n = 40, f = 1) { if (calmo) return; const r = el.getBoundingClientRect(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (60 + Math.random() * 240) * f; nascer(r.left + Math.random() * r.width, r.top + r.height * (.3 + .4 * Math.random()), Math.cos(a) * v, Math.sin(a) * v * .7 - 60, 1 + Math.random() * 2, .6 + Math.random() * .8); } }
  };
  new ResizeObserver(() => { if (tela.clientWidth !== W || tela.clientHeight !== H) medir(); }).observe(tela); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });
  deitada.onload = () => desenhar(0); medir(); return api;
}
