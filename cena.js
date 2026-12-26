// Topo vivo do ARKON: a arte do banner com capa, estandarte, agua, nuvens, tochas e fogo nos botoes, em WebGL.
// As mascaras dizem onde cada movimento acontece: m1 = rio, cachoeiras, luzes; m2 = ceu, panos, fumaca.
// Uso: const cena = criarCena(canvas); cena.queimar(elemento, forca); cena.faiscar(elemento)
function criarCena(tela) {
  const TAM = [1854, 848];
  const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const gl = tela.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const VS = `#version 300 es
  in vec2 a; out vec2 UV; uniform vec4 q; uniform vec4 cam; // q = x,y,larg,alt no desenho; cam = escala xy, desloca xy
  void main(){ UV=a; vec2 p=(q.xy+a*q.zw)*cam.xy+cam.zw; gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.); }`;
  const RUIDO = `
  float sorte(vec2 p){ return fract(sin(dot(mod(p,97.),vec2(12.99,78.23)))*4375.5); }
  float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(sorte(i),sorte(i+vec2(1,0)),f.x),mix(sorte(i+vec2(0,1)),sorte(i+vec2(1,1)),f.x),f.y); }`;
  const CAB = `#version 300 es
  precision highp float; in vec2 UV; out vec4 COR; uniform float t; uniform vec4 q; uniform sampler2D tex; uniform sampler2D m1; uniform sampler2D m2;`;
  const FS = {
    fundo: CAB + RUIDO + `
    const vec2 TAM=vec2(1854.,848.);
    void main(){ vec2 p=UV*TAM; vec3 a=texture(m1,UV).rgb, v=texture(m2,UV).rgb;
      // panos ao vento: a ponta solta anda mais e as dobras clareiam e escurecem
      float dobra=p.y*.030+p.x*.014-t*2.3;
      vec2 uv=UV+vec2(sin(dobra)*7.+sin(t*3.7+p.y*.055)*2.4, sin(t*2.+p.x*.045+p.y*.01)*4.)*v.g/TAM;
      uv+=vec2(sin(p.y*.42+t*2.6)*1.6+sin(p.y*.17-t*1.7)*1.4,0.)*a.r/TAM;
      // o guerreiro respira
      float corpo=smoothstep(560.,330.,p.y)*smoothstep(90.,200.,p.x)*smoothstep(540.,430.,p.x)*smoothstep(95.,150.,p.y);
      uv+=vec2(sin(t*.62)*.8, sin(t*1.55)*1.5)*corpo/TAM;
      vec2 corre=vec2(-46.,0.)*v.r+vec2(16.,7.)*a.r+vec2(0.,34.)*a.g+vec2(9.,-22.)*v.b;
      float ritmo=t*(v.r>.01?.05:(a.g>.01?1.25:(v.b>.01?.22:.42)));
      float f0=fract(ritmo), f1=fract(ritmo+.5);
      vec3 cor=mix(texture(tex,uv-corre*(f0-.5)/TAM).rgb,texture(tex,uv-corre*(f1-.5)/TAM).rgb,abs(1.-2.*f0));
      cor*=1.+cos(dobra)*.20*v.g;
      cor+=cor*smoothstep(.80,.97,ruido(vec2(p.x*.10+t*.9,p.y*.55-t*1.3)))*a.r*1.2;
      cor+=vec3(.10,.13,.17)*a.g*smoothstep(.55,.9,ruido(vec2(p.x*.35,p.y*.07-t*5.)));
      float brasa=(.62*ruido(vec2(t*5.,floor(p.x/46.)*7.+floor(p.y/60.)))+.38*sin(t*2.1+p.x*.02)-.15)*.75;
      cor+=cor*(brasa>0.?vec3(1.,.62,.38):vec3(.7,.95,1.))*a.b*brasa;
      cor+=vec3(1.,.45,.14)*exp(-length((p-vec2(1190.,300.))*vec2(.8,1.5))/130.)*(.05+.05*sin(t*.9));
      // brilho que corre pela armadura de tempos em tempos
      float d=(p.x+p.y*.45)-(fract(t/6.5)*2400.-300.); float claro=dot(cor,vec3(.4,.45,.15));
      cor+=vec3(1.,.86,.55)*exp(-d*d/1900.)*smoothstep(.25,.8,claro)*.7*smoothstep(520.,480.,p.x)*smoothstep(112.,125.,p.y)*smoothstep(735.,715.,p.y);
      COR=vec4(mix(vec3(.020,.012,.016),cor,smoothstep(1.,.93,UV.y)),1.); }`,
    fogo: CAB + RUIDO + `
    uniform float forca; const vec2 tamanho=vec2(620.,330.),centro=vec2(310.,262.),meia=vec2(213.,50.);
    float camadas(vec2 p){ return ruido(p)*.52+ruido(p*2.03+7.1)*.27+ruido(p*4.1+3.7)*.14+ruido(p*8.3)*.07; }
    void main(){ vec2 p=UV*tamanho-centro; float sobe=max(0.,-p.y-meia.y);
      p.x+=(camadas(vec2(p.x*.012,p.y*.018+t*1.5))-.5)*(14.+sobe*.55);
      float d=max(abs(p.y)-meia.y,abs(p.x)*.72+abs(p.y)*.69-meia.x*.72);
      float altura=118.*forca*(.75+.5*ruido(vec2(p.x*.02+5.,t*1.1)));
      float lado=smoothstep(meia.x*.80,meia.x*1.08,abs(p.x)); float cima=smoothstep(meia.y*.2,-meia.y*1.3,p.y)*(1.-lado*.75);
      float longe=d>0.?d/mix(15.,max(altura,15.),cima):0.; float n=camadas(vec2(p.x*.034,p.y*.017+t*2.7));
      float f=clamp(n*1.75-.34-longe*1.05,0.,1.)*smoothstep(0.,.25,forca);
      vec3 cor=mix(vec3(.55,.05,0.),vec3(1.,.36,.03),smoothstep(.02,.32,f)); cor=mix(cor,vec3(1.,.78,.28),smoothstep(.28,.62,f));
      cor=mix(cor,vec3(1.,.97,.82),smoothstep(.62,.95,f));
      float beira=smoothstep(0.,.06,UV.x)*smoothstep(1.,.94,UV.x)*smoothstep(0.,.10,UV.y)*smoothstep(1.,.94,UV.y);
      COR=vec4(cor,smoothstep(0.,.22,f)*beira); }`
  };
  const VP = `#version 300 es
  in vec4 a; in vec4 b; out vec4 cor; out float ang; uniform vec2 tela; // a = x,y,tamanho,angulo(-1 = brasa)
  void main(){ gl_Position=vec4(a.x/tela.x*2.-1.,1.-a.y/tela.y*2.,0.,1.); gl_PointSize=a.z; ang=a.w; cor=b; }`;
  const FP = `#version 300 es
  precision mediump float; in vec4 cor; in float ang; out vec4 COR;
  void main(){ vec2 p=gl_PointCoord*2.-1.;
    if(ang<0.){ float d=1.-length(p); if(d<=0.) discard; COR=vec4(cor.rgb,cor.a*(d*d*.6+smoothstep(.55,.9,d))); return; }
    float c=cos(ang),s=sin(ang); p=vec2(p.x*c-p.y*s,(p.x*s+p.y*c)*1.7);
    float borda=.85*(1.-p.x*p.x)*(1.-.25*p.x); float a=clamp((borda-abs(p.y))*7.,0.,1.); if(a<=0.) discard;
    vec3 k=mix(vec3(.77,.09,.11),vec3(.43,.04,.06),clamp(p.y*.6+.5,0.,1.)); if(abs(p.y)<.10) k=mix(k,vec3(1.),.22); COR=vec4(k,a*cor.a); }`;

  function programa(vs, fs) {
    const p = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  }
  const prog = {};
  for (const k in FS) prog[k] = programa(VS, FS[k]);
  const pontos = programa(VP, FP);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const vaoP = gl.createVertexArray(), bufP = gl.createBuffer(); gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, bufP);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);

  const texturas = {};
  const nomes = ['cenario', 'm1', 'm2'];
  const pronta = Promise.all(nomes.map(n => new Promise((ok, ruim) => {
    const i = new Image();
    i.onload = () => {
      const x = texturas[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, n === 'cenario' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ok();
    };
    i.onerror = ruim; i.src = CENA[n];
  })));

  let W = 1, H = 1, dpr = 1, t = 0, antes = 0, visivel = true, vivo = true, tremor = 0;
  const fogos = new Map(), fag = [], brasas = [], folhas = [];
  const sorte = (a, b) => a + Math.random() * (b - a);
  function medir() {
    dpr = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.5 : 1.75);   // no celular, um pouco menos de pontos para nao esquentar
    W = tela.clientWidth || innerWidth; H = tela.clientHeight || innerHeight;
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
  }
  function camera() {
    const respira = parado ? 1 : 1.004 + .004 * Math.sin(t * .22);
    // mostra a arte quase inteira: em telas menos largas sobra um pouco de preto embaixo, onde ela ja escurece
    const k = Math.max(W / TAM[0], Math.min(W / 1720, H / TAM[1]), H * .9 / TAM[1]) * respira;
    // em tela em pe, o quadro fica no guerreiro
    const retrato = Math.min(1, Math.max(0, (1.45 - W / H) / .7));
    const foco = 929 + (285 - 929) * retrato * retrato * (3 - 2 * retrato);
    let x = Math.min(0, Math.max(W - TAM[0] * k, W * .5 - foco * k)), y = Math.min(0, (H - TAM[1] * k) * .25);
    if (tremor > 0) { x += sorte(-1, 1) * tremor * 12; y += sorte(-1, 1) * tremor * 12; }
    return [k, x, y];
  }
  function desenha(P, q, cam, tex, m1, m2) {
    gl.useProgram(P.p); gl.uniform4fv(P.u.q, q); gl.uniform4fv(P.u.cam, cam); if (P.u.t) gl.uniform1f(P.u.t, t);
    [['tex', tex], ['m1', m1], ['m2', m2]].forEach(([n, x], i) => { if (P.u[n] && x) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(P.u[n], i); } });
  }
  const vai = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  function brasa(novo) {
    return { x: sorte(-.05, 1) * W, y: novo ? H + 10 : sorte(0, 1) * H, vx: sorte(6, 34), vy: -sorte(26, 74), r: sorte(2.2, 6.5), v: 0, d: sorte(5, 10) };
  }
  function folha(novo) {
    return { x: sorte(-.25, .75) * W, y: novo ? -20 : sorte(-.1, 1) * H, vx: sorte(30, 62), vy: sorte(24, 52), r: sorte(9, 19), a: sorte(0, 6), g: sorte(-1.4, 1.4), f: sorte(0, 6) };
  }
  function particulas(dt) {
    const d = [];
    const nb = Math.min(80, W / 14), nf = Math.min(18, 6 + W / 110);
    while (brasas.length < nb) brasas.push(brasa(false)); while (folhas.length < nf) folhas.push(folha(false));
    for (let i = 0; i < folhas.length; i++) {
      const f = folhas[i]; f.x += (f.vx + Math.sin(t * 1.1 + f.f) * 18) * dt; f.y += f.vy * dt; f.a += f.g * dt;
      if (f.y > H + 20 || f.x > W + 30) folhas[i] = folha(true);
      d.push(f.x, f.y, f.r * dpr, ((f.a % 6.283) + 6.283) % 6.283, 1, 1, 1, .95);
    }
    const nFolhas = d.length / 8;
    for (let i = 0; i < brasas.length; i++) {
      const b = brasas[i]; b.v += dt; b.x += (b.vx + Math.sin(t * 1.4 + i) * 10) * dt; b.y += b.vy * dt; const k = b.v / b.d;
      if (k > 1 || b.y < -10) { brasas[i] = brasa(true); continue; }
      const al = Math.min(1, k * 8) * (1 - k); d.push(b.x, b.y, b.r * dpr, -1, 1, .62 - .35 * k, .22 - .15 * k, al);
    }
    for (let i = fag.length - 1; i >= 0; i--) {
      const f = fag[i]; f.v -= dt; if (f.v <= 0) { fag.splice(i, 1); continue; }
      f.vy += f.p * dt; f.vx *= 1 - .9 * dt; f.vy *= 1 - .9 * dt; f.x += f.vx * dt; f.y += f.vy * dt; const k = f.v / f.d;
      d.push(f.x, f.y, f.r * (.5 + .5 * k) * dpr, -1, 1, .35 + .55 * k, .08 + .5 * k * k, Math.min(1, k * 1.6));
    }
    gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW);
    gl.useProgram(pontos.p); gl.uniform2f(pontos.u.tela, W, H);
    gl.drawArrays(gl.POINTS, 0, nFolhas); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.drawArrays(gl.POINTS, nFolhas, d.length / 8 - nFolhas);
  }
  function quadro(agora) {
    if (!vivo) return;
    requestAnimationFrame(quadro);
    const dt = Math.min(.05, (agora - antes) / 1000 || 0); antes = agora;
    if (!visivel || document.hidden) return;
    t += dt; pinta(dt);
  }
  function pinta(dt) {
    tremor = Math.max(0, tremor - dt * 2.2);
    if (tela.clientWidth !== W || tela.clientHeight !== H) medir();
    gl.viewport(0, 0, tela.width, tela.height); gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const [k, x, y] = camera(), cam = [k / W, k / H, x / W, y / H];
    gl.bindVertexArray(quad);
    gl.clearColor(.020, .012, .016, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    desenha(prog.fundo, [0, 0, ...TAM], cam, texturas.cenario, texturas.m1, texturas.m2); vai();
    // fogo em volta dos botoes
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    for (const [el, f] of fogos) {
      f.v += (f.alvo - f.v) * Math.min(1, dt * f.pressa);
      if (f.v < .02 && f.alvo === 0) { fogos.delete(el); continue; }
      const r = el.getBoundingClientRect(), c = tela.getBoundingClientRect(), s = r.width / 450;
      desenha(prog.fogo, [r.left - c.left + r.width / 2 - 310 * s, r.top - c.top + r.height / 2 - 262 * s, 620 * s, 330 * s], [1 / W, 1 / H, 0, 0]);
      gl.uniform1f(prog.fogo.u.forca, f.v); vai();
      if (Math.random() < f.v * 1.2) api.faiscar(el, 1 + Math.round(f.v * 3));
    }
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    particulas(dt);
  }
  const api = {
    pronta,
    queimar(el, forca, pressa = 5) { if (parado) return; const f = fogos.get(el) || { v: 0 }; f.alvo = forca; f.pressa = pressa; fogos.set(el, f); },
    faiscar(el, n = 6, forte = 1) {
      if (parado) return;
      const r = el.getBoundingClientRect(), c = tela.getBoundingClientRect();
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, ex = Math.cos(a) * r.width * .46, ey = Math.sin(a) * r.height * .4, d = sorte(.35, 1.2) * forte;
        fag.push({ x: r.left - c.left + r.width / 2 + ex, y: r.top - c.top + r.height / 2 + ey, vx: ex / r.width * 260 * forte + sorte(-40, 40), vy: ey / r.height * 160 * forte - sorte(30, 150) * forte, p: sorte(-40, 190), v: d, d, r: sorte(4, 11) });
      }
    },
    tremer(f = 1) { if (!parado) tremor = f; },
    mostrar(v) { visivel = v; if (v && parado) pinta(0); }
  };
  medir(); addEventListener('resize', () => { medir(); if (parado) pinta(0); });
  pronta.then(() => { if (parado) { t = 5.2; pinta(0); } else { requestAnimationFrame(a => { antes = a; quadro(a); }); } });
  return api;
}
