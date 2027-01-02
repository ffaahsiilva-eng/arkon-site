// Comportamento do site do Orion Gates: abertura, contas, clipes do jogo, personagem em 360 graus e downloads.
{
const $ = id => document.getElementById(id);
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const toque = matchMedia('(pointer:coarse)').matches;   // celular ou tablet
const espera = ms => new Promise(r => setTimeout(r, ms));
const V = '?v=2';   // muda quando os vídeos mudam, para ninguém ver o antigo

/* ---------- dados do jogo ---------- */
const CLASSES = {
  guerreiro: { nome: 'Guerreiro', sobre: 'Luta de perto, com espada e escudo. Aguenta golpes, abre espaço no meio dos inimigos e solta fogo e gelo.', roupas: [['viajante', 'Roupa de viagem'], ['leao', 'Leão'], ['draco', 'Dragão Ancestral'], ['eclipse', 'Eclipse']],
    magias: [['bola_fogo', 'Bola de fogo', 'Nível 1'], ['giro', 'Giro de aço', 'Nível 4, acerta em volta'], ['nevasca', 'Nova de gelo', 'Nível 10, deixa lento'], ['laminas', 'Lâminas Giratórias', 'Nível 18'], ['cura', 'Cura', 'Nível 1, recupera vida'], ['inferno', 'Estrela Infernal', 'Nível 50']] },
  mago: { nome: 'Mago', sobre: 'Domina a magia de longe com o cajado: orbes, raios, gelo e fogo. Cura a si mesmo e se protege com barreiras.', roupas: [['mago', 'Manto arcano']],
    magias: [['orbe', 'Orbe Arcano', 'Nível 1'], ['raio', 'Corrente de Raios', 'Nível 5, pula entre inimigos'], ['prisao', 'Prisão de Gelo', 'Nível 12, prende o grupo'], ['barreira', 'Barreira Arcana', 'Nível 15'], ['meteoro', 'Meteoro', 'Nível 30, 105 de dano'], ['inferno', 'Estrela Infernal', 'Nível 50']] },
  elfo: { nome: 'Elfo', sobre: 'Cura a si e aos companheiros com a força da floresta. Protege, renova e levanta quem caiu em batalha.', roupas: [['elfo', 'Filho do bosque']],
    magias: [['toque_vida', 'Toque da Vida', 'Nível 1, cura o mais perto'], ['bencao', 'Bênção do Bosque', 'Nível 4, cura no círculo'], ['espinhos', 'Raízes Espinhosas', 'Nível 12, prende e fere'], ['casca', 'Casca de Carvalho', 'Nível 15, protege todos'], ['arvore', 'Árvore da Vida', 'Nível 25'], ['sopro', 'Sopro da Vida', 'Nível 45, levanta os caídos']] } };
const PECAS = [['elmo_draco', 'p_capacete', 'Brado do Elmo', 'Fere em volta, empurra e deixa os monstros lentos.'], ['peito_eclipse', 'p_peitoral', 'Couraça Viva', 'Placas de luz apanham no lugar da vida.'], ['luvas_eclipse', 'p_luvas', 'Punho Sísmico', 'Levanta uma fileira de rochas à frente.'], ['calca_draco', 'p_calcas', 'Pisão Trovejante', 'Abre raios pelo chão em volta.'], ['botas_eclipse', 'p_botas', 'Passo do Vento', 'Avança cortando quem estiver no caminho.'],
  ['espada_draco', 'p_arma', 'Chuva de Espadas', 'Espadas caem do céu onde você mira.'], ['escudo_aco', 'p_escudo', 'Escudo Voador', 'O escudo voa, bate em todos e volta.'], ['capa_urso', 'p_capa', 'Manto das Sombras', 'Um redemoinho puxa os monstros.'], ['asas_demonio', 'p_asa', 'Rajada de Penas', 'Três leques de penas em chamas.'], ['anel', 'p_anel', 'Anéis Solares', 'Seis sóis giram em volta de você.']];
// clipe, nome, mapa, nível para entrar, vida, como luta
const CHEFES = [['campos', 'chefe_floresta', 'Ancião da Floresta', 'Campos do Norte', 1, 1500, 'Prende quem corre com cipós, ergue raízes debaixo dos pés e cospe sementes que estouram.'],
  ['gelo', 'rei_inverno', 'Rei do Inverno', 'Vale Gelado', 5, 1400, 'Sopra gelo em leque, levanta fileiras de estacas e derruba pingentes do céu.'],
  ['deserto', 'farao', 'Faraó de Osso', 'Deserto de Âmbar', 12, 2300, 'Cada golpe da lâmina dele pesa. Bata e saia de perto antes do próximo.'],
  ['mar', 'colosso_mar', 'Colosso das Marés', 'Cidade Submersa', 22, 5200, 'Abre ondas que empurram o grupo, dispara um jato de água e faz o chão jorrar.'],
  ['cinzas', 'senhor_cinzas', 'Senhor das Cinzas', 'Fortaleza de Cinzas', 35, 5000, 'Lança três brasas de uma vez. Ficar parado é virar carvão.'],
  ['celeste', 'arauto', 'Arauto do Céu', 'Ruínas Celestes', 50, 7500, 'O último e o mais forte: três raios de luz seguidos, sem aviso.']];
const PASSOS = [['heroi', 'Escolha a classe', 'Guerreiro, Mago ou Elfo. Cada um luta do seu jeito, e dá para ter mais de um personagem na conta.'],
  ['vila', 'Fale com o Mestre Bran', 'Ele entrega a sua primeira arma e as primeiras missões. Os outros moradores também têm trabalho.'],
  ['coleta', 'Colete e fabrique', 'Corte árvores, quebre minério, pesque e plante. Leve tudo ao ferreiro e faça o seu equipamento.'],
  ['inventario', 'Vista o que conquistou', 'O que você equipa aparece no personagem, peça por peça, e cada peça traz um poder.'],
  ['obra', 'Erga a sua base', 'Compre um terreno e construa com madeira, pedra, ferro, ouro ou diamante.'],
  ['cavalo', 'Cavalgue com o seu grupo', 'Chame até quatro amigos, monte com a tecla T e sigam juntos para os chefes.']];
const TEMPOS = [[0, "Desafie", "Chegue perto do jogador e mande o convite."], [3.1, "Prontos", "Os dois tocam em Pronto. Sem isso, não começa."], [4.3, "Contagem", "Cinco segundos para se posicionar."], [9.3, "Lutem!", "Espada, poderes e esquiva. Vence quem ficar de pé."], [18.5, "Vitória", "Quem perdeu renasce em 3 segundos, sem perder nada. A guilda do vencedor soma 10 pontos."]];
const MAPAS = [['vila', 'Vila', 'nível 1', 'Colina do Estandarte'], ['campos', 'Campos do Norte', 'nível 1', 'Campina Real'], ['gelo', 'Vale Gelado', 'nível 5', 'Passo da Geada'], ['ermas', 'Terras Ermas', 'nível 5', 'Marco dos Ossos'], ['deserto', 'Deserto de Âmbar', 'nível 12', 'Oásis dos Reis'], ['mar', 'Cidade Submersa', 'nível 22', 'Enseada Funda'], ['cinzas', 'Fortaleza de Cinzas', 'nível 35', 'Garganta de Brasa'], ['celeste', 'Ruínas Celestes', 'nível 50', 'Trono das Nuvens'], ['ringue', 'Ringue de Batalha', 'PVP', '']];
const CAPITULOS = [["Portais", 0], ["Como se joga", 10], ["Chefes", 32], ["Duelos", 60], ["Jogar", 80]], DURA = 91;   // onde começa cada parte da abertura, em segundos
const GENTE = [['bran', 'Mestre Bran', 'Instrutor', 'Aqui você é o que você faz. Comece pelas armas.'], ['durgan', 'Durgan', 'Ferreiro', 'Ferro e carvão viram barra. Barra vira espada.'], ['selene', 'Aldric', 'Alquimista', 'As ervas curam, se você souber misturar.'],
  ['mirela', 'Mirela', 'Comerciante', 'Ferramenta boa poupa tempo.'], ['rosa', 'Rosa', 'Taverneira', 'Senta um pouco! O ensopado está quente.'], ['caio', 'Caio', 'Caçador', 'Javali não perdoa quem hesita.'],
  ['helena', 'Helena', 'Estábulo', 'Cavalo bem alimentado corre o mundo inteiro.'], ['vargo', 'Vargo', 'Viajante', 'Tenho um negócio discreto... interessado?'], ['otto', 'Otto', 'Equipamentos', 'Escudo e anel de qualidade, é aqui.'],
  ['ivo', 'Ivo', 'Carpinteiro', 'Com um terreno e um bom machado, qualquer um ergue a própria casa.'], ['dora', 'Dora', 'Alfaiate', 'Com couro e tecido eu visto a vila inteira.'], ['grum', 'Grum', 'Minerador', 'Prata e ouro só para quem já tem prática.'],
  ['tiao', 'Tião', 'Agricultor', 'Terra boa dá colheita o ano todo.'], ['nilo', 'Nilo', 'Pescador', 'Onde a água faz rodinha, tem peixe.'], ['lia', 'Lia', 'Armazém', 'Guardo suas coisas com cuidado.'],
  ['aldo', 'Aldo', 'Guarda', 'A vila é segura. Lá fora, os golens revidam.'], ['bia', 'Bia', 'Guarda', 'Cuidado na floresta à noite.'], ['zeca', 'Zeca', 'Morador', 'Dizem que há ouro depois do rio.']];
const TECLAS = [['Clique', 'Andar e atacar'], ['Botão direito', 'Soltar o poder'], ['F1 a F8', 'Escolher o poder'], ['Espaço', 'Esquiva'], ['V', 'Golpe comum'], ['Ctrl', 'Andar devagar'], ['E', 'Falar e coletar'], ['I', 'Inventário'], ['X', 'Loja'], ['M', 'Mapa'], ['B', 'Construir'], ['T', 'Montar no cavalo']];

/* ---------- cena do portal ---------- */
let cena = null;
try { cena = criarCena($('cena')); } catch (e) { console.warn('Cena parada:', e.message); }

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
function mostrarSom() { $('som').firstChild.textContent = $('som-menu').textContent = comSom ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', comSom); }
$('som').onclick = $('som-menu').onclick = () => { comSom = !comSom; guarda.por('som', comSom); mostrarSom(); tocar('faisca'); };
mostrarSom();

/* ---------- menu do celular ---------- */
function menu(abre) { $('secoes').classList.toggle('aberto', abre); $('menu').setAttribute('aria-expanded', abre); $('menu').setAttribute('aria-label', abre ? 'Fechar o menu' : 'Abrir o menu'); }
$('menu').onclick = () => menu($('menu').getAttribute('aria-expanded') !== 'true');
$('secoes').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('pointerdown', e => { if (!e.target.closest('#topo')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

/* ---------- contas: guardadas no banco de dados do jogo (Neon) ---------- */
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
  if (d) { mostrarConta(sessao.por(d, $('lembrar').checked).nome); $('acesso').close(); tocar('fogo'); cena?.faiscar($('logo-inicio'), 60, 1.8); }
  $('enviar').disabled = false;
  ocupado = false;
};
$('sair').onclick = $('sair-menu').onclick = () => { const s = sessao.ler(); sessao.tirar(); mostrarConta(''); menu(false); $('ir-entrar').focus(); if (s) banco('sair', {}, s.token).catch(() => 0); };
{
  const s = sessao.ler(); mostrarConta(s?.nome);
  // confere a sessão com o banco; se não valer mais, volta para Entrar (sem internet, continua como está)
  if (s) banco('sessao', {}, s.token).then(d => { if (sessao.ler()?.token === s.token) mostrarConta(sessao.por(d, s.fica).nome); }, e => { if (e.status === 401 && sessao.ler()?.token === s.token) { sessao.tirar(); mostrarConta(''); } });
}

/* ---------- abertura: o site começa por ela ---------- */
const clarao = () => { const c = $('clarao'); c.classList.remove('vai'); void c.offsetWidth; c.classList.add('vai'); return espera(calmo ? 0 : 300); };
const filme = $('filme'); let fimFilme = null, parado = 0;
// em pé, o celular recebe a versão vertical
const versao = () => (matchMedia('(orientation:portrait) and (max-width:900px)').matches ? 'video/abertura-em-pe.mp4' : 'video/abertura.mp4') + V;
$('capitulos').innerHTML = CAPITULOS.map(([n, t], i) => `<button type="button" data-t="${t}" style="--d:${((CAPITULOS[i + 1]?.[1] ?? DURA) - t).toFixed(1)}"><span>${n}</span><i></i></button>`).join('');
$('capitulos').onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); ligarSom(true); filme.currentTime = +b.dataset.t + .02; filme.play().catch(() => 0); acordar(); };
filme.ontimeupdate = () => { const t = filme.currentTime; [...$('capitulos').children].forEach((b, i) => { const a = CAPITULOS[i][1], z = CAPITULOS[i + 1]?.[1] ?? DURA; b.style.setProperty('--p', Math.max(0, Math.min(1, (t - a) / (z - a)))); b.setAttribute('aria-current', t >= a && t < z); }); };
function acordar() { $('cinema').classList.remove('quieto'); clearTimeout(parado); parado = setTimeout(() => $('cinema').classList.add('quieto'), 3200); }
for (const ev of ['pointermove', 'pointerdown', 'keydown']) $('cinema').addEventListener(ev, acordar);
function passarFilme() {
  const c = $('cinema'), volta = document.activeElement; c.hidden = false; document.body.classList.add('preso'); menu(false); acordar(); cena?.mostrar(false);
  if (filme.getAttribute('src') !== versao()) filme.src = versao();
  filme.currentTime = 0; filme.muted = !comSom; $('ligar').hidden = true;
  // os navegadores só deixam sair som depois de um toque na página: sem ele, começa mudo e mostra o botão
  filme.play().catch(() => { filme.muted = true; $('ligar').hidden = !comSom; return filme.play(); }).catch(() => { $('ligar').hidden = false; });
  if (!toque) $('pular').focus({ preventScroll: true });
  return new Promise(ok => {
    let feito = false;
    fimFilme = async () => {
      if (feito) return; feito = true; fimFilme = null; clearTimeout(parado);
      cena?.mostrar(true); await clarao(); filme.pause(); c.hidden = true; document.body.classList.remove('preso');
      if (volta?.isConnected && volta !== document.body) volta.focus({ preventScroll: true });
      chegar(); ok();
    };
  });
}
function chegar() {   // a logo bate no lugar
  if (scrollY > innerHeight * .3) return;
  const l = $('logo-inicio'); l.classList.remove('bate'); void l.offsetWidth; l.classList.add('bate');
  setTimeout(() => { cena?.tremer(1); cena?.faiscar(l, 80, 2.2); }, calmo ? 0 : 480);
}
// virou o celular durante a abertura: troca de versão no mesmo ponto
matchMedia('(orientation:portrait)').addEventListener('change', () => {
  if ($('cinema').hidden || filme.getAttribute('src') === versao()) return;
  const t = filme.currentTime; filme.src = versao(); filme.addEventListener('loadedmetadata', () => { filme.currentTime = t; filme.play().catch(() => { filme.muted = true; $('ligar').hidden = !comSom; filme.play().catch(() => 0); }); }, { once: true });
});
function ligarSom(segue) {   // recomeça com som se ainda estiver no começo
  if ($('ligar').hidden) return false;
  filme.muted = false; if (!segue && filme.currentTime < 12) filme.currentTime = 0; $('ligar').hidden = true; filme.play().catch(() => { filme.muted = true; $('ligar').hidden = false; }); return true;
}
$('cinema').onclick = e => { if (!e.target.closest('#pular')) ligarSom(); };
filme.onended = filme.onerror = $('pular').onclick = () => fimFilme?.();
addEventListener('keydown', e => { if ($('cinema').hidden) return; if (e.key === 'Escape') fimFilme?.(); else if (e.key !== 'Tab' && document.activeElement !== $('pular')) ligarSom(); });
$('rever').onclick = () => passarFilme();
$('jogar2').addEventListener('pointerenter', () => tocar('faisca'));

/* ---------- clipes do jogo: só carregam e tocam quando estão na tela ---------- */
const naTela = new Set();
function clipe(v, nome) { v.poster = `video/${nome}.jpg${V}`; v.src = `video/${nome}.mp4${V}`; v.load(); if (naTela.has(v)) rodar(v); }
function rodar(v) { if (calmo) { v.controls = true; return; } v.play().catch(() => 0); }
const marcar = (v, b) => v.ontimeupdate = () => b()?.style.setProperty('--p', v.duration ? v.currentTime / v.duration : 0);

/* ---------- como se joga ---------- */
let passo = -1;
$('passos').innerHTML = PASSOS.map(([, n, d], i) => `<li><button type="button" data-i="${i}"><b>${n}</b><span><i>${d}</i></span></button></li>`).join('');
const passoBotao = () => $('passos').children[passo]?.firstChild;
function irPasso(i) { if (i === passo) return; passoBotao()?.setAttribute('aria-pressed', false); passo = i; const b = passoBotao(); b.style.setProperty('--p', 0); b.setAttribute('aria-pressed', true); clipe($('passo-filme'), 'p_' + PASSOS[i][0]); $('passo-filme').setAttribute('aria-label', PASSOS[i][1]); }
for (const li of $('passos').children) li.firstChild.setAttribute('aria-pressed', false);
$('passos').onclick = e => { const b = e.target.closest('button'); if (b) irPasso(+b.dataset.i); };
marcar($('passo-filme'), passoBotao); $('passo-filme').onended = () => irPasso((passo + 1) % PASSOS.length);

/* ---------- chefes ---------- */
let fera = -1;
$('feras').innerHTML = CHEFES.map(([, img, n], i) => `<button type="button" data-i="${i}" aria-pressed="false"><img src="img/chefes/${img}.webp" alt="" width="320" height="320" loading="lazy"><i></i><b>${n}</b></button>`).join('');
const feraBotao = () => $('feras').children[fera];
function irFera(i) {
  if (i === fera) return; feraBotao()?.setAttribute('aria-pressed', false); fera = i; const b = feraBotao(), [id, , n, mapa, nivel, vida, luta] = CHEFES[i]; b.style.setProperty('--p', 0); b.setAttribute('aria-pressed', true);
  if (innerWidth <= 760) $('feras').scrollTo({ left: b.offsetLeft - (innerWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  $('fera-dados').innerHTML = `<h3>${n}</h3><div class="onde">${mapa}, ${nivel === 1 ? 'desde o nível 1' : 'a partir do nível ' + nivel}</div><p>${luta}</p><div class="vida"><i style="--v:${vida / 75}"></i>${vida.toLocaleString('pt-BR')} de vida</div>`;
  clipe($('fera-filme'), 'b_' + id); $('fera-filme').setAttribute('aria-label', `Luta contra ${n}`);
}
$('feras').onclick = e => { const b = e.target.closest('button'); if (b) { irFera(+b.dataset.i); tocar('faisca'); } };
marcar($('fera-filme'), feraBotao); $('fera-filme').onended = () => irFera((fera + 1) % CHEFES.length);

/* ---------- duelos: a lista acompanha o vídeo ---------- */
$('tempos').innerHTML = TEMPOS.map(([t, n, d]) => `<li><button type="button" data-t="${t}"><b>${n}</b>${d}</button></li>`).join('');
$('tempos').onclick = e => { const b = e.target.closest('button'), v = $('duelo-filme'); if (!b) return; const ir = () => { v.currentTime = +b.dataset.t + .05; rodar(v); }; if (v.readyState) ir(); else v.addEventListener('loadedmetadata', ir, { once: true }); };
$('duelo-filme').ontimeupdate = () => { const t = $('duelo-filme').currentTime; let k = 0; TEMPOS.forEach((c, i) => { if (t >= c[0]) k = i; }); [...$('tempos').children].forEach((li, i) => li.firstChild.setAttribute('aria-current', i === k)); };

/* ---------- classes: o personagem em 360 graus ---------- */
let olheiro = null;
const folhas = {}, giro = $('giro'), gx = giro.getContext('2d');
let traje = 'eclipse', vista = 0, giraSo = !calmo, pegou = null, velo = 0;
$('tres').innerHTML = Object.entries(CLASSES).map(([id, c]) => `<button type="button" data-c="${id}">${c.nome}</button>`).join('');
function classe(id, t) {
  const c = CLASSES[id]; for (const b of $('tres').children) b.setAttribute('aria-pressed', b.dataset.c === id);
  $('sobre').textContent = c.sobre; $('roupas').hidden = c.roupas.length < 2;
  $('roupas').innerHTML = c.roupas.map(([r, n]) => `<button type="button" data-t="${r}">${n}</button>`).join('');
  $('magias').innerHTML = c.magias.map(([m, n, d]) => `<li><img src="img/poderes/${m}.webp" alt="" width="96" height="96" loading="lazy"><span><b>${n}</b>${d}</span></li>`).join('');
  vestir(t || c.roupas[0][0]);
}
function vestir(t) { traje = t; for (const b of $('roupas').children) b.setAttribute('aria-pressed', b.dataset.t === t); if (olheiro) carregarGiro(t); desenharGiro(); }
$('tres').onclick = e => { const b = e.target.closest('button'); if (b) { classe(b.dataset.c); tocar('magia'); } };
$('roupas').onclick = e => { const b = e.target.closest('button'); if (b) { vestir(b.dataset.t); tocar('faisca'); } };
function carregarGiro(t) { if (folhas[t]) return; const i = folhas[t] = new Image(); i.onload = desenharGiro; i.src = `img/giro/${t}.webp`; }   // cada visual só é baixado quando aparece
function desenharGiro() {
  const f = folhas[traje]; if (!f?.complete || !f.naturalWidth) return;
  const i = ((Math.round(vista) % 36) + 36) % 36; gx.clearRect(0, 0, 420, 416); gx.drawImage(f, i % 6 * 420, Math.floor(i / 6) * 416, 420, 416, 0, 0, 420, 416);
}
const palco = $('palco');
palco.addEventListener('pointerdown', e => { pegou = [e.clientX, vista]; giraSo = false; velo = 0; palco.setPointerCapture(e.pointerId); });
palco.addEventListener('pointermove', e => { if (!pegou) return; const n = pegou[1] + (e.clientX - pegou[0]) / 13; velo = n - vista; vista = n; desenharGiro(); });
for (const ev of ['pointerup', 'pointercancel']) palco.addEventListener(ev, () => { pegou = null; });
palco.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); giraSo = false; vista += e.key === 'ArrowLeft' ? -1 : 1; desenharGiro(); } });
classe('guerreiro', 'eclipse');

/* ---------- poderes das peças ---------- */
$('pecas').innerHTML = PECAS.map(([i, p, n, d]) => `<li><div class="par"><img src="img/itens/${i}.webp" alt="" width="128" height="128" loading="lazy"><img src="img/poderes/${p}.webp" alt="" width="96" height="96" loading="lazy"></div><b>${n}</b>${d}</li>`).join('');

/* ---------- mapas ---------- */
$('lista').innerHTML = MAPAS.map(([id, n], i) => `<button type="button" data-i="${i}"><img src="img/mapas/${id}-p.webp" alt="" width="240" height="150" loading="lazy">${n}</button>`).join('');
let mapaAtual = 0;
function mapa(i) {
  const [id, n, l, t] = MAPAS[i]; mapaAtual = i; if (naTela.has($('mundo'))) $('vista').innerHTML = `<img src="img/mapas/${id}.webp" alt="${n}">`;
  $('lugar').innerHTML = `<b>${n}</b>${t ? `${l === 'nível 1' ? 'Desde o nível 1' : 'A partir do ' + l}. Território: ${t}.` : 'Todos contra todos, sem perder itens.'}`;
  [...$('lista').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
$('lista').onclick = e => { const b = e.target.closest('button'); if (b) { mapa(+b.dataset.i); tocar('faisca'); } }; mapa(1);

/* ---------- vila e teclas ---------- */
$('gente').innerHTML = GENTE.map(([id, n], i) => `<button type="button" data-i="${i}"><img src="img/moradores/${id}.webp?v=2" alt="" width="384" height="384" loading="lazy"><b>${n}</b></button>`).join('');
function falar(i) {
  const [id, n, p, f] = GENTE[i]; $('fala-foto').src = `img/moradores/${id}.webp?v=2`; $('fala-foto').alt = `Retrato de ${n}`; $('fala-nome').textContent = n; $('fala-prof').textContent = p; $('fala-texto').textContent = f;
  [...$('gente').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
$('gente').onclick = e => { const b = e.target.closest('button'); if (b) falar(+b.dataset.i); };
falar(0);
$('teclas').innerHTML = TECLAS.map(([k, n]) => `<div><kbd>${k}</kbd>${n}</div>`).join('');

/* ---------- só anima o que está na tela ---------- */
let ult = 0;
function vigiar() {
  const primeira = new Map([[$('passo-filme'), () => irPasso(0)], [$('fera-filme'), () => irFera(0)], [$('duelo-filme'), () => clipe($('duelo-filme'), 'd_duelo')], [$('ringue-filme'), () => clipe($('ringue-filme'), 'd_ringue')], [palco, () => carregarGiro(traje)], [$('mundo'), () => mapa(mapaAtual)]]);
  olheiro = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target; e.isIntersecting ? naTela.add(el) : naTela.delete(el);
    if (e.isIntersecting && primeira.has(el)) { primeira.get(el)(); primeira.delete(el); }
    if (el.tagName === 'VIDEO') e.isIntersecting ? rodar(el) : el.pause(); else if (el.id === 'inicio') cena?.mostrar(e.isIntersecting && $('cinema').hidden);
  }), { rootMargin: '160px 0px' });
  for (const el of [$('inicio'), ...primeira.keys()]) olheiro.observe(el);
  if (!calmo) requestAnimationFrame(laco);
}
function laco(agora) {
  requestAnimationFrame(laco); const dt = Math.min(.05, (agora - ult) / 1000 || 0); ult = agora;
  if (naTela.has(palco) && !pegou) { if (giraSo) vista += dt * 5; else if (Math.abs(velo) > .02) { vista += velo; velo *= .93; } else velo = 0; if (giraSo || velo) desenharGiro(); }
}

// a barra de cima fecha quando a página desce, e marca a seção em que a pessoa está
const secoes = [...$('secoes').querySelectorAll('a')].map(a => [a, document.querySelector(a.getAttribute('href'))]);
function barra() { $('topo').classList.toggle('fixo', scrollY > innerHeight * .2); let k = null; for (const [a, s] of secoes) if (s.getBoundingClientRect().top < innerHeight * .4) k = a; for (const [a] of secoes) a.classList.toggle('aqui', a === k); }
addEventListener('scroll', barra, { passive: true }); barra();

/* ---------- downloads: versão, tamanho e novidades vêm do lugar onde o jogo é publicado ---------- */
fetch('https://api.github.com/repos/ffaahsiilva-eng/arkon-jogo/releases/latest').then(r => r.ok ? r.json() : null).then(d => {
  const v = /(\d+\.\d+\.\d+)/.exec(d?.name || ''), as = d?.assets || [], mb = x => Math.round(x / 1e6), de = n => as.find(a => a.name === n), soma = re => as.filter(a => re.test(a.name)).reduce((t, a) => t + a.size, 0);
  const apk = de('ARKON.apk'), inst = de('ARKON_Instalador.exe'), cel = soma(/^celular_.+\.zip$/), pc = soma(/^ARKON(\.exe|.*\.pck)$/), quando = as.length ? new Date(Math.max(...as.map(a => +new Date(a.updated_at)))) : null;
  if (v) $('versao').replaceChildren('Versão ', Object.assign(document.createElement('b'), { textContent: v[1] }), quando ? `, publicada em ${quando.toLocaleDateString('pt-BR')}. ` : '. ', 'Depois de instalado, o jogo se atualiza sozinho.');
  if (inst && pc) $('tam-pc').textContent = `Instalador de ${mb(inst.size)} MB. Ele baixa o jogo (${mb(pc)} MB) e as próximas atualizações sozinho.`;
  if (apk && cel) $('tam-android').textContent = `Aplicativo de ${mb(apk.size)} MB, que baixa mais ${mb(cel)} MB ao abrir. Prefira o Wi-Fi.`;
  const l = (d?.body || '').split('\n').map(x => x.trim()).filter(x => /^[-*] /.test(x)).map(x => x.slice(2)).slice(0, 8);
  if (v && l.length) { $('titulo-novas').textContent = 'Novidades da versão ' + v[1]; $('novas').replaceChildren(...l.map(x => Object.assign(document.createElement('li'), { textContent: x }))); }
}).catch(() => 0);
if (/Android/.test(navigator.userAgent)) $('pc').before($('celular'));   // no celular, o Android vem primeiro

/* ---------- começo ---------- */
vigiar();
if (calmo || location.hash) { $('cinema').hidden = true; document.body.classList.remove('preso'); cena?.mostrar(true); } else passarFilme();
}
