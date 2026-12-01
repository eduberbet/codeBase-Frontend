// MOTOR PRINCIPAL DO JOGO - AULA 012

let estadoJogo = "MENU";
let pontuacao = 0;
let configuracoes = {
  nome: "Herói",
  dificuldade: "normal",
  tipoChefe: "equilibrado",
  corHeroi: "#8e44ad",
  tema: "padrao"
};

const PERFIS_CHEFE = {
  equilibrado: {
    nome: "O CHEFE",
    vidaMax: 200,
    vx: 1.5,
    intervaloTiro: 100,
    velocidadeFlecha: 7,
    corFundo: "#c0392b",
    borda: "3px solid #e74c3c"
  },
  tank: {
    nome: "CHEFE TANK",
    vidaMax: 320,
    vx: 0.85,
    intervaloTiro: 130,
    velocidadeFlecha: 6,
    corFundo: "#2d572c",
    borda: "3px solid #6ab04c"
  },
  agil: {
    nome: "CHEFE ÁGIL",
    vidaMax: 150,
    vx: 2.6,
    intervaloTiro: 65,
    velocidadeFlecha: 9,
    corFundo: "#8e24aa",
    borda: "3px solid #e040fb"
  }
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
  direcaoOlhar: 1
};

let chefe = {
  x: 1600,
  y: 30,
  vx: 1.5,
  largura: 60,
  altura: 60,
  vidaMax: 200,
  vida: 200,
  cooldownTiro: 0,
  intervaloTiro: 100,
  velocidadeFlecha: 7,
  limiteEsquerda: 1450,
  limiteDireita: 1700,
  direcaoOlhar: -1
};

let bauAtivo = true;
const teclas = {};

const elTelaInicial = document.getElementById("tela-inicial");
const elTelaPausa = document.getElementById("tela-pausa");
const elTelaFim = document.getElementById("tela-fim");
const elMundo = document.getElementById("mundo");
const elHeroi = document.getElementById("heroi");
const elOlhoHeroi = document.getElementById("olho-heroi");
const elChefe = document.getElementById("chefe");
const elBau = document.getElementById("bau");

document.getElementById("btn-iniciar").addEventListener("click", iniciarJogo);
document.getElementById("btn-retomar").addEventListener("click", alternarPausa);
document.getElementById("btn-reiniciar").addEventListener("click", reiniciarJogo);

window.addEventListener("keydown", (e) => {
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
    soltarCargaArco(heroi.x, heroi.y, heroi.direcaoOlhar);
  }
});

// CONTROLES LATERAIS TIPO JOYSTICK (MOUSE / TOUCH)
function configurarControlesLaterais() {
  const vincularSegurar = (idBotao, codigoTecla) => {
    const el = document.getElementById(idBotao);
    if (!el) return;

    const ativar = (ev) => {
      ev.preventDefault();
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
      if (estadoJogo === "JOGANDO") soltarCargaArco(heroi.x, heroi.y, heroi.direcaoOlhar);
    };
    btnArco.addEventListener("pointerup", soltarArco);
    btnArco.addEventListener("pointerleave", soltarArco);
    btnArco.addEventListener("pointercancel", soltarArco);
  }
}

function tentarPular() {
  if (heroi.pulosRestantes > 0) {
    const ehSegundoPulo = heroi.pulosRestantes < heroi.pulosMax;

    // Marca se o pulo duplo foi executado a partir do topo do Chefe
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
  const segurandoBaixo = Boolean(teclas["KeyS"] || teclas["ArrowDown"]);
  const comboQuatroX = !heroi.noChao && segurandoBaixo && heroi.puloDuploAPartirDoChefe;

  const ataque = executarAtaqueFaca(
    heroi.x,
    heroi.y,
    heroi.direcaoOlhar,
    heroi.noChao,
    segurandoBaixo,
    comboQuatroX
  );

  if (ataque && ataque.mergulho) {
    heroi.vy = comboQuatroX ? -15 : -12;
    heroi.sobreChefe = false;
  }
}

function configurarChefeDaPartida(escolha) {
  const chaves = Object.keys(PERFIS_CHEFE);
  const chaveFinal = escolha === "random"
    ? chaves[Math.floor(Math.random() * chaves.length)]
    : escolha;

  const perfil = PERFIS_CHEFE[chaveFinal] || PERFIS_CHEFE.equilibrado;

  chefe.x = 1600;
  chefe.y = 30;
  chefe.vx = Math.abs(perfil.vx);
  chefe.vidaMax = perfil.vidaMax;
  chefe.vida = perfil.vidaMax;
  chefe.cooldownTiro = 0;
  chefe.intervaloTiro = perfil.intervaloTiro;
  chefe.velocidadeFlecha = perfil.velocidadeFlecha;

  elChefe.style.backgroundColor = perfil.corFundo;
  elChefe.style.border = perfil.borda;
  document.getElementById("hud-nome-chefe").innerText = perfil.nome;
}

function iniciarJogo() {
  configuracoes.nome = document.getElementById("input-nome").value || "Herói";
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
  pontuacao = 0;
  bauAtivo = true;

  configurarChefeDaPartida(configuracoes.tipoChefe);
  document.getElementById("hud-nome-heroi").innerText = configuracoes.nome.toUpperCase();
  atualizarHUD();

  elTelaInicial.classList.add("escondido");
  elChefe.classList.remove("escondido");

  inicializarEntidades();
  limparProjeteis();

  heroi.x = 50;
  heroi.y = 50;
  heroi.vx = 0;
  heroi.vy = 0;
  heroi.pulosRestantes = heroi.pulosMax;
  heroi.sobreChefe = false;
  heroi.puloDuploAPartirDoChefe = false;

  estadoJogo = "JOGANDO";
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

function atualizarIAChefe() {
  const xAnterior = chefe.x;
  const heroiViuChefe = heroi.x >= chefe.x - 550;

  if (heroiViuChefe) {
    chefe.x += chefe.vx;
    if (chefe.x >= chefe.limiteDireita) {
      chefe.x = chefe.limiteDireita;
      chefe.vx = -Math.abs(chefe.vx);
    } else if (chefe.x <= chefe.limiteEsquerda) {
      chefe.x = chefe.limiteEsquerda;
      chefe.vx = Math.abs(chefe.vx);
    }

    chefe.direcaoOlhar = heroi.x < chefe.x ? -1 : 1;
    chefe.cooldownTiro++;

    if (chefe.cooldownTiro >= chefe.intervaloTiro) {
      chefeAtirarFlecha(chefe.x, chefe.y, chefe.direcaoOlhar, chefe.velocidadeFlecha);
      chefe.cooldownTiro = 0;
    }
  }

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

  // Carona: parado sobre o chefe, acompanha o movimento dele
  if (heroi.sobreChefe && !movendoHorizontal && deltaChefeX !== 0) {
    heroi.x += deltaChefeX;
    aplicarColisaoHorizontalBlocos();
  }

  // Movimento horizontal normal
  heroi.x += heroi.vx;
  aplicarColisaoHorizontalBlocos();

  if (!heroi.sobreChefe && checarColisao(heroi, chefe)) {
    if (heroi.vx > 0) heroi.x = chefe.x - heroi.largura;
    if (heroi.vx < 0) heroi.x = chefe.x + chefe.largura;
  }

  // Física vertical e gravidade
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
  espinhos.forEach(e => {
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
    }
  });

  // 2. Baú: toque físico dá recompensa
  if (bauAtivo && window.bauPosicaoAtual) {
    if (checarColisao(heroi, window.bauPosicaoAtual)) {
      bauAtivo = false;
      elBau.classList.add("escondido");
      pontuacao += 500;
      heroi.vida = Math.min(heroi.vidaMax, heroi.vida + 30);
    }
  }

  // 3. Baú: ataque destrói sem recompensa
  if (bauAtivo && window.bauPosicaoAtual) {
    listaAtaquesFaca.forEach(f => {
      if (checarColisao(f, window.bauPosicaoAtual)) {
        bauAtivo = false;
        elBau.classList.add("escondido");
      }
    });

    listaFlechasHeroi.forEach(fl => {
      if (checarColisao(fl, window.bauPosicaoAtual)) {
        bauAtivo = false;
        elBau.classList.add("escondido");
      }
    });
  }

  // 4. Ataques no Chefe
  for (let i = listaAtaquesFaca.length - 1; i >= 0; i--) {
    let f = listaAtaquesFaca[i];
    if (checarColisao(f, chefe)) {
      chefe.vida -= f.dano || 15;
      if (f.comboQuatroX) {
        pontuacao += 200;
      }
      f.el.remove();
      listaAtaquesFaca.splice(i, 1);
      checarVitoria();
    }
  }

  for (let i = listaFlechasHeroi.length - 1; i >= 0; i--) {
    let fl = listaFlechasHeroi[i];
    if (checarColisao(fl, chefe)) {
      chefe.vida -= 25;
      fl.el.remove();
      listaFlechasHeroi.splice(i, 1);
      checarVitoria();
    }
  }

  // 5. Flechas do Chefe no Herói
  for (let i = listaFlechasChefe.length - 1; i >= 0; i--) {
    let fc = listaFlechasChefe[i];
    if (checarColisao(fc, heroi)) {
      aplicarDanoHeroi(15);
      fc.el.remove();
      listaFlechasChefe.splice(i, 1);
    }
  }
}

function aplicarDanoHeroi(qtd) {
  heroi.vida -= qtd;
  if (heroi.vida <= 0) {
    heroi.vida = 0;
    finalizarJogo(false);
  }
}

function checarVitoria() {
  if (chefe.vida <= 0) {
    chefe.vida = 0;
    pontuacao += 1000;
    finalizarJogo(true);
  }
}

function atualizarHUD() {
  const pctHeroi = Math.max(0, (heroi.vida / heroi.vidaMax) * 100);
  document.getElementById("barra-vida-heroi").style.width = pctHeroi + "%";
  document.getElementById("hud-texto-vida-heroi").innerText = `${Math.ceil(heroi.vida)} HP`;

  const pctChefe = Math.max(0, (chefe.vida / chefe.vidaMax) * 100);
  document.getElementById("barra-vida-chefe").style.width = pctChefe + "%";
  document.getElementById("hud-texto-vida-chefe").innerText = `${Math.ceil(chefe.vida)} HP`;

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
    msg.innerText = `Você derrotou ${document.getElementById("hud-nome-chefe").innerText} e somou ${pontuacao} pontos!`;
  } else {
    titulo.innerText = "GAME OVER";
    titulo.style.color = "#e74c3c";
    msg.innerText = `Sua jornada acabou... Pontuação final: ${pontuacao}.`;
  }
}

configurarControlesLaterais();
requestAnimationFrame(loop);