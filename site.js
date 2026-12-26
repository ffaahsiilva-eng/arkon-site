// Comportamento do site do ARKON: vídeo de entrada, contas, personagem em 360 graus, criaturas e listas.
{
const $ = id => document.getElementById(id);
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const toque = matchMedia('(pointer:coarse)').matches;   // celular ou tablet
const espera = ms => new Promise(r => setTimeout(r, ms));

/* ---------- dados do jogo (os mesmos números dos arquivos do ARKON) ---------- */
const ITENS = [
  ['espada', 'Espada de Ferro', '+8 ataque', 0], ['escudo', 'Escudo de Bronze', '+5 defesa', 0], ['elmo_leao', 'Elmo', '+4 defesa', 1], ['peito_leao', 'Peitoral', '+9 defesa', 1],
  ['luvas_leao', 'Manoplas', '+3 defesa', 1], ['calca_leao', 'Calças', '+5 defesa', 1], ['botas_leao', 'Botas', '+3 defesa', 1], ['capa_leao', 'Capa Real', '+4 def. +2 atq.', 2]];
const TRAJES = [['viajante', 'Roupa de viagem', 8, 5], ['leao', 'Armadura do Leão', 8, 29], ['capa', 'Armadura e Capa Real', 10, 33]];
const CENAS = [['Noite', 0], ['Golens', 7.2], ['Combate', 12], ['Vila', 21.6], ['Coleta', 24], ['Construção', 26.4], ['Armadura', 31.2], ['Logo', 39.6]];
const FERAS = [
  { id: 'goblin', nome: 'Goblin arqueiro', dado: '60 de vida, flecha de longe', w: 192, h: 192, linhas: [6, 8, 8], corte: [22, 22, 148, 142] },
  { id: 'golem', nome: 'Golem do musgo', dado: '80 de vida; o Ancião tem 160', w: 192, h: 192, linhas: [4, 8, 8], corte: [16, 0, 164, 182] },
  { id: 'javali', nome: 'Javali bravo', dado: '100 de vida, 14 de dano', w: 224, h: 192, linhas: [6, 8, 6], corte: [28, 24, 168, 134] }];
const PODERES = [['forte', 'Golpe forte', 'Dano 2,2 vezes maior e empurra o alvo', 'Q'], ['bola_fogo', 'Bola de fogo', '34 de dano mágico', '1'], ['cura', 'Cura', 'Recupera 40 de vida', '2'],
  ['giro', 'Giro de aço', 'Acerta todos em volta, no nível 2', '3'], ['nevasca', 'Nova de gelo', 'Dano em área e lentidão, no nível 3', '4'], ['esquiva', 'Esquiva', 'Um instante sem receber dano', 'Espaço']];
const GENTE = [['bran', 'Mestre Bran', 'Instrutor', 'Bem-vindo a ARKON! Aqui você é o que você faz.'], ['durgan', 'Durgan', 'Ferreiro', 'Ferro e carvão viram barra. Barra vira espada.'], ['selene', 'Aldric', 'Alquimista', 'As ervas curam, se você souber misturar.'],
  ['mirela', 'Mirela', 'Comerciante', 'Ferramenta boa poupa tempo.'], ['rosa', 'Rosa', 'Taverneira', 'Senta um pouco! O ensopado está quente.'], ['caio', 'Caio', 'Caçador', 'Javali não perdoa quem hesita.'],
  ['helena', 'Helena', 'Estábulo', 'Cavalo bem alimentado corre o mundo inteiro.'], ['vargo', 'Vargo', 'Viajante', 'Tenho um negócio discreto... interessado?'], ['otto', 'Otto', 'Equipamentos', 'Escudo e anel de qualidade, é aqui.'],
  ['ivo', 'Ivo', 'Carpinteiro', 'Com um terreno e um bom machado, qualquer um ergue a própria casa.'], ['dora', 'Dora', 'Alfaiate', 'Com couro e tecido eu visto a vila inteira.'], ['grum', 'Grum', 'Minerador', 'Prata e ouro só para quem já tem prática.'],
  ['tiao', 'Tião', 'Agricultor', 'Terra boa dá colheita o ano todo.'], ['nilo', 'Nilo', 'Pescador', 'Onde a água faz rodinha, tem peixe.'], ['lia', 'Lia', 'Armazém', 'Guardo suas coisas com cuidado.'],
  ['aldo', 'Aldo', 'Guarda', 'A vila é segura. Lá fora, os golens revidam.'], ['bia', 'Bia', 'Guarda', 'Cuidado na floresta à noite.'], ['zeca', 'Zeca', 'Morador', 'Dizem que há ouro depois do rio.']];
const RUAS = [['casa_a', .62], ['ferraria', .74], ['alquimia', .8], ['taverna', 1], ['mercado', .72], ['armazem', .82], ['equipamentos', .74], ['alfaiate', .64], ['carpintaria', .72]];
const MATERIAIS = [['madeira', 'Madeira'], ['pedra', 'Pedra'], ['m_ferro', 'Ferro'], ['m_ouro', 'Ouro'], ['diamante', 'Diamante'], ['cristal', 'Cristal'], ['erva', 'Ervas'], ['trigo', 'Trigo'], ['peixe', 'Peixe'], ['machado', 'Machado'], ['picareta', 'Picareta'], ['vara', 'Vara de pesca']];
const TERRENOS = [['Clareira do Lenhador', 150], ['Mata do Rio', 300], ['Pinheiral dos Ventos', 450], ['Refúgio do Bosque Antigo', 650], ['Fortaleza da Floresta', 900]];
const TECLAS = [['W A S D', 'Andar'], ['Clique', 'Atacar'], ['Espaço', 'Esquiva'], ['Shift', 'Defender e aparar'], ['E', 'Falar e coletar'], ['I', 'Inventário'], ['M', 'Mapa'], ['J', 'Missões'], ['K', 'Perfil e profissões'], ['B', 'Construir'], ['T', 'Montar no cavalo'], ['X', 'Loja']];

/* ---------- cena viva ---------- */
document.documentElement.style.setProperty('--logo', `url(${CENA.logo})`);
let cena = null;
try { cena = criarCena($('cena')); if (cena) cena.pronta.catch(() => 0); } catch (e) { console.warn('Cena parada:', e.message); }

/* ---------- memória do navegador (com reserva se estiver bloqueada) ---------- */
const reserva = {};
const guarda = {
  ler(k) { try { const v = localStorage.getItem('arkon.' + k); return v === null ? reserva[k] ?? null : JSON.parse(v); } catch { return reserva[k] ?? null; } },
  por(k, v) { reserva[k] = v; try { localStorage.setItem('arkon.' + k, JSON.stringify(v)); } catch {} },
  tirar(k) { delete reserva[k]; try { localStorage.removeItem('arkon.' + k); } catch {} }
};

/* ---------- som ---------- */
let comSom = guarda.ler('som') !== false;
const VOL = { fogo: .7, faisca: .35, magia: .5 }, audios = {};
function tocar(n) { if (!comSom) return; const a = audios[n] ||= new Audio(`audio/${n}.mp3`); a.volume = VOL[n]; a.currentTime = 0; a.play().catch(() => 0); }
function mostrarSom() { $('som').lastChild.textContent = $('som-menu').textContent = comSom ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', comSom); }
$('som').onclick = $('som-menu').onclick = () => { comSom = !comSom; guarda.por('som', comSom); mostrarSom(); tocar('faisca'); };
mostrarSom();

/* ---------- menu do celular ---------- */
function menu(abre) { $('secoes').classList.toggle('aberto', abre); $('menu').setAttribute('aria-expanded', abre); $('menu').setAttribute('aria-label', abre ? 'Fechar o menu' : 'Abrir o menu'); }
$('menu').onclick = () => menu($('menu').getAttribute('aria-expanded') !== 'true');
$('secoes').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('pointerdown', e => { if (!e.target.closest('#topo')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

/* ---------- contas: guardadas no banco de dados do ARKON (Neon) ---------- */
const CONTAS = 'https://br-dry-glitter-bml0ajf7-conta.compute.c-18.us-east-1.aws.neon.tech/';
async function banco(rota, corpo, token) {
  let r; try { r = await fetch(CONTAS + rota, { method: 'POST', signal: AbortSignal.timeout?.(20000), headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: JSON.stringify(corpo || {}) }); }
  catch { throw new Error('sem_rede'); }
  const d = await r.json().catch(() => null);
  if (!r.ok) { const e = new Error(d?.erro || 'falhou'); e.status = r.status; throw e; }
  return d;
}
// "Continuar conectado" guarda a sessão no navegador; sem ele, ela some ao fechar a aba
const sessao = {
  ler() { try { return JSON.parse(sessionStorage.getItem('arkon.conta')) || guarda.ler('conta'); } catch { return guarda.ler('conta'); } },
  por(d, fica) { const s = { nome: d.nome, token: d.token, fica }; this.tirar(); if (fica) guarda.por('conta', s); else try { sessionStorage.setItem('arkon.conta', JSON.stringify(s)); } catch {} return s; },
  tirar() { guarda.tirar('conta'); try { sessionStorage.removeItem('arkon.conta'); } catch {} }
};
guarda.tirar('contas'); guarda.tirar('sessao');   // contas antigas, que só existiam neste navegador
let tela = 'entrar';   // entrar, criar, esqueci (pede o código) ou trocar (código e senha nova)
function modo(t) {
  tela = t; const criar = t === 'criar', trocar = t === 'trocar', nova = criar || trocar;
  $('aba-criar').setAttribute('aria-selected', criar); $('aba-entrar').setAttribute('aria-selected', !criar);
  $('batismo').hidden = $('nota').hidden = !criar; $('carta').hidden = !trocar; $('segredo').hidden = t === 'esqueci'; $('repete').hidden = !nova; $('fica').hidden = !(criar || t === 'entrar'); $('esqueci').hidden = t !== 'entrar';
  $('senha').autocomplete = nova ? 'new-password' : 'current-password'; $('rotulo-senha').textContent = trocar ? 'Senha nova' : 'Senha'; $('recado').textContent = ''; $('recado').className = '';
  $('enviar').textContent = { entrar: 'Entrar', criar: 'Criar conta', esqueci: 'Enviar código', trocar: 'Trocar senha' }[t];
}
const primeiro = () => $({ criar: 'nome', trocar: 'codigo' }[tela] || 'email');
const focar = () => { if (!toque) primeiro().focus(); };
$('aba-criar').onclick = () => { modo('criar'); focar(); }; $('aba-entrar').onclick = () => { modo('entrar'); focar(); }; $('esqueci').onclick = () => { modo('esqueci'); avisar('Digite o e-mail da conta. Mandamos um código para trocar a senha.'); focar(); };
$('olho').onclick = () => {
  const ver = $('senha').type === 'password'; $('senha').type = $('senha2').type = ver ? 'text' : 'password';
  $('olho').textContent = ver ? 'Ocultar' : 'Mostrar'; $('olho').setAttribute('aria-pressed', ver); $('olho').setAttribute('aria-label', ver ? 'Ocultar a senha' : 'Mostrar a senha');
};
function recusar(texto, campo) { $('recado').className = ''; $('recado').textContent = texto; campo?.focus(); return false; }
function avisar(texto) { $('recado').className = 'bom'; $('recado').textContent = texto; return false; }
async function autenticar() {
  const nome = $('nome').value.trim().replace(/\s+/g, ' '), email = $('email').value.trim().toLowerCase(), senha = $('senha').value, codigo = $('codigo').value.replace(/\D/g, '');
  if (tela === 'criar' && !/^[A-Za-zÀ-ÖØ-öø-ÿ0-9_ -]{3,14}$/.test(nome)) return recusar('O nome precisa ter de 3 a 14 letras ou números.', $('nome'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return recusar('Digite um e-mail válido.', $('email'));
  if (tela === 'esqueci') { await banco('esqueci', { email }); $('codigo').value = $('senha').value = $('senha2').value = ''; modo('trocar'); focar(); return avisar('Se esse e-mail tiver conta, o código chega em instantes. Veja também o spam.'); }
  if (tela === 'trocar' && codigo.length !== 6) return recusar('Digite os 6 números do código que chegou no e-mail.', $('codigo'));
  if (!senha) return recusar('Digite a senha.', $('senha'));
  if (tela !== 'entrar') {
    if (senha.length < 8) return recusar('A senha precisa de pelo menos 8 caracteres.', $('senha'));
    if (senha !== $('senha2').value) return recusar('As duas senhas estão diferentes.', $('senha2'));
  }
  if (tela === 'criar') return banco('criar', { nome, email, senha });
  if (tela === 'trocar') await banco('trocar', { email, codigo, senha });
  return banco('entrar', { email, senha });
}
const ERROS = {
  sem_rede: ['Sem conexão com o servidor de contas. Confira a internet e tente de novo.'], errado: ['E-mail ou senha errados. Tente de novo.', 'senha'],
  nome_usado: ['Esse nome já tem dono. Escolha outro.', 'nome'], nome_invalido: ['O nome precisa ter de 3 a 14 letras ou números.', 'nome'],
  email_usado: ['Esse e-mail já tem conta. Use Entrar.', 'email'], email_invalido: ['Esse e-mail não foi aceito. Confira se está certo.', 'email'],
  senha_curta: ['A senha precisa de pelo menos 8 caracteres.', 'senha'], codigo_errado: ['Código errado ou vencido. Confira os números ou peça outro.', 'codigo'],
  muitas_tentativas: ['Muitas tentativas seguidas. Espere alguns minutos.'], bloqueada: ['Esta conta está bloqueada.']
};
const abrirAcesso = t => { modo(t); menu(false); $('acesso').showModal(); if (toque) document.activeElement?.blur(); else primeiro().focus(); };
$('ir-entrar').onclick = () => abrirAcesso('entrar'); $('ir-criar').onclick = () => abrirAcesso('criar');
$('fechar').onclick = () => $('acesso').close();
$('acesso').onclick = e => { if (e.target === $('acesso')) $('acesso').close(); };
$('acesso').onclose = () => { $('senha').value = $('senha2').value = $('codigo').value = ''; };
function mostrarConta(nome) {
  $('ir-entrar').hidden = $('ir-criar').hidden = !!nome; $('quem').hidden = $('sair').hidden = $('sair-menu').hidden = !nome; $('quem').textContent = nome || '';
}
let ocupado = false;
$('entrada').onsubmit = async e => {
  e.preventDefault(); if (ocupado) return; ocupado = true; $('recado').textContent = '';
  const rotulo = $('enviar').textContent; $('enviar').disabled = true; $('enviar').textContent = 'Aguarde...'; let d = false;
  try { d = await autenticar(); }
  catch (x) { const [texto, campo] = ERROS[x.message] || ['Não deu certo agora. Tente de novo em instantes.']; recusar(texto, campo && !$(campo).closest('[hidden]') ? $(campo) : null); }
  if ($('enviar').textContent === 'Aguarde...') $('enviar').textContent = rotulo;
  if (d) { mostrarConta(sessao.por(d, $('lembrar').checked).nome); $('acesso').close(); tocar('fogo'); cena?.faiscar($('quem'), 40, 1.3); cena?.faiscar($('logo-inicio'), 60, 1.8); }
  $('enviar').disabled = false;
  ocupado = false;
};
$('sair').onclick = $('sair-menu').onclick = () => { const s = sessao.ler(); sessao.tirar(); mostrarConta(''); menu(false); $('ir-entrar').focus(); if (s) banco('sair', {}, s.token).catch(() => 0); };
{
  const s = sessao.ler(); mostrarConta(s?.nome);
  // confere a sessão com o banco; se não valer mais, volta para Entrar (sem internet, continua como está)
  if (s) banco('sessao', {}, s.token).then(d => { if (sessao.ler()?.token === s.token) mostrarConta(sessao.por(d, s.fica).nome); }, e => { if (e.status === 401 && sessao.ler()?.token === s.token) { sessao.tirar(); mostrarConta(''); } });
}

/* ---------- vídeo de entrada: o site começa por ele ---------- */
const clarao = () => { const c = $('clarao'); c.classList.remove('vai'); void c.offsetWidth; c.classList.add('vai'); return espera(calmo ? 0 : 330); };
let fimFilme = null;
// em pé, o celular recebe a versão vertical do vídeo
const versao = () => matchMedia('(orientation:portrait) and (max-width:900px)').matches ? 'video/abertura-em-pe.mp4' : 'video/abertura.mp4';
function passarFilme() {
  const c = $('cinema'), v = $('filme'), volta = document.activeElement; c.hidden = false; document.body.classList.add('preso'); $('trailer').pause(); menu(false);
  if (v.getAttribute('src') !== versao()) v.src = versao();
  v.currentTime = 0; v.muted = !comSom; $('ligar').hidden = true;
  // os navegadores só deixam sair som depois de um toque na página: sem ele, o vídeo começa mudo e mostra o botão
  v.play().catch(() => { v.muted = true; $('ligar').hidden = !comSom; return v.play(); }).catch(() => { $('ligar').hidden = false; });
  if (!toque) $('pular').focus({ preventScroll: true });
  return new Promise(ok => {
    let feito = false;
    fimFilme = async () => {
      if (feito) return; feito = true; fimFilme = null;
      await clarao(); v.pause(); c.hidden = true; cena?.mostrar(true); document.body.classList.remove('preso');
      if (volta?.isConnected && volta !== document.body) volta.focus({ preventScroll: true });
      chegar(); ok();
    };
  });
}
function chegar() {   // a logo bate no lugar
  if (scrollY > innerHeight * .5) return;
  const l = $('logo-inicio'); l.classList.remove('bate'); void l.offsetWidth; l.classList.add('bate');
  setTimeout(() => { cena?.tremer(1); cena?.faiscar(l, 90, 2.4); }, calmo ? 0 : 700);
}
// virou o celular durante o vídeo: troca de versão no mesmo ponto
matchMedia('(orientation:portrait)').addEventListener('change', () => {
  const v = $('filme'); if ($('cinema').hidden || v.getAttribute('src') === versao()) return;
  const t = v.currentTime; v.src = versao(); v.addEventListener('loadedmetadata', () => { v.currentTime = t; v.play().catch(() => { v.muted = true; $('ligar').hidden = !comSom; v.play().catch(() => 0); }); }, { once: true });
});
function ligarSom() {   // recomeça com som se ainda estiver no começo
  const v = $('filme'); if ($('ligar').hidden) return false;
  v.muted = false; if (v.currentTime < 12) v.currentTime = 0; $('ligar').hidden = true; v.play().catch(() => { v.muted = true; $('ligar').hidden = false; }); return true;
}
$('cinema').onclick = e => { if (!e.target.closest('#pular')) ligarSom(); };
$('filme').onended = $('filme').onerror = $('pular').onclick = () => fimFilme?.();
addEventListener('keydown', e => { if ($('cinema').hidden) return; if (e.key === 'Escape') fimFilme?.(); else if (e.key !== 'Tab' && document.activeElement !== $('pular')) ligarSom(); });
$('rever').onclick = () => passarFilme();
for (const b of [$('jogar2'), $('jogar3')]) {
  const apaga = () => cena?.queimar(b, 0, 6);
  b.addEventListener('pointerenter', () => { cena?.queimar(b, .5, 6); tocar('faisca'); }); b.addEventListener('pointerleave', apaga); b.addEventListener('blur', apaga);
}

/* ---------- guerreiro em 360 graus ---------- */
let olheiro = null;
const folhas = {}, giro = $('giro'), gx = giro.getContext('2d');
let traje = 'capa', vista = 0, giraSo = !calmo, pegou = null, velo = 0;
$('trajes').innerHTML = TRAJES.map(([id, n, a, d]) => `<button type="button" data-t="${id}">${n}<small>Ataque ${a} &nbsp; Defesa ${d}</small></button>`).join('');
$('pecas').innerHTML = ITENS.map(([id, n, v]) => `<li><img src="img/itens/${id}.webp" alt="" width="128" height="128" loading="lazy"><b>${n}</b>${v}</li>`).join('');
function vestir(t) {
  traje = t; const nivel = TRAJES.findIndex(x => x[0] === t);
  for (const b of $('trajes').children) b.setAttribute('aria-pressed', b.dataset.t === t);
  [...$('pecas').children].forEach((li, i) => li.classList.toggle('fora', ITENS[i][3] > nivel)); if (olheiro) carregarGiro(t); desenharGiro();
}
$('trajes').onclick = e => { const b = e.target.closest('button'); if (b) { vestir(b.dataset.t); tocar('magia'); } };
function carregarGiro(t) { if (folhas[t]) return; const i = folhas[t] = new Image(); i.onload = desenharGiro; i.src = `img/giro/${t}.webp`; }   // cada traje só é baixado quando aparece
function desenharGiro() {
  const f = folhas[traje]; if (!f?.complete || !f.naturalWidth) return;
  const i = ((Math.round(vista) % 36) + 36) % 36; gx.clearRect(0, 0, 472, 467); gx.drawImage(f, i % 6 * 472, Math.floor(i / 6) * 467, 472, 467, 0, 0, 472, 467);
}
const palco = $('palco');
palco.addEventListener('pointerdown', e => { pegou = [e.clientX, vista]; giraSo = false; velo = 0; palco.setPointerCapture(e.pointerId); });
palco.addEventListener('pointermove', e => { if (!pegou) return; const n = pegou[1] - (e.clientX - pegou[0]) / 13; velo = n - vista; vista = n; desenharGiro(); });
for (const ev of ['pointerup', 'pointercancel']) palco.addEventListener(ev, () => { pegou = null; });
palco.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); giraSo = false; vista += e.key === 'ArrowLeft' ? 1 : -1; desenharGiro(); } });
vestir('capa');

/* ---------- criaturas ---------- */
$('feras').innerHTML = FERAS.map((f, i) => `<button type="button" data-i="${i}" aria-label="${f.nome}: ver o ataque"><canvas width="${f.corte[2] * 2}" height="${f.corte[3] * 2}" style="--l:${Math.round(f.corte[2] * (f.id === 'golem' ? 1.9 : 1.5))}px"></canvas><b>${f.nome}</b>${f.dado}</button>`).join('');
FERAS.forEach((f, i) => { f.el = $('feras').children[i]; f.g = f.el.firstChild.getContext('2d'); f.g.imageSmoothingQuality = 'high'; f.img = new Image(); f.img.onload = () => pintarFera(f); f.img.src = `img/criaturas/${f.id}.webp`; f.t = i * .7; f.ataque = -1; f.el.onclick = () => { f.ataque = 0; if (calmo) { f.ataque = .45; pintarFera(f); f.ataque = -1; } }; f.el.addEventListener('pointerenter', () => { if (f.ataque < 0 && !calmo) f.ataque = 0; }); });
function pintarFera(f) {
  if (!f.img.complete || !f.img.naturalWidth) return;
  let l = Math.floor(f.t / 3.2) % 2, q = Math.floor(f.t * (l ? 8 : 5)) % f.linhas[l];
  if (f.ataque >= 0) { l = 2; q = Math.min(f.linhas[2] - 1, Math.floor(f.ataque * 9)); }
  const [x, y, w, h] = f.corte; f.g.clearRect(0, 0, w * 2, h * 2); f.g.drawImage(f.img, q * f.w + x, l * f.h + y, w, h, 0, 0, w * 2, h * 2);
}
$('poderes').innerHTML = PODERES.map(([id, n, d, k]) => `<li><img src="img/itens/${id}.webp" alt="" width="54" height="54" loading="lazy"><span><b>${n}</b>${d}</span><kbd>${k}</kbd></li>`).join('');

/* ---------- vila, base e teclas ---------- */
$('gente').innerHTML = GENTE.map(([id, n], i) => `<button type="button" data-i="${i}"><img src="img/moradores/${id}.webp" alt="" width="240" height="240" loading="lazy"><b>${n}</b></button>`).join('');
function falar(i) {
  const [id, n, p, f] = GENTE[i]; $('fala-foto').src = `img/moradores/${id}.webp`; $('fala-foto').alt = `Retrato de ${n}`; $('fala-nome').textContent = n; $('fala-prof').textContent = p; $('fala-texto').textContent = f;
  [...$('gente').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
$('gente').onclick = e => { const b = e.target.closest('button'); if (b) falar(+b.dataset.i); };
falar(0);
$('ruas').innerHTML = RUAS.map(([n, k]) => `<img src="img/vila/${n}.webp" alt="" loading="lazy" style="height:${k * 100}%">`).join('');
$('materiais').innerHTML = MATERIAIS.map(([id, n]) => `<li><img src="img/itens/${id}.webp" alt="" width="96" height="96" loading="lazy">${n}</li>`).join('');
$('terrenos').innerHTML = TERRENOS.map(([n, p]) => `<li>${n}<b>${p} BETA COIN</b></li>`).join('');
$('teclas').insertAdjacentHTML('beforeend', TECLAS.map(([k, n]) => `<div><kbd>${k}</kbd>${n}</div>`).join(''));

/* ---------- trailer com cenas ---------- */
$('cenas').innerHTML = CENAS.map(([n, s]) => `<button type="button" data-s="${s}">${n}</button>`).join('');
$('cenas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = $('trailer'), ir = () => { v.currentTime = +b.dataset.s + .05; v.play().catch(() => 0); }; if (v.readyState) ir(); else { v.addEventListener('loadedmetadata', ir, { once: true }); v.load(); } };
$('trailer').ontimeupdate = () => { const t = $('trailer').currentTime; let k = 0; CENAS.forEach((c, i) => { if (t >= c[1]) k = i; }); [...$('cenas').children].forEach((b, i) => b.setAttribute('aria-current', i === k && t > 0)); };

/* ---------- só anima o que está na tela ---------- */
const naTela = new Set(); let rodando = false, ult = 0;
function vigiar() {
  if (olheiro) return;
  olheiro = new IntersectionObserver(es => es.forEach(e => {
    e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target);
    if (e.target.tagName === 'VIDEO') { if (e.isIntersecting && !calmo) e.target.play().catch(() => 0); else e.target.pause(); }
    else if (e.target === palco) { if (e.isIntersecting) carregarGiro(traje); }
    else if (e.target.id === 'inicio' || e.target.id === 'baixar') cena?.mostrar(naTela.has($('inicio')) || naTela.has($('baixar')));
  }), { rootMargin: '200px 0px' });
  for (const v of document.querySelectorAll('.clipe')) { if (calmo) v.controls = true; olheiro.observe(v); }
  for (const el of [$('inicio'), $('baixar'), palco, $('feras')]) olheiro.observe(el);
  if (!rodando && !calmo) { rodando = true; requestAnimationFrame(laco); }
}
function laco(agora) {
  requestAnimationFrame(laco); const dt = Math.min(.05, (agora - ult) / 1000 || 0); ult = agora;
  if (naTela.has(palco) && !pegou) { if (giraSo) vista += dt * 5; else if (Math.abs(velo) > .02) { vista += velo; velo *= .93; } else velo = 0; if (giraSo || velo) desenharGiro(); }
  if (naTela.has($('feras'))) for (const f of FERAS) { f.t += dt; if (f.ataque >= 0 && (f.ataque += dt) * 9 > f.linhas[2]) f.ataque = -1; pintarFera(f); }
}

/* ---------- no celular: mandar o link para o computador ---------- */
if (toque && !/Windows/.test(navigator.userAgent)) {
  $('celular').hidden = false; const link = location.protocol.startsWith('http') ? location.href.split('#')[0] : $('jogar3').href;
  $('mandar').onclick = async () => {
    try { if (navigator.share) { await navigator.share({ title: 'ARKON', url: link }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(link); $('mandar').textContent = 'Link copiado'; } catch { $('mandar').textContent = link; }
  };
}

if (toque) $('gesto').textContent = 'Toque';
/* ---------- começo ---------- */
vigiar();
if (calmo) { $('cinema').hidden = true; document.body.classList.remove('preso'); } else passarFilme();
}
