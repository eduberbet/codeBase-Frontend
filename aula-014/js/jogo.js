// MOTOR PRINCIPAL DO JOGO - AULA 014

let estadoJogo = "MENU"; // "MENU", "JOGANDO", "PAUSADO", "ESCOLHENDO_UPGRADE", "MORTO", "FIM"
let pontuacao = 0;

// Teto numérico prático para simular o Modo Infinito
const META_INFINITO = 1000000;

// Limites aceitáveis da arena para o monitor assíncrono de posição
const LIMITES_ARENA = {
  minX: 0,
  maxX: 1800,
  minY: 30,
  maxY: 418
};

// Tabela base compartilhada: o Herói recebe sem multiplicação; o Chefe usa base * andarVencido
const BASE_UPGRADES = {
  vida: 25,
  faca: 5,
  arco: 7,
  curaBau: 25
};

let configuracoes = {
  nome: "Herói",
  metaAndares: 5,
  modoInfinito: false,
  dificuldade: "normal",
  tipoChefe: "equilibrado",
  corHeroi: "#8e44ad",
  tema: "padrao"
};

let progressao = {
  andarAtual: 1,
  metaAndares: 5,
  modoInfinito: false,
  classeChefeAtiva: "equilibrado",
  memoriaFacaPermanente: false,
  ultimosDoisUpgradesEquilibrado: []
};

let heroi = {
  x: 50,
  y: 50,
  vx: 0,
  vy: 0,
  largura: 32,
  altura: 32,
  noChao: false,
  pulosMax: 2,
  pulosRestantes: 2,
  sobreChefe: false,
  puloDuploAPartirDoChefe: false,
  vidaMax: 100,
  vida: 100,
  danoFaca: 15,
  danoArco: 25,
  vidasExtras: 0,
  direcaoOlhar: 1
};

let chefe = {
  x: 1600,
  y: 30,
  vx: 1.5,
  vy: 0,
  largura: 60,
  altura: 60,
  noChao: true,
  forcaPulo: 12.2, // Alcança a primeira linha de plataformas (sem pulo duplo)
  proximoPuloLiberadoEm: 0,
  modoCaca: false,
  vidaMax: 200,
  vida: 200,
  danoArco: 20,
  danoFaca: 60, // Nasce 3x o ataque do arco do Chefe
  cooldownTiro: 0,
  intervaloTiro: 100,
  cooldownFaca: 0,
  intervaloFaca: 55,
  velocidadeFlecha: 7,
  limiteEsquerda: 1120,
  limiteDireita: 1720,
  direcaoOlhar: -1
};

const PERFIS_CHEFE = {
  equilibrado: {
    nome: "O CHEFE",
    vidaMax: 200,
    danoArco: 20,
    vx: 1.5,
    intervaloTiro: 100,
    velocidadeFlecha: 7,
    corFundo: "#c0392b",
    borda: "3px solid #e74c3c",
    atributoPreferido: "vida"
  },
  tank: {
    nome: "CHEFE TANK",
    vidaMax: 320,
    danoArco: 18,
    vx: 0.85,
    intervaloTiro: 130,
    velocidadeFlecha: 6,
    corFundo: "#2d572c",
    borda: "3px solid #6ab04c",
    atributoPreferido: "vida"
  },
  agil: {
    nome: "CHEFE ÁGIL",
    vidaMax: 150,
    danoArco: 24,
    vx: 2.6,
    intervaloTiro: 65,
    velocidadeFlecha: 9,
    corFundo: "#8e24aa",
    borda: "3px solid #e040fb",
    atributoPreferido: "arco"
  }
};

let bauAtivo = true;
let opcoesUpgradeAtuais = [];
let contextoUpgradeAtual = null; // "BAU" ou "CHEFE"
let bloqueioTeclasUpgradeAtivo = false;
let timerBloqueioUpgrade = null;
let timerAvisoUpgrade = null;
let monitorAssincronoIniciado = false;

const teclas = {};

const elTelaInicial = document.getElementById("tela-inicial");
const elTelaPausa = document.getElementById("tela-pausa");
const elModalUpgrade = document.getElementById("modal-upgrade");
const elTelaMorte = document.getElementById("tela-morte");
const elTelaFim = document.getElementById("tela-fim");
const elMundo = document.getElementById("mundo");
const elHeroi = document.getElementById("heroi");
const elOlhoHeroi = document.getElementById("olho-heroi");
const elChefe = document.getElementById("chefe");
const elOlhosChefe = document.getElementById("olhos-chefe");
const elBau = document.getElementById("bau");

document.getElementById("btn-iniciar").addEventListener("click", iniciarJogo);
document.getElementById("btn-retomar").addEventListener("click", alternarPausa);
document.getElementById("btn-reiniciar").addEventListener("click", reiniciarJogo);
document.getElementById("btn-dispensar-upgrade").addEventListener("click", dispensarUpgrade);
document.getElementById("btn-usar-vida-extra").addEventListener("click", confirmarUsoVidaExtra);
document.getElementById("btn-desistir-morte").addEventListener("click", encerrarAposTelaMorte);

// =========================================================================
// MONITOR ASSÍNCRONO DE POSIÇÃO DO HERÓI (CLAMP POR EIXO)
// =========================================================================
function aguardarMs(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function aplicarClampPosicaoHeroi() {
  const maxXValido = LIMITES_ARENA.maxX - heroi.largura;
  let corrigiuEixo = false;

  if (heroi.x < LIMITES_ARENA.minX) {
    heroi.x = LIMITES_ARENA.minX;
    heroi.vx = 0;
    corrigiuEixo = true;
  } else if (heroi.x > maxXValido) {
    heroi.x = maxXValido;
    heroi.vx = 0;
    corrigiuEixo = true;
  }

  if (heroi.y < LIMITES_ARENA.minY) {
    heroi.y = LIMITES_ARENA.minY;
    heroi.vy = 0;
    heroi.noChao = true;
    heroi.pulosRestantes = heroi.pulosMax;
    corrigiuEixo = true;
  } else if (heroi.y > LIMITES_ARENA.maxY) {
    heroi.y = LIMITES_ARENA.maxY;
    heroi.vy = 0;
    corrigiuEixo = true;
  }

  if (corrigiuEixo) {
    elHeroi.style.left = heroi.x + "px";
    elHeroi.style.bottom = heroi.y + "px";
  }
}

async function monitorarPosicaoHeroiAsync() {
  if (monitorAssincronoIniciado) return;
  monitorAssincronoIniciado = true;

  while (true) {
    await aguardarMs(200);

    if (estadoJogo === "JOGANDO") {
      aplicarClampPosicaoHeroi();
    }
  }
}

window.addEventListener("keydown", (e) => {
  // Tratamento específico quando o modal de upgrade está aberto
  if (estadoJogo === "ESCOLHENDO_UPGRADE") {
    e.preventDefault();
    if (bloqueioTeclasUpgradeAtivo) {
      return;
    }

    if (e.code === "KeyQ") {
      selecionarUpgradePorIndice(0);
    } else if (e.code === "KeyW") {
      selecionarUpgradePorIndice(1);
    } else if (e.code === "KeyE") {
      selecionarUpgradePorIndice(2);
    } else {
      dispensarUpgrade();
    }
    return;
  }

  if (estadoJogo === "MORTO") {
    e.preventDefault();
    return;
  }

  teclas[e.code] = true;

  if (e.code === "KeyP" && (estadoJogo === "JOGANDO" || estadoJogo === "PAUSADO")) {
    alternarPausa();
  }

  if (estadoJogo === "JOGANDO") {
    if (e.code === "KeyW" || e.code === "ArrowUp" || e.code === "Space") {
      tentarPular();
    }
    if (e.code === "KeyF" || e.code === "KeyQ") {
      acionarFaca();
    }
    if (e.code === "KeyE") {
      iniciarCargaArco();
    }
  }
});

window.addEventListener("keyup", (e) => {
  teclas[e.code] = false;

  if (estadoJogo === "JOGANDO" && e.code === "KeyE") {
    soltarCargaArco(heroi.x, heroi.y, heroi.direcaoOlhar, heroi.danoArco);
  }
});

function configurarControlesLaterais() {
  const vincularSegurar = (idBotao, codigoTecla) => {
    const el = document.getElementById(idBotao);
    if (!el) return;

    const ativar = (ev) => {
      ev.preventDefault();
      if (estadoJogo !== "JOGANDO") return;
      teclas[codigoTecla] = true;
      el.classList.add("ativo");
    };

    const desativar = () => {
      teclas[codigoTecla] = false;
      el.classList.remove("ativo");
    };

    el.addEventListener("pointerdown", ativar);
    el.addEventListener("pointerup", desativar);
    el.addEventListener("pointerleave", desativar);
    el.addEventListener("pointercancel", desativar);
  };

  vincularSegurar("btn-touch-esquerda", "ArrowLeft");
  vincularSegurar("btn-touch-direita", "ArrowRight");
  vincularSegurar("btn-touch-baixo", "ArrowDown");

  const btnPulo = document.getElementById("btn-touch-cima");
  if (btnPulo) {
    btnPulo.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      btnPulo.classList.add("ativo");
      if (estadoJogo === "JOGANDO") tentarPular();
    });
    const soltarPulo = () => btnPulo.classList.remove("ativo");
    btnPulo.addEventListener("pointerup", soltarPulo);
    btnPulo.addEventListener("pointerleave", soltarPulo);
    btnPulo.addEventListener("pointercancel", soltarPulo);
  }

  const btnFaca = document.getElementById("btn-touch-faca");
  if (btnFaca) {
    btnFaca.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      btnFaca.classList.add("ativo");
      if (estadoJogo === "JOGANDO") acionarFaca();
    });
    const soltarFaca = () => btnFaca.classList.remove("ativo");
    btnFaca.addEventListener("pointerup", soltarFaca);
    btnFaca.addEventListener("pointerleave", soltarFaca);
    btnFaca.addEventListener("pointercancel", soltarFaca);
  }

  const btnArco = document.getElementById("btn-touch-arco");
  if (btnArco) {
    btnArco.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      btnArco.classList.add("ativo");
      if (estadoJogo === "JOGANDO") iniciarCargaArco();
    });
    const soltarArco = () => {
      btnArco.classList.remove("ativo");
      if (estadoJogo === "JOGANDO") soltarCargaArco(heroi.x, heroi.y, heroi.direcaoOlhar, heroi.danoArco);
    };
    btnArco.addEventListener("pointerup", soltarArco);
    btnArco.addEventListener("pointerleave", soltarArco);
    btnArco.addEventListener("pointercancel", soltarArco);
  }
}

function tentarPular() {
  if (heroi.pulosRestantes > 0) {
    const ehSegundoPulo = heroi.pulosRestantes < heroi.pulosMax;

    if (ehSegundoPulo && heroi.sobreChefe) {
      heroi.puloDuploAPartirDoChefe = true;
    } else if (!ehSegundoPulo && !heroi.sobreChefe) {
      heroi.puloDuploAPartirDoChefe = false;
    }

    heroi.vy = ehSegundoPulo ? 10.5 : 12;
    heroi.noChao = false;
    heroi.sobreChefe = false;
    heroi.pulosRestantes--;
  }
}

function acionarFaca() {
  progressao.memoriaFacaPermanente = true;

  const segurandoBaixo = Boolean(teclas["KeyS"] || teclas["ArrowDown"]);
  const comboQuatroX = !heroi.noChao && segurandoBaixo && heroi.puloDuploAPartirDoChefe;

  const ataque = executarAtaqueFaca(
    heroi.x,
    heroi.y,
    heroi.direcaoOlhar,
    heroi.noChao,
    segurandoBaixo,
    comboQuatroX,
    heroi.danoFaca
  );

  if (ataque && ataque.mergulho) {
    heroi.vy = comboQuatroX ? -15 : -12;
    heroi.sobreChefe = false;
  }
}

function chefePodeUsarFacaAgora() {
  const vidaAbaixoDeTrintaPorCento = chefe.vida > 0 && chefe.vida < chefe.vidaMax * 0.3;
  return progressao.memoriaFacaPermanente || vidaAbaixoDeTrintaPorCento;
}

function sortearIntervaloPuloChefeMs() {
  // Cooldown entre 5s (5000ms) e 10s (10000ms) para evitar pulos seguidos
  return 5000 + Math.floor(Math.random() * 5001);
}

function resolverClasseChefe(escolha) {
  if (escolha === "random") {
    const chaves = Object.keys(PERFIS_CHEFE);
    return chaves[Math.floor(Math.random() * chaves.length)];
  }
  return PERFIS_CHEFE[escolha] ? escolha : "equilibrado";
}

function inicializarChefeParaAndar(andar, manterVidaCheia = false) {
  const perfil = PERFIS_CHEFE[progressao.classeChefeAtiva] || PERFIS_CHEFE.equilibrado;

  if (andar === 1 && !manterVidaCheia) {
    chefe.vidaMax = perfil.vidaMax;
    chefe.vida = perfil.vidaMax;
    chefe.danoArco = perfil.danoArco;
    chefe.danoFaca = perfil.danoArco * 3;
    chefe.vx = Math.abs(perfil.vx);
    chefe.intervaloTiro = perfil.intervaloTiro;
    chefe.velocidadeFlecha = perfil.velocidadeFlecha;
  } else if (manterVidaCheia) {
    chefe.vida = chefe.vidaMax;
  }

  chefe.x = 1600;
  chefe.y = 30;
  chefe.vy = 0;
  chefe.noChao = true;
  chefe.modoCaca = false;
  chefe.proximoPuloLiberadoEm = Date.now() + sortearIntervaloPuloChefeMs();
  chefe.cooldownTiro = 0;
  chefe.cooldownFaca = 0;

  elChefe.style.backgroundColor = perfil.corFundo;
  elChefe.style.border = perfil.borda;
  document.getElementById("hud-nome-chefe").innerText = perfil.nome;
}

function escalarChefeAoSubirAndar(andarVencido) {
  const classe = progressao.classeChefeAtiva;
  const perfil = PERFIS_CHEFE[classe] || PERFIS_CHEFE.equilibrado;
  const todosAtributos = ["vida", "arco", "faca"];
  let atributoEscolhido = "vida";

  if (classe === "equilibrado") {
    const disponiveis = todosAtributos.filter(
      attr => !progressao.ultimosDoisUpgradesEquilibrado.includes(attr)
    );
    const pool = disponiveis.length > 0 ? disponiveis : todosAtributos;
    atributoEscolhido = pool[Math.floor(Math.random() * pool.length)];

    progressao.ultimosDoisUpgradesEquilibrado.push(atributoEscolhido);
    if (progressao.ultimosDoisUpgradesEquilibrado.length > 2) {
      progressao.ultimosDoisUpgradesEquilibrado.shift();
    }
  } else {
    const preferido = perfil.atributoPreferido;
    if (Math.random() < 0.8) {
      atributoEscolhido = preferido;
    } else {
      const outros = todosAtributos.filter(attr => attr !== preferido);
      atributoEscolhido = outros[Math.floor(Math.random() * outros.length)];
    }
  }

  const incremento = (BASE_UPGRADES[atributoEscolhido] || 10) * andarVencido;

  if (atributoEscolhido === "vida") {
    chefe.vidaMax += incremento;
  } else if (atributoEscolhido === "arco") {
    chefe.danoArco += incremento;
    chefe.danoFaca = chefe.danoArco * 3;
  } else if (atributoEscolhido === "faca") {
    chefe.danoFaca += incremento;
  }

  chefe.vida = chefe.vidaMax;
}

function posicionarHeroiNoInicioDoAndar() {
  heroi.x = 50;
  heroi.y = 50;
  heroi.vx = 0;
  heroi.vy = 0;
  heroi.noChao = false;
  heroi.pulosRestantes = heroi.pulosMax;
  heroi.sobreChefe = false;
  heroi.puloDuploAPartirDoChefe = false;
}

function iniciarJogo() {
  configuracoes.nome = document.getElementById("input-nome").value || "Herói";
  const valorMeta = document.getElementById("select-meta-andares").value;
  configuracoes.modoInfinito = valorMeta === "infinito";
  configuracoes.metaAndares = configuracoes.modoInfinito
    ? META_INFINITO
    : (parseInt(valorMeta, 10) || 5);

  configuracoes.dificuldade = document.getElementById("select-dificuldade").value;
  configuracoes.tipoChefe = document.getElementById("select-chefe").value;
  configuracoes.corHeroi = document.getElementById("select-cor").value;
  configuracoes.tema = document.getElementById("select-tema").value;

  if (configuracoes.tema === "alto-contraste") {
    document.body.classList.add("tema-alto-contraste");
  } else {
    document.body.classList.remove("tema-alto-contraste");
  }

  elHeroi.style.backgroundColor = configuracoes.corHeroi;

  if (configuracoes.dificuldade === "facil") {
    heroi.vidaMax = 150;
  } else if (configuracoes.dificuldade === "dificil") {
    heroi.vidaMax = 75;
  } else {
    heroi.vidaMax = 100;
  }

  heroi.vida = heroi.vidaMax;
  heroi.danoFaca = 15;
  heroi.danoArco = 25;
  heroi.vidasExtras = 0;

  pontuacao = 0;
  progressao.andarAtual = 1;
  progressao.modoInfinito = configuracoes.modoInfinito;
  progressao.metaAndares = configuracoes.metaAndares;
  progressao.classeChefeAtiva = resolverClasseChefe(configuracoes.tipoChefe);
  progressao.memoriaFacaPermanente = false;
  progressao.ultimosDoisUpgradesEquilibrado = [];

  inicializarChefeParaAndar(1, false);
  document.getElementById("hud-nome-heroi").innerText = configuracoes.nome.toUpperCase();
  atualizarHUD();

  elTelaInicial.classList.add("escondido");
  elModalUpgrade.classList.add("escondido");
  elTelaMorte.classList.add("escondido");
  elTelaFim.classList.add("escondido");
  elChefe.classList.remove("escondido");

  inicializarEntidades(false);
  limparProjeteis();
  posicionarHeroiNoInicioDoAndar();

  estadoJogo = "JOGANDO";
}

function avancarParaProximoAndar() {
  const andarVencido = progressao.andarAtual;
  progressao.andarAtual++;
  escalarChefeAoSubirAndar(andarVencido);
  inicializarChefeParaAndar(progressao.andarAtual, true);
  inicializarEntidades(false);
  limparProjeteis();
  posicionarHeroiNoInicioDoAndar();
  atualizarHUD();
  estadoJogo = "JOGANDO";
}

// =========================================================================
// TELA INTERMEDIÁRIA "VOCÊ MORREU" E USO DE VIDA EXTRA NA FASE ATUAL
// =========================================================================
function abrirTelaMorte(porEsmagamento = false) {
  Object.keys(teclas).forEach(k => { teclas[k] = false; });
  pressionandoArco = false;
  tempoCargaArco = 0;

  estadoJogo = "MORTO";

  const msgEl = document.getElementById("mensagem-morte");
  const btnVidaExtra = document.getElementById("btn-usar-vida-extra");
  const btnDesistir = document.getElementById("btn-desistir-morte");

  if (porEsmagamento) {
    msgEl.innerText =
      `O Chefe pulou sobre você e o esmagou no Andar ${progressao.andarAtual}! ` +
      `O esmagamento anula qualquer Vida Extra acumulada.`;
    btnVidaExtra.classList.add("escondido");
    btnDesistir.innerText = "Ver resultado final";
  } else if (heroi.vidasExtras > 0) {
    msgEl.innerText =
      `Você caiu no Andar ${progressao.andarAtual}, mas possui ${heroi.vidasExtras} Vida(s) Extra(s). ` +
      `Deseja gastar 1 Vida Extra para voltar à fase atual?`;
    btnVidaExtra.classList.remove("escondido");
    btnVidaExtra.innerText = `USAR VIDA EXTRA E VOLTAR AO ANDAR ${progressao.andarAtual} (${heroi.vidasExtras} disp.)`;
    btnDesistir.innerText = "Não usar e encerrar partida";
  } else {
    msgEl.innerText =
      `Você caiu no Andar ${progressao.andarAtual} e não possui Vidas Extras disponíveis.`;
    btnVidaExtra.classList.add("escondido");
    btnDesistir.innerText = "Ver resultado final";
  }

  elTelaMorte.classList.remove("escondido");
}

function confirmarUsoVidaExtra() {
  if (estadoJogo !== "MORTO" || heroi.vidasExtras <= 0) return;

  elTelaMorte.classList.add("escondido");
  heroi.vidasExtras--;
  heroi.vida = heroi.vidaMax;

  inicializarChefeParaAndar(progressao.andarAtual, true);
  inicializarEntidades(true); // Mantém o baú já utilizado sem reaparecer
  limparProjeteis();
  posicionarHeroiNoInicioDoAndar();
  atualizarHUD();

  estadoJogo = "JOGANDO";
}

function encerrarAposTelaMorte() {
  if (estadoJogo !== "MORTO") return;
  elTelaMorte.classList.add("escondido");
  finalizarJogo(false);
}

function alternarPausa() {
  if (estadoJogo === "JOGANDO") {
    estadoJogo = "PAUSADO";
    elTelaPausa.classList.remove("escondido");
  } else if (estadoJogo === "PAUSADO") {
    estadoJogo = "JOGANDO";
    elTelaPausa.classList.add("escondido");
  }
}

function reiniciarJogo() {
  elTelaFim.classList.add("escondido");
  iniciarJogo();
}

// SISTEMA DE UPGRADES (BAÚ OU VITÓRIA NO CHEFE)
function gerarOpcoesUpgrade(origem) {
  const permanentes = [
    {
      id: "vida_max",
      nome: "+Vida Máxima",
      desc: `+${BASE_UPGRADES.vida} HP Máximo e +${BASE_UPGRADES.vida} HP`,
      aplicar: () => {
        heroi.vidaMax += BASE_UPGRADES.vida;
        heroi.vida = Math.min(heroi.vidaMax, heroi.vida + BASE_UPGRADES.vida);
      }
    },
    {
      id: "dano_faca",
      nome: "+Dano da Faca",
      desc: `+${BASE_UPGRADES.faca} de dano base com a faca`,
      aplicar: () => {
        heroi.danoFaca += BASE_UPGRADES.faca;
      }
    },
    {
      id: "dano_arco",
      nome: "+Dano do Arco",
      desc: `+${BASE_UPGRADES.arco} de dano base com o arco`,
      aplicar: () => {
        heroi.danoArco += BASE_UPGRADES.arco;
      }
    }
  ];

  const embaralhado = [...permanentes].sort(() => Math.random() - 0.5);

  if (origem === "BAU") {
    if (heroi.vida < heroi.vidaMax) {
      const curaObrigatoria = {
        id: "cura_bau",
        nome: "Recuperar Vida",
        desc: `Restaura +${BASE_UPGRADES.curaBau} HP`,
        aplicar: () => {
          heroi.vida = Math.min(heroi.vidaMax, heroi.vida + BASE_UPGRADES.curaBau);
        }
      };
      return [curaObrigatoria, embaralhado[0]];
    }
    return embaralhado.slice(0, 2);
  }

  const vidaExtra = {
    id: "vida_extra",
    nome: "Vida Extra",
    desc: "Permite voltar ao início do andar atual se morrer",
    aplicar: () => {
      heroi.vidasExtras++;
    }
  };

  return [...embaralhado.slice(0, 2), vidaExtra];
}

function abrirModalUpgrade(origem) {
  Object.keys(teclas).forEach(k => { teclas[k] = false; });
  pressionandoArco = false;
  tempoCargaArco = 0;

  contextoUpgradeAtual = origem;
  opcoesUpgradeAtuais = gerarOpcoesUpgrade(origem);
  estadoJogo = "ESCOLHENDO_UPGRADE";

  const teclasCards = ["Q", "W", "E"];
  const tituloEl = document.getElementById("titulo-upgrade");
  const subtituloEl = document.getElementById("subtitulo-upgrade");
  const containerCards = document.getElementById("container-cards-upgrade");
  const avisoEl = document.getElementById("aviso-bloqueio-upgrade");

  tituloEl.innerText = origem === "BAU"
    ? "BAÚ ENCONTRADO — ESCOLHA UM UPGRADE"
    : `ANDAR ${progressao.andarAtual} CONCLUÍDO — ESCOLHA UM UPGRADE`;

  subtituloEl.innerText = origem === "BAU"
    ? "Escolha 1 das 2 opções abaixo ou dispense o upgrade."
    : "Escolha 1 das 3 opções abaixo antes de avançar para o próximo andar.";

  containerCards.innerHTML = "";
  opcoesUpgradeAtuais.forEach((op, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card-opcao-upgrade";
    btn.innerHTML = `
      <span class="badge-tecla-upgrade">TECLA ${teclasCards[idx]}</span>
      <span class="nome-upgrade">${op.nome}</span>
      <span class="desc-upgrade">${op.desc}</span>
    `;
    btn.addEventListener("click", () => {
      if (bloqueioTeclasUpgradeAtivo) return;
      selecionarUpgradePorIndice(idx);
    });
    containerCards.appendChild(btn);
  });

  bloqueioTeclasUpgradeAtivo = true;
  avisoEl.classList.remove("liberado");
  avisoEl.innerText = "Aguarde 2s para escolher...";

  if (timerBloqueioUpgrade) clearTimeout(timerBloqueioUpgrade);
  if (timerAvisoUpgrade) clearTimeout(timerAvisoUpgrade);

  timerAvisoUpgrade = setTimeout(() => {
    if (estadoJogo === "ESCOLHENDO_UPGRADE") {
      avisoEl.innerText = "Aguarde 1s para escolher...";
    }
  }, 1000);

  timerBloqueioUpgrade = setTimeout(() => {
    bloqueioTeclasUpgradeAtivo = false;
    avisoEl.classList.add("liberado");
    avisoEl.innerText = "Escolha liberada! Use Q, W, E ou clique.";
  }, 2000);

  elModalUpgrade.classList.remove("escondido");
}

function fecharModalUpgrade() {
  bloqueioTeclasUpgradeAtivo = false;
  if (timerBloqueioUpgrade) clearTimeout(timerBloqueioUpgrade);
  if (timerAvisoUpgrade) clearTimeout(timerAvisoUpgrade);
  elModalUpgrade.classList.add("escondido");
}

function concluirFluxoAposUpgrade() {
  const origem = contextoUpgradeAtual;
  contextoUpgradeAtual = null;
  opcoesUpgradeAtuais = [];
  fecharModalUpgrade();
  atualizarHUD();

  if (origem === "CHEFE") {
    if (progressao.andarAtual >= progressao.metaAndares) {
      finalizarJogo(true);
    } else {
      avancarParaProximoAndar();
    }
  } else {
    estadoJogo = "JOGANDO";
  }
}

function selecionarUpgradePorIndice(indice) {
  if (estadoJogo !== "ESCOLHENDO_UPGRADE" || bloqueioTeclasUpgradeAtivo) return;
  const opcao = opcoesUpgradeAtuais[indice];
  if (!opcao) {
    dispensarUpgrade();
    return;
  }
  opcao.aplicar();
  concluirFluxoAposUpgrade();
}

function dispensarUpgrade() {
  if (estadoJogo !== "ESCOLHENDO_UPGRADE" || bloqueioTeclasUpgradeAtivo) return;
  concluirFluxoAposUpgrade();
}

function checarColisao(a, b) {
  return (
    a.x < b.x + b.largura &&
    a.x + a.largura > b.x &&
    a.y < b.y + b.altura &&
    a.y + a.altura > b.y
  );
}

function estaSobrepostoHorizontalmente(a, b) {
  return a.x < b.x + b.largura && a.x + a.largura > b.x;
}

function loop() {
  if (estadoJogo === "JOGANDO") {
    const deltaChefeX = atualizarIAChefe();
    atualizarFisicaHeroi(deltaChefeX);
    if (estadoJogo !== "JOGANDO") {
      requestAnimationFrame(loop);
      return;
    }
    atualizarCombate(blocos);
    checarTodasColisoes();
    atualizarCamera();
    atualizarHUD();
  }

  requestAnimationFrame(loop);
}

function atualizarCamera() {
  let posCam = heroi.x - 380;
  if (posCam < 0) posCam = 0;
  if (posCam > 1000) posCam = 1000;

  elMundo.style.left = -posCam + "px";
}

function atualizarOlhosChefe(facaDisponivel) {
  if (chefe.direcaoOlhar === -1) {
    elOlhosChefe.style.justifyContent = "flex-start";
    elOlhosChefe.style.gap = "8px";
  } else {
    elOlhosChefe.style.justifyContent = "flex-end";
    elOlhosChefe.style.gap = "8px";
  }

  if (facaDisponivel) {
    elChefe.classList.add("faca-ativa");
  } else {
    elChefe.classList.remove("faca-ativa");
  }
}

// =========================================================================
// IA DO CHEFE: MODO CAÇA, PULO ÚNICO (5–10s), TIRO PARABÓLICO E ESMAGAMENTO
// =========================================================================
function atualizarIAChefe() {
  const xAnterior = chefe.x;
  const heroiViuChefe = heroi.x >= chefe.x - 620;
  const facaDisponivel = chefePodeUsarFacaAgora();
  const agora = Date.now();

  if (heroiViuChefe) {
    const centroHeroiX = heroi.x + heroi.largura / 2;
    const centroChefeX = chefe.x + chefe.largura / 2;
    const diferencaX = centroHeroiX - centroChefeX;
    const heroiAcimaDoChefe = heroi.y > chefe.y + 45;

    chefe.direcaoOlhar = diferencaX < 0 ? -1 : 1;

    // Entra em Modo Caça quando o Herói sobe em plataformas ou tenta manter distância
    chefe.modoCaca = heroiAcimaDoChefe || Math.abs(diferencaX) > 130;

    if (chefe.modoCaca) {
      const velocidadeBase = Math.abs(chefe.vx);
      const direcaoCaca = diferencaX > 12 ? 1 : (diferencaX < -12 ? -1 : 0);
      chefe.x += direcaoCaca * velocidadeBase;

      // Salto único (sem pulo duplo) com cooldown de 5 a 10s para alcançar plataformas
      if (
        chefe.noChao &&
        heroiAcimaDoChefe &&
        Math.abs(diferencaX) <= 280 &&
        agora >= chefe.proximoPuloLiberadoEm
      ) {
        chefe.vy = chefe.forcaPulo;
        chefe.noChao = false;
        chefe.proximoPuloLiberadoEm = agora + sortearIntervaloPuloChefeMs();
      }
    } else {
      chefe.x += chefe.vx;
      if (chefe.x >= chefe.limiteDireita) {
        chefe.x = chefe.limiteDireita;
        chefe.vx = -Math.abs(chefe.vx);
      } else if (chefe.x <= chefe.limiteEsquerda) {
        chefe.x = chefe.limiteEsquerda;
        chefe.vx = Math.abs(chefe.vx);
      }
    }
  }

  // Gravidade e colisão vertical do Chefe com plataformas e chão
  const yAnteriorChefe = chefe.y;
  chefe.vy -= 0.6;
  chefe.y += chefe.vy;
  chefe.noChao = false;

  blocos.forEach(b => {
    if (checarColisao(chefe, b)) {
      if (chefe.vy < 0 && yAnteriorChefe >= b.y + b.altura - 10) {
        chefe.y = b.y + b.altura;
        chefe.vy = 0;
        chefe.noChao = true;
      } else if (chefe.vy > 0 && yAnteriorChefe + chefe.altura <= b.y + 10) {
        chefe.y = b.y - chefe.altura;
        chefe.vy = 0;
      }
    }
  });

  if (chefe.y <= 30) {
    chefe.y = 30;
    chefe.vy = 0;
    chefe.noChao = true;
  }

  if (chefe.x < 750) chefe.x = 750;
  if (chefe.x > 1800 - chefe.largura) chefe.x = 1800 - chefe.largura;

  // Esmagamento (Instant Kill): se o Chefe cair sobre o Herói, anula até Vidas Extras
  const chefeCaindoSobreHeroi =
    chefe.vy < 0 &&
    estaSobrepostoHorizontalmente(chefe, heroi) &&
    chefe.y <= heroi.y + heroi.altura &&
    yAnteriorChefe >= heroi.y + heroi.altura - 12;

  if (chefeCaindoSobreHeroi) {
    heroi.vida = 0;
    atualizarHUD();
    abrirTelaMorte(true);
    return 0;
  }

  // Ataques do Chefe: NÃO atira enquanto estiver pulando no ar; só após pousar
  if (heroiViuChefe && chefe.noChao) {
    chefe.cooldownTiro++;
    if (chefe.cooldownFaca > 0) {
      chefe.cooldownFaca--;
    }

    const distanciaHorizontal = Math.abs((heroi.x + heroi.largura / 2) - (chefe.x + chefe.largura / 2));
    const distanciaVertical = Math.abs(heroi.y - chefe.y);

    if (facaDisponivel && distanciaHorizontal <= 82 && distanciaVertical <= 55 && chefe.cooldownFaca === 0) {
      executarAtaqueFacaChefe(chefe.x, chefe.y, chefe.direcaoOlhar, chefe.danoFaca);
      chefe.cooldownFaca = chefe.intervaloFaca;
    } else if (chefe.cooldownTiro >= chefe.intervaloTiro) {
      const diferencaAltura = heroi.y - chefe.y;
      const usarParabolica = diferencaAltura > 45;
      const vyParabolica = usarParabolica
        ? Math.min(13.5, Math.max(7.5, 6.5 + diferencaAltura * 0.04))
        : 0;

      chefeAtirarFlecha(
        chefe.x,
        chefe.y,
        chefe.direcaoOlhar,
        chefe.velocidadeFlecha,
        vyParabolica
      );
      chefe.cooldownTiro = 0;
    }
  }

  atualizarOlhosChefe(facaDisponivel);
  elChefe.style.left = chefe.x + "px";
  elChefe.style.bottom = chefe.y + "px";

  return chefe.x - xAnterior;
}

function aplicarColisaoHorizontalBlocos() {
  blocos.forEach(b => {
    if (checarColisao(heroi, b)) {
      if (heroi.vx > 0) {
        heroi.x = b.x - heroi.largura;
      } else if (heroi.vx < 0) {
        heroi.x = b.x + b.largura;
      } else {
        const centroHeroi = heroi.x + heroi.largura / 2;
        const centroBloco = b.x + b.largura / 2;
        if (centroHeroi <= centroBloco) {
          heroi.x = b.x - heroi.largura;
        } else {
          heroi.x = b.x + b.largura;
        }
      }
    }
  });
}

function atualizarFisicaHeroi(deltaChefeX = 0) {
  const movendoDireita = Boolean(teclas["ArrowRight"] || teclas["KeyD"]);
  const movendoEsquerda = Boolean(teclas["ArrowLeft"] || teclas["KeyA"]);
  const movendoHorizontal = movendoDireita || movendoEsquerda;

  if (movendoDireita) {
    heroi.vx = 4.5;
    heroi.direcaoOlhar = 1;
  } else if (movendoEsquerda) {
    heroi.vx = -4.5;
    heroi.direcaoOlhar = -1;
  } else {
    heroi.vx = 0;
  }

  if (heroi.sobreChefe && !movendoHorizontal && deltaChefeX !== 0) {
    heroi.x += deltaChefeX;
    aplicarColisaoHorizontalBlocos();
  }

  heroi.x += heroi.vx;
  aplicarColisaoHorizontalBlocos();

  if (!heroi.sobreChefe && checarColisao(heroi, chefe)) {
    if (heroi.vx > 0) heroi.x = chefe.x - heroi.largura;
    if (heroi.vx < 0) heroi.x = chefe.x + chefe.largura;
  }

  heroi.vy -= 0.6;
  heroi.y += heroi.vy;

  const estavaNoChao = heroi.noChao;
  heroi.noChao = false;
  heroi.sobreChefe = false;

  blocos.forEach(b => {
    if (checarColisao(heroi, b)) {
      if (heroi.vy < 0) {
        heroi.y = b.y + b.altura;
        heroi.vy = 0;
        heroi.noChao = true;
        heroi.pulosRestantes = heroi.pulosMax;
        heroi.puloDuploAPartirDoChefe = false;
      } else if (heroi.vy > 0) {
        heroi.y = b.y - heroi.altura;
        heroi.vy = 0;
      }
    }
  });

  const topoChefe = chefe.y + chefe.altura;
  const sobrepostoX = estaSobrepostoHorizontalmente(heroi, chefe);
  const encostaNoTopoChefe =
    sobrepostoX &&
    heroi.vy <= 0 &&
    heroi.y <= topoChefe + 2 &&
    heroi.y >= topoChefe - 14;

  if (encostaNoTopoChefe) {
    heroi.y = topoChefe;
    heroi.vy = 0;
    heroi.noChao = true;
    heroi.sobreChefe = true;
    heroi.pulosRestantes = heroi.pulosMax;
    heroi.puloDuploAPartirDoChefe = false;
  } else if (checarColisao(heroi, chefe)) {
    if (heroi.vy > 0) {
      heroi.y = chefe.y - heroi.altura;
      heroi.vy = 0;
    } else if (!sobrepostoX) {
      if (heroi.x < chefe.x) heroi.x = chefe.x - heroi.largura;
      else heroi.x = chefe.x + chefe.largura;
    }
  }

  if (!heroi.noChao && estavaNoChao && heroi.vy < 0) {
    heroi.sobreChefe = false;
  }

  if (heroi.x < 0) heroi.x = 0;
  if (heroi.x > 1800 - heroi.largura) heroi.x = 1800 - heroi.largura;

  elHeroi.style.left = heroi.x + "px";
  elHeroi.style.bottom = heroi.y + "px";

  if (heroi.direcaoOlhar === 1) {
    elOlhoHeroi.style.left = "auto";
    elOlhoHeroi.style.right = "6px";
  } else {
    elOlhoHeroi.style.right = "auto";
    elOlhoHeroi.style.left = "6px";
  }
}

function checarTodasColisoes() {
  // 1. Espinhos (chão ou pontas laterais nas plataformas)
  for (let i = 0; i < espinhos.length; i++) {
    const e = espinhos[i];
    if (checarColisao(heroi, e)) {
      heroi.sobreChefe = false;
      heroi.noChao = false;
      heroi.puloDuploAPartirDoChefe = false;

      if (e.orientacao === "esquerda") {
        heroi.x = e.x - heroi.largura - 6;
      } else if (e.orientacao === "direita") {
        heroi.x = e.x + e.largura + 6;
      } else {
        heroi.vy = 7;
      }

      aplicarDanoHeroi(15);
      if (estadoJogo !== "JOGANDO") return;
    }
  }

  // 2. Baú: toque físico abre escolha de upgrade e marca baú como usado
  if (bauAtivo && window.bauPosicaoAtual) {
    if (checarColisao(heroi, window.bauPosicaoAtual)) {
      bauAtivo = false;
      bauJaUsadoNoAndar = true;
      elBau.classList.add("escondido");
      pontuacao += 250;
      abrirModalUpgrade("BAU");
      return;
    }
  }

  // 3. Baú: ataque destrói sem recompensa (e marca como usado)
  if (bauAtivo && window.bauPosicaoAtual) {
    listaAtaquesFaca.forEach(f => {
      if (bauAtivo && checarColisao(f, window.bauPosicaoAtual)) {
        bauAtivo = false;
        bauJaUsadoNoAndar = true;
        elBau.classList.add("escondido");
      }
    });

    listaFlechasHeroi.forEach(fl => {
      if (bauAtivo && checarColisao(fl, window.bauPosicaoAtual)) {
        bauAtivo = false;
        bauJaUsadoNoAndar = true;
        elBau.classList.add("escondido");
      }
    });
  }

  // 4. Ataques do Herói no Chefe
  for (let i = listaAtaquesFaca.length - 1; i >= 0; i--) {
    let f = listaAtaquesFaca[i];
    if (checarColisao(f, chefe)) {
      chefe.vida -= f.dano;
      if (f.comboQuatroX) {
        pontuacao += 200;
      }
      f.el.remove();
      listaAtaquesFaca.splice(i, 1);
      if (checarDerrotaChefe()) return;
    }
  }

  for (let i = listaFlechasHeroi.length - 1; i >= 0; i--) {
    let fl = listaFlechasHeroi[i];
    if (checarColisao(fl, chefe)) {
      chefe.vida -= fl.dano;
      fl.el.remove();
      listaFlechasHeroi.splice(i, 1);
      if (checarDerrotaChefe()) return;
    }
  }

  // 5. Flechas do Chefe no Herói
  for (let i = listaFlechasChefe.length - 1; i >= 0; i--) {
    let fc = listaFlechasChefe[i];
    if (checarColisao(fc, heroi)) {
      fc.el.remove();
      listaFlechasChefe.splice(i, 1);
      aplicarDanoHeroi(chefe.danoArco);
      if (estadoJogo !== "JOGANDO") return;
    }
  }

  // 6. Ataques de Faca do Chefe no Herói
  for (let i = listaAtaquesFacaChefe.length - 1; i >= 0; i--) {
    let fac = listaAtaquesFacaChefe[i];
    if (checarColisao(fac, heroi)) {
      fac.el.remove();
      listaAtaquesFacaChefe.splice(i, 1);
      aplicarDanoHeroi(chefe.danoFaca);
      if (estadoJogo !== "JOGANDO") return;
    }
  }
}

function aplicarDanoHeroi(qtd) {
  heroi.vida -= qtd;
  if (heroi.vida <= 0) {
    heroi.vida = 0;
    atualizarHUD();
    abrirTelaMorte(false);
  }
}

function checarDerrotaChefe() {
  if (chefe.vida <= 0) {
    chefe.vida = 0;
    pontuacao += 1000 * progressao.andarAtual;
    atualizarHUD();
    abrirModalUpgrade("CHEFE");
    return true;
  }
  return false;
}

function atualizarHUD() {
  const pctHeroi = Math.max(0, (heroi.vida / heroi.vidaMax) * 100);
  document.getElementById("barra-vida-heroi").style.width = pctHeroi + "%";
  document.getElementById("hud-texto-vida-heroi").innerText = `${Math.ceil(heroi.vida)}/${heroi.vidaMax} HP`;
  document.getElementById("hud-stats-heroi").innerText =
    `🗡️ Faca: ${heroi.danoFaca} | 🏹 Arco: ${heroi.danoArco} | ❤️ Extras: ${heroi.vidasExtras}`;

  const pctChefe = Math.max(0, (chefe.vida / chefe.vidaMax) * 100);
  document.getElementById("barra-vida-chefe").style.width = pctChefe + "%";
  document.getElementById("hud-texto-vida-chefe").innerText = `${Math.ceil(chefe.vida)}/${chefe.vidaMax} HP`;

  const statusFacaChefe = chefePodeUsarFacaAgora() ? `🗡️ Faca: ${chefe.danoFaca}` : "🗡️ Faca: --";
  document.getElementById("hud-stats-chefe").innerText = `🏹 Arco: ${chefe.danoArco} | ${statusFacaChefe}`;

  const rotuloMeta = progressao.modoInfinito ? "∞" : progressao.metaAndares;
  document.getElementById("hud-andar").innerText = `ANDAR ${progressao.andarAtual} / ${rotuloMeta}`;
  document.getElementById("hud-pontos").innerText = `PTS: ${pontuacao}`;
}

function finalizarJogo(vitoria) {
  estadoJogo = "FIM";
  elTelaFim.classList.remove("escondido");

  const titulo = document.getElementById("titulo-fim");
  const msg = document.getElementById("mensagem-fim");

  if (vitoria) {
    titulo.innerText = "VITÓRIA MAGNÍFICA!";
    titulo.style.color = "#2ecc71";
    const textoMeta = progressao.modoInfinito
      ? `todos os ${progressao.metaAndares} andares do teto infinito`
      : `todos os ${progressao.metaAndares} andares`;
    msg.innerText = `Você concluiu ${textoMeta} e somou ${pontuacao} pontos!`;
  } else {
    titulo.innerText = "GAME OVER";
    titulo.style.color = "#e74c3c";
    const rotuloMeta = progressao.modoInfinito ? "∞" : progressao.metaAndares;
    msg.innerText = `Você caiu no Andar ${progressao.andarAtual}/${rotuloMeta}. Pontuação final: ${pontuacao}.`;
  }
}

configurarControlesLaterais();
monitorarPosicaoHeroiAsync();
requestAnimationFrame(loop);