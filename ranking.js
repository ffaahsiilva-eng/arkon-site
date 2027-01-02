// Ranking ao vivo: guildas por pontos de batalha e jogadores por eventos vencidos, abates e tempo no jogo. Os números vêm do servidor do jogo.
{
const $ = id => document.getElementById(id), RANK = 'https://br-dry-glitter-bml0ajf7-rank.compute.c-18.us-east-1.aws.neon.tech/';
const CORES = ['#e04a3a', '#f2c465', '#4fae4a', '#3a8ae0', '#a45ce8', '#e87a2a', '#4fd0d8', '#e86aa8', '#d8d4c8', '#5a5a68'];
const LOGO = [null, '#14111a', '#f7f2e4', '#8a8a96', '#d8342c', '#e87a2a', '#f2c434', '#46a83c', '#3a86e0', '#8a4ad0', '#e86aa8', '#7a4a24', '#c99a46'];
const TERRAS = { mundo: 'Colina do Estandarte', gelo: 'Passo da Geada', deserto: 'Oásis dos Reis', mar: 'Enseada Funda', cinzas: 'Garganta de Brasa', celeste: 'Trono das Nuvens', campos: 'Campina Real', ermas: 'Marco dos Ossos' };
const PECAS = { asas_dragao: 'Asas do Dragão Sombrio', asas_demonio: 'Asas do Demônio', cajado_arcano: 'Cajado Arcano', cajado_vida: 'Cajado da Vida', escudo_aco: 'Escudo de Aço Rúnico', espada_draco: 'Espada do Dragão Sombrio', capa_leao: 'Capa Real dos Leões Dourados', capa_urso: 'Capa do Urso Ancestral', espada_eclipse: 'Montante do Eclipse', traje_sombrio: 'Traje Sombrio', espada: 'Espada de Ferro', escudo: 'Escudo de Bronze', anel: 'Anel de Ouro', montaria_alazao: 'Cavalo alazão', montaria_negro: 'Cavalo negro' };
const TIPOS = { elmo: 'Elmo', peito: 'Peitoral', luvas: 'Manoplas', calca: 'Calças', botas: 'Botas' }, CONJ = { leao: 'do Leão', draco: 'do Dragão Ancestral', eclipse: 'do Eclipse' }, ICONES = new Set([...Object.keys(PECAS), ...Object.keys(TIPOS).flatMap(t => Object.keys(CONJ).map(c => t + '_' + c))]);
const nomePeca = id => PECAS[id] || `${TIPOS[id.split('_')[0]]} ${CONJ[id.split('_')[1]]}`;
const n = v => Number(v || 0).toLocaleString('pt-BR'), plural = (v, um, varios) => `${n(v)} ${v === 1 ? um : varios}`;
// nada que venha de fora vira HTML: só texto
function el(tag, o = {}, ...filhos) { const e = document.createElement(tag); for (const [k, v] of Object.entries(o)) k in e && k !== 'style' ? e[k] = v : e.setAttribute(k, v); e.append(...filhos.filter(x => x != null)); return e; }
const img = (src, o) => el('img', { src, alt: '', loading: 'lazy', ...o });

// a logo que a guilda desenhou no jogo: 16 x 16 quadrados. Sem logo, a bandeira com a sigla
function brasao(g, tam = 192) {
  const c = el('canvas', { className: 'brasao', width: tam, height: tam }), x = c.getContext('2d'), q = tam / 16, cor = CORES[g?.cor] || CORES[9];
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', g ? `Logo da guilda ${g.nome}` : 'Sem guilda');
  if (!g) return c;
  if (g.logo) [...g.logo].forEach((l, i) => { const k = LOGO['0123456789abc'.indexOf(l)]; if (k) { x.fillStyle = k; x.fillRect(i % 16 * q, (i >> 4) * q, q, q); } });
  else { x.fillStyle = cor; x.beginPath(); x.moveTo(q * 2, q * 2); x.lineTo(q * 14, q * 2); x.lineTo(q * 14, q * 11); x.lineTo(q * 8, q * 14); x.lineTo(q * 2, q * 11); x.fill(); x.fillStyle = '#fff'; x.font = `700 ${q * (g.sigla.length > 3 ? 3.7 : 4.6)}px Cinzel,serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(g.sigla, q * 8, q * 7.2); }
  return c;
}

let dados = null, escolhido = null, tudo = false, aba = 'guildas'; const listas = {};
const tempo = m => { m = m || 0; const h = Math.floor(m / 60); return h >= 100 ? n(h) + ' h' : h ? `${h} h ${m % 60} min` : `${m} min`; };
const jogando = j => j.agora && Date.now() / 1000 - dados.quando < 1200;   // aviso velho não conta: o servidor pode ter desligado
function pintarGuildas(gs) {
  const tres = [0, 1, 2].map(i => {
    const g = gs[i], li = el('li', { className: g ? '' : 'vaga' }), d = el('div', {}, el('span', { className: 'lugar', textContent: i + 1 + 'º' }), brasao(g));
    if (g) {
      li.style.setProperty('--c', CORES[g.cor]);
      d.append(el('span', { className: 'guilda' }, el('span', { className: 'sigla', textContent: `[${g.sigla}] ` }), g.nome), el('span', { className: 'pontos' }, n(g.pontos), el('small', { textContent: g.pontos === 1 ? 'ponto de batalha' : 'pontos de batalha' })),
        el('span', { className: 'dados' }, `${plural(g.membros, 'membro', 'membros')}, ${plural(g.abates, 'abate', 'abates')}`, el('br'), g.lider ? `Líder: ${g.lider}` : ''));
      if (g.terras.length) d.append(el('span', { className: 'dados', textContent: 'Domina ' + g.terras.map(t => TERRAS[t] || t).join(', ') }));
    } else d.append(el('span', { className: 'guilda', textContent: 'Lugar vago' }), el('span', { className: 'dados', textContent: 'Funde a sua guilda e tome este posto.' }));
    li.append(el('div', { className: 'pano' }, d)); return li;
  });
  $('podio').replaceChildren(...tres);
  $('outras').hidden = gs.length < 4;
  $('outras').replaceChildren(...gs.slice(3, 20).map((g, i) => el('li', {}, el('strong', { textContent: i + 4 }), brasao(g, 64), el('div', {}, el('b', { textContent: `[${g.sigla}] ${g.nome}` }), el('br'), el('span', { textContent: `${g.lider ? `Líder: ${g.lider}, ` : ''}${plural(g.membros, 'membro', 'membros')}` })), el('strong', { textContent: n(g.pontos) }))));
}
const classe = j => ({ mago: 'mago', elfo: 'elfo' }[j.visual[12]] || 'guerreiro'), NOMES = { guerreiro: 'Guerreiro', mago: 'Mago', elfo: 'Elfo' };
function visualDe(j) {      // qual retrato combina com o que ele veste
  if (j.visual[4] === 'traje_sombrio') return 'traje';
  const c = (j.visual[4] || '').split('_')[1]; return CONJ[c] ? `${classe(j)}-${c}-${j.visual[1] ? 1 : 0}` : `${classe(j)}--0`;
}
const coroa = () => img('img/coroa.webp', { className: 'coroa', title: 'Administrador', alt: 'Administrador', width: 144, height: 94 });
const guildaDe = j => dados.guildas.find(g => g.nome === j.guilda);
function pintarJogadores() {
  const js = listas.assassinos = dados.jogadores.filter(j => j.abates > 0).sort((a, b) => b.abates - a.abates || a.mortes - b.mortes), vazio = !js.length; $('vazio-fila').hidden = !vazio; $('fila').hidden = vazio; $('mais').hidden = tudo || js.length <= 10;
  if (vazio) {
    $('vazio-fila').replaceChildren(el('h3', { textContent: 'O primeiro nome ainda não foi escrito' }), el('p', { textContent: 'Chame alguém para um duelo, entre no Ringue de Batalha ou declare guerra com a sua guilda. A primeira vitória abre a lista.' }));
    return;
  }
  $('fila').replaceChildren(...js.slice(0, tudo ? 100 : 10).map((j, i) => {
    const g = guildaDe(j), b = el('button', { type: 'button', 'data-j': j.nome, onclick: () => escolher(j, true) }, el('span', { className: 'n', textContent: i + 1 }), img(`img/rosto/${visualDe(j)}.webp`, { className: 'rosto', width: 120, height: 120 }),
      el('span', { className: 'q' }, el('b', {}, el('span', { textContent: j.nome }), j.adm ? coroa() : null), el('small', {}, `${NOMES[classe(j)]} nível ${n(j.nivel)}`), g ? el('small', {}, brasao(g, 32), g.nome) : null), el('span', { className: 'k' }, n(j.abates), el('small', { textContent: j.abates === 1 ? 'abate' : 'abates' })));
    return el('li', {}, b);
  }));
}
// o perfil ao lado mostra alguém da lista aberta
function mostrarPerfil() {
  const js = listas[aba] || []; if (js.length) return escolher(js.find(j => j.nome === escolhido) || js[0]);
  $('perfil').firstElementChild.replaceChildren(el('div', { className: 'palco' }, img('img/perfil/guerreiro-eclipse-1.webp', { className: 'sombra', width: 360, height: 560 })), el('div', { className: 'vazio' }, el('h3', { textContent: 'Quem será o primeiro?', style: 'justify-content:center' }), el('p', { textContent: 'O perfil do líder aparece aqui, com a armadura que ele estiver usando.' })));
}
function escolher(j, rolar) {
  const i = (listas[aba] || []).indexOf(j), g = guildaDe(j); escolhido = j.nome; for (const b of document.querySelectorAll('#pessoas [data-j]')) b.setAttribute('aria-pressed', b.dataset.j === j.nome);
  const palco = el('div', { className: 'palco' }, img(`img/perfil/${visualDe(j)}.webp`, { width: 360, height: 560, alt: `${NOMES[classe(j)]} ${j.nome}`, loading: 'eager' }), i < 0 ? null : el('span', { className: 'medalha', textContent: i + 1 + 'º' })); if (g) palco.append(brasao(g));
  const usa = j.visual.slice(0, 12).filter(x => ICONES.has(x)), ul = el('ul', { 'aria-label': 'Equipamento' }, ...Array.from({ length: Math.max(6, Math.ceil(usa.length / 6) * 6) }, (_, k) => usa[k] ? el('li', { title: nomePeca(usa[k]) }, img(`img/itens/${usa[k]}.webp`, { alt: nomePeca(usa[k]), width: 128, height: 128 })) : el('li')));
  const num = (t, v) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: v }));
  $('perfil').firstElementChild.replaceChildren(palco, el('div', { className: 'ficha' }, el('h3', {}, j.nome, j.adm ? coroa() : null), el('p', { className: 'sub', textContent: `${NOMES[classe(j)]} nível ${n(j.nivel)}` + (g ? `, da guilda ${g.nome}` : ', sem guilda') }),
    el('dl', {}, num('Abates', n(j.abates)), num('Mortes', n(j.mortes)), num('Eventos vencidos', n(j.vitorias)), num('Tempo online', tempo(j.online))), ul, j.luta ? el('p', { className: 'sub', style: 'margin-top:10px;font-size:15px', textContent: 'Último abate ' + faz(j.luta) }) : null));
  if (rolar && innerWidth <= 900) $('perfil').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
// melhores jogadores: quem mais venceu eventos dos administradores. O campeão de corpo inteiro, os outros em lista
const EVENTOS = { vila: 'Defesa da vila', mina: 'Mina perdida', mundial: 'Criatura lendária', ruinas: 'Ruínas secretas', caravana: 'Caravana em viagem', fenda: 'Fenda desconhecida' };
const doEvento = j => { const e = EVENTOS[j.evento] || (j.evento || '').replace(/^(o|a|um|uma) /i, ''); return (e ? e + ', ' : 'Última vitória ') + faz(j.venceu); };
function pintarMelhores() {
  const js = listas.melhores = dados.jogadores.filter(j => j.vitorias > 0 && !j.outro).sort((a, b) => b.vitorias - a.vitorias || a.venceu - b.venceu).slice(0, 10), v = j => j.vitorias === 1 ? 'evento vencido' : 'eventos vencidos';
  $('vazio-melhores').hidden = js.length > 0; $('campeoes').hidden = !js.length; $('seguidores').hidden = js.length < 2;
  const quem = j => el('b', {}, el('span', { textContent: j.nome }), j.adm ? coroa() : null), c = js[0];
  $('campeao').replaceChildren(...(c ? [el('button', { type: 'button', className: 'ouro', 'data-j': c.nome, onclick: () => escolher(c, true) }, el('span', { className: 'cena' }, img(`img/perfil/${visualDe(c)}.webp`, { width: 360, height: 560 }), el('span', { className: 'medalha', textContent: '1º' })),
    el('span', { className: 'q' }, quem(c), el('strong', {}, `${n(c.vitorias)} ${v(c)}`), el('small', { textContent: `${NOMES[classe(c)]} nível ${n(c.nivel)}${c.guilda ? ', da guilda ' + c.guilda : ''}` }), el('small', { textContent: doEvento(c) })))] : []));
  $('seguidores').replaceChildren(...js.slice(1).map((j, i) => el('li', {}, el('button', { type: 'button', 'data-j': j.nome, onclick: () => escolher(j, true) }, el('span', { className: 'n', textContent: i + 2 }), img(`img/rosto/${visualDe(j)}.webp`, { className: 'rosto', width: 120, height: 120 }), el('span', { className: 'q' }, quem(j), el('small', { textContent: doEvento(j) })), el('span', { className: 'k' }, n(j.vitorias), el('small', { textContent: j.vitorias === 1 ? 'vitória' : 'vitórias' }))))));
}
// quem passou mais tempo no jogo: os três primeiros de corpo inteiro, os outros em lista
function pintarTempo() {
  const js = listas.tempo = dados.jogadores.filter(j => j.online > 0 && !j.outro).sort((a, b) => b.online - a.online || (a.nome < b.nome ? -1 : 1)).slice(0, 10);
  $('vazio-tempo').hidden = js.length > 0; $('veteranos').hidden = !js.length; $('vigilia').hidden = js.length < 4;
  const quem = j => el('b', {}, el('span', { textContent: j.nome }), j.adm ? coroa() : null), sinal = j => jogando(j) ? el('small', { className: 'agora', textContent: 'Jogando agora' }) : null;
  $('veteranos').replaceChildren(...js.slice(0, 3).map((j, i) => el('li', {}, el('button', { type: 'button', className: 'ouro', 'data-j': j.nome, onclick: () => escolher(j, true) }, el('span', { className: 'cena' }, img(`img/perfil/${visualDe(j)}.webp`, { width: 360, height: 560 }), el('span', { className: 'medalha', textContent: i + 1 + 'º' })),
    el('span', { className: 'q' }, quem(j), el('strong', { textContent: tempo(j.online) }), el('small', { textContent: `${NOMES[classe(j)]} nível ${n(j.nivel)}` }), sinal(j))))));
  $('vigilia').replaceChildren(...js.slice(3).map((j, i) => el('li', {}, el('button', { type: 'button', 'data-j': j.nome, onclick: () => escolher(j, true) }, el('span', { className: 'n', textContent: i + 4 }), img(`img/rosto/${visualDe(j)}.webp`, { className: 'rosto', width: 120, height: 120 }), el('span', { className: 'q' }, quem(j), el('small', { textContent: `${NOMES[classe(j)]} nível ${n(j.nivel)}` }), sinal(j)), el('span', { className: 'k', textContent: tempo(j.online) })))));
}
$('mais').onclick = () => { tudo = true; pintarJogadores(); mostrarPerfil(); };
// as abas: guildas ocupa a largura toda; as outras três dividem a tela com o perfil
const abas = [...$('quadros').children], ABAS = abas.map(b => b.getAttribute('aria-controls'));
function abrir(i, foco) {
  aba = ABAS[i]; abas.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; $(ABAS[k]).hidden = k !== i; });
  $('pessoas').hidden = aba === 'guildas'; if (foco) abas[i].focus(); $('quadros').scrollTo({ left: abas[i].offsetLeft - $('quadros').offsetLeft - 24, behavior: 'smooth' }); if (aba !== 'guildas') mostrarPerfil();
}
abas.forEach((b, i) => { b.onclick = () => abrir(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); abrir((i + d + abas.length) % abas.length, true); } }; });
function faz(s) {
  const m = Math.max(0, (Date.now() / 1000 - s) / 60); if (m < 1.5) return 'agora há pouco';
  if (m < 60) return `há ${Math.round(m)} minutos`; const h = m / 60; if (h < 24) return `há ${plural(Math.round(h), 'hora', 'horas')}`; return `há ${plural(Math.round(h / 24), 'dia', 'dias')}`;
}
let indo = false;
async function buscar() {
  if (indo) return; indo = true;
  try {
    const r = await fetch(RANK, { signal: AbortSignal.timeout?.(20000) }); if (!r.ok) throw 0;
    const d = await r.json(), mudou = JSON.stringify(d) !== JSON.stringify(dados); dados = d;
    if (mudou) { pintarGuildas(d.guildas); pintarJogadores(); pintarMelhores(); pintarTempo(); mostrarPerfil(); }
    $('frescor').textContent = d.quando ? `Direto do servidor do jogo. Última mudança ${faz(d.quando)}.` : 'Direto do servidor do jogo.';
  } catch {
    if (!dados) { dados = { guildas: [], jogadores: [] }; pintarGuildas([]); pintarJogadores(); pintarMelhores(); pintarTempo(); mostrarPerfil(); dados = null; }
    $('frescor').replaceChildren('O ranking não respondeu agora. ', el('button', { type: 'button', textContent: 'Tentar de novo', onclick: buscar }));
  }
  indo = false;
}
// só busca quando o ranking está perto da tela, e de novo a cada minuto
let perto = false, relogio = 0;
new IntersectionObserver(es => { perto = es.some(e => e.isIntersecting); clearInterval(relogio); if (perto) { buscar(); relogio = setInterval(() => { if (!document.hidden) buscar(); }, 60000); } }, { rootMargin: '900px 0px' }).observe($('ranking'));
}
