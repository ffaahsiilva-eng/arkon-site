// A cena do portal: as mesmas camadas da tela de entrada do jogo. Os heróis acompanham o mouse
// e, ao rolar a página, eles abrem passagem e a câmera atravessa o portal.
function criarCena(raiz) {
  const L = 1672, A = 941, PX = 836, PY = 566;              // tamanho da cena no jogo e o centro do portal
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, q = s => raiz.querySelector(s);
  const fundo = q('.c-fundo'), portal = q('#portal'), chamada = q('#chamada'), logo = q('#logo-inicio'), acao = q('.acao'), botao = q('.entrar'), luz = q('#travessia');
  // [elemento, x, y, largura, altura, profundidade (quanto mexe com o mouse), para onde sai]
  const DEITADA = [[q('.c-dragao'), 1206, 4, 174, 124, 6, .5, -1], [q('.c-elfa'), 0, 0, 500, 560, 12, -1, -.3], [q('.c-magia'), -13, -13, 210, 210, 15, -1, -.3], [q('.c-arqueiro'), 1120, 36, 552, 524, 12, 1, -.3], [q('.c-guerreiro'), 0, 250, 600, 691, 24, -1.3, .25], [q('.c-ruiva'), 1096, 306, 576, 635, 24, 1.3, .25]];
  const limite = (v, a, b) => Math.max(a, Math.min(b, v)), suave = t => t * t * (3 - 2 * t), trecho = (p, a, b) => suave(limite((p - a) / (b - a), 0, 1));
  let W = 0, H = 0, s = 1, ox = 0, oy = 0, emPe = false, camadas = [], mx = 0, my = 0, ax = 0, ay = 0, tremor = 0, visivel = true, ligada = false, es = 1;

  function medir() {
    W = raiz.clientWidth; H = raiz.clientHeight; emPe = W / H < 1.02;
    if (emPe) {
      // em pé: o portal fica no meio, a logo em cima e dois heróis na frente, um de cada lado
      s = H / A * 1.02; ox = W / 2 - PX * s; oy = H * .5 - PY * s;
      const u = Math.min(W, H * .62);
      const g = u * .98, r = u * .9, e = u * .56, f = u * .56, topo = H * .42, pe = H - Math.min(H * .05, 40);
      camadas = [[DEITADA[1][0], -e * .22, topo - e * .1, e, 8, -1, -.2], [DEITADA[3][0], W - f * .82, topo - f * .02, f, 8, 1, -.2], [DEITADA[4][0], W / 2 - u * .74, pe - g * 1.0, g, 15, -1.3, .25], [DEITADA[5][0], W / 2 + u * .74 - r, pe - r * .93, r, 15, 1.3, .25]];
      for (const k of [0, 2]) DEITADA[k][0].style.display = 'none';
      const lw = Math.min(W * .9, H * .5), lt = Math.max(58, H * .07);
      logo.style.cssText = `left:${(W - lw) / 2}px;top:${lt}px;width:${lw}px`;
      const bw = Math.min(W * .88, 420); botao.style.width = bw + 'px';
      acao.style.cssText = `left:0;right:0;bottom:max(${H * .03}px,env(safe-area-inset-bottom))`;
    } else {
      // deitada: enche a tela sem cortar a parte que o jogo sempre mostra; em tela muito larga, os heróis encostam nos lados
      s = Math.max(H / A, Math.min(W / L, Math.min(W / 1372, H / 925) * 1.28)); ox = (W - L * s) / 2; oy = -(A * s - H) * .35;
      const borda = Math.max(0, ox);
      camadas = DEITADA.map(([e, x, y, w, h, d, sx, sy]) => { e.style.display = ''; return [e, ox + x * s + (x < PX - 100 ? -borda : borda), oy + y * s, w * s, d, sx, sy]; });
      const cx = ox + PX * s, base = oy + 462 * s, lw = Math.min(600 * s, W * .46, (base - (W > 1180 ? 54 : 8)) / .671);
      logo.style.cssText = `left:${cx - lw / 2}px;top:${Math.max(6, base - lw * .671)}px;width:${lw}px`;
      botao.style.width = Math.min(640 * s, W * .46, H * .8) + 'px';
      acao.style.cssText = `left:${cx - W * .3}px;width:${W * .6}px;bottom:${Math.max(10, H * .035)}px`;
    }
    for (const [e, , , w] of camadas) { e.style.width = w + 'px'; e.style.height = 'auto'; }
    es = Math.max(s, W / L) * 1.02; fundo.style.width = L * es + 'px';   // um pouco de sobra para o balanço da câmera
    raiz.classList.add('pronta'); folha(); pintar();
  }

  /* ---------- o redemoinho do portal (WebGL); sem placa de vídeo, fica o portal pintado ---------- */
  let gl = null, uT, uF;
  try {
    portal.width = 300; portal.height = 460; gl = portal.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    const mk = (t, c) => { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 v;uniform float t,f;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),d=fract(p);d=d*d*(3.-2.*d);return mix(mix(h(i),h(i+vec2(1,0)),d.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),d.x),d.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){vec2 p=v*vec2(1.,1.53);
 vec2 q=p;q.y=p.y>.5?p.y-.5:(p.y<-1.3?p.y+1.3:0.);float borda=max(abs(p.x),0.);float d=p.y>.5?length(vec2(p.x,p.y-.5)):max(abs(p.x),(-p.y-.35));
 float m=smoothstep(1.,.86,d);
 vec2 c=p-vec2(0.,-.05);float r=length(c*vec2(1.,.72)),a=atan(c.y*.72,c.x);
 float e=a*2.+5.2/(r+.32)-t*1.5;
 float b=fb(vec2(cos(e),sin(e))*1.6+r*3.+t*.25);
 float raia=pow(.5+.5*sin(e+b*3.4),3.);
 float miolo=exp(-r*r*5.5);
 vec3 cor=mix(vec3(.02,.12,.75),vec3(.16,.62,1.),b)*(.35+raia*1.05)+vec3(.75,.93,1.)*(miolo*(.75+.25*sin(t*2.1))+raia*b*.35);
 cor+=vec3(.5,.85,1.)*smoothstep(.72,.98,d)*.55;
 float al=m*clamp(.55+f*.45,0.,1.);gl_FragColor=vec4(cor*al*(1.+f*.5),al);}`));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(gl.getAttribLocation(pr, 'p'));
    uT = gl.getUniformLocation(pr, 't'); uF = gl.getUniformLocation(pr, 'f');
  } catch { gl = null; portal.style.display = 'none'; }

  /* ---------- fagulhas: ouro das tochas e azul do portal ---------- */
  const tela = q('#fagulhas'), x = tela.getContext('2d'); let pontos = [], dpr = 1;
  function folha() { dpr = Math.min(devicePixelRatio || 1, 1.5); tela.width = W * dpr; tela.height = H * dpr; }
  const nova = (px, py, f, azul) => { const a = Math.random() * 6.283, v = (30 + Math.random() * 190) * f; return { x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50 * f, t: 0, d: .7 + Math.random() * 1.3, r: .8 + Math.random() * 2.1, azul }; };
  function solta() { const azul = Math.random() < .5, X = azul ? ox + (PX + (Math.random() - .5) * 120) * s : Math.random() * W; pontos.push({ x: X, y: azul ? oy + (PY + Math.random() * 90) * s : H + 8, vx: (Math.random() - .5) * 26, vy: -26 - Math.random() * 60, t: 0, d: 2.5 + Math.random() * 3, r: .8 + Math.random() * 1.9, azul }); }

  /* ---------- posição de tudo, conforme a rolagem ---------- */
  function avanco() { if (calmo) return 0; const b = raiz.parentElement, r = b.getBoundingClientRect(); return limite(-r.top / Math.max(1, r.height - H), 0, 1); }
  let p = 0;
  function pintar() {
    p = avanco();
    const abre = trecho(p, .02, .6), some = trecho(p, .02, .22), z = 1 + Math.pow(trecho(p, .02, .92), 1.9) * (emPe ? 7 : 9), claro = trecho(p, .7, .93);
    const cx = ox + PX * s, cy = oy + PY * s, tx = tremor * (Math.random() - .5) * 26, ty = tremor * (Math.random() - .5) * 18, k = es * z;
    // o fundo cresce em volta do portal, que caminha até o meio da tela
    const X0 = cx + (W / 2 - cx) * abre - ax * 5 + tx, Y0 = cy + (H / 2 - cy) * abre * .9 - ay * 3 + ty, pw = 124 * k, ph = 190 * k;
    fundo.style.transform = `translate(${X0 - PX * k}px,${Y0 - PY * k}px) scale(${z})`;
    portal.style.width = pw + 'px'; portal.style.height = ph + 'px'; portal.style.transform = `translate(${X0 - pw / 2}px,${Y0 - ph / 2}px)`;
    for (const [el, X, Y, w, d, sx, sy] of camadas) el.style.transform = `translate(${X + Math.sign(sx) * d * 1.2 - ax * d + sx * abre * (W * .5 + w * .25) + tx * d / 14}px,${Y + Math.sign(sy) * d * .6 - ay * d * .6 + sy * abre * H * .5 + ty * d / 14}px) scale(${1 + abre * .34})`;
    tela.style.opacity = 1 - trecho(p, .45, .68); chamada.style.opacity = 1 - some; chamada.style.transform = `translateY(${-some * 70}px)`; chamada.style.visibility = some > .98 ? 'hidden' : '';
    luz.style.opacity = claro; luz.style.filter = `brightness(${1 - trecho(p, .9, 1) * .35})`;
  }

  let ult = 0;
  function laco(agora) {
    if (!visivel) { ligada = false; return; } requestAnimationFrame(laco);
    const dt = Math.min(.05, (agora - ult) / 1000 || 0); ult = agora;
    ax += (mx - ax) * Math.min(1, dt * 5); ay += (my - ay) * Math.min(1, dt * 5); tremor = tremor > .01 ? tremor * Math.exp(-dt * 6) : 0;
    pintar();
    if (gl) { gl.uniform1f(uT, agora / 1000 % 600); gl.uniform1f(uF, trecho(p, .1, .7)); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (pontos.length < 70 && Math.random() < dt * 20) solta();
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    pontos = pontos.filter(o => (o.t += dt) < o.d);
    for (const o of pontos) {
      o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1 - dt * .9; o.vy = o.vy * (1 - dt * .7) - 14 * dt; const k = Math.sin(Math.min(1, o.t / o.d) * 3.14);
      x.fillStyle = o.azul ? `rgba(90,190,255,${k * .22})` : `rgba(255,170,60,${k * .2})`; x.beginPath(); x.arc(o.x, o.y, o.r * 4, 0, 7); x.fill();
      x.fillStyle = o.azul ? `rgba(220,244,255,${k})` : `rgba(255,226,150,${k})`; x.beginPath(); x.arc(o.x, o.y, o.r, 0, 7); x.fill();
    }
  }
  function ligar() { if (ligada || calmo) return; ligada = true; ult = performance.now(); requestAnimationFrame(laco); }

  new ResizeObserver(medir).observe(raiz); medir(); if (gl) { gl.uniform1f(uT, 3); gl.uniform1f(uF, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); } ligar();
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  return {
    mostrar(v) { visivel = v; if (v) ligar(); },
    tremer(f) { if (!calmo) tremor = f; },
    faiscar(el, n, f) { if (calmo || !el) return; const a = el.getBoundingClientRect(), b = raiz.getBoundingClientRect(); for (let i = 0; i < n; i++) pontos.push(nova(a.left - b.left + Math.random() * a.width, a.top - b.top + Math.random() * a.height, f, i % 2 === 0)); }
  };
}
