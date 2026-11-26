// MOTOR PRINCIPAL DO JOGO (COM VISÃO DE CÂMERA DO CHEFE E ATUALIZAÇÃO DE COMBATE)

let estadoJogo = "MENU";
let pontuacao = 0;
let configuracoes = {
  nome: "Herói",
  dificuldade: "normal",
  corHeroi: "#8e44ad",
  tema: "padrao"
};

let heroi = {
  x: 50,
  y: 50,
  vx: 0,
  vy: 0,
  largura: 32,
  altura: 32,
  noChao: false,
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
    if (e.code === "KeyF") {
      executarAtaqueFaca(heroi.x, heroi.y, heroi.direcaoOlhar);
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

function iniciarJogo() {
  configuracoes.nome = document.getElementById("input-nome").value || "Herói";
  configuracoes.dificuldade = document.getElementById("select-dificuldade").value;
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
  chefe.vida = chefe.vidaMax;
  chefe.x = 1600;
  pontuacao = 0;
  bauAtivo = true;

  document.getElementById("hud-nome-heroi").innerText = configuracoes.nome.toUpperCase();
  atualizarHUD();

  elTelaInicial.classList.add("escondido");
  elChefe.classList.remove("escondido");

  inicializarEntidades();
  limparProjeteis();
  
  heroi.x = 50;
  heroi.y = 50;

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

function loop() {
  if (estadoJogo === "JOGANDO") {
    atualizarFisicaHeroi();
    atualizarIAChefe();
    atualizarCombate(blocos); // Passa os blocos para colisão de flechas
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

function atualizarFisicaHeroi() {
  if (teclas["ArrowRight"] || teclas["KeyD"]) {
    heroi.vx = 4.5;
    heroi.direcaoOlhar = 1;
  } else if (teclas["ArrowLeft"] || teclas["KeyA"]) {
    heroi.vx = -4.5;
    heroi.direcaoOlhar = -1;
  } else {
    heroi.vx = 0;
  }

  if ((teclas["ArrowUp"] || teclas["Space"] || teclas["KeyW"]) && heroi.noChao) {
    heroi.vy = 12;
    heroi.noChao = false;
  }

  heroi.vy -= 0.6;

  // Horizontal com Blocos
  heroi.x += heroi.vx;
  blocos.forEach(b => {
    if (checarColisao(heroi, b)) {
      if (heroi.vx > 0) heroi.x = b.x - heroi.largura;
      if (heroi.vx < 0) heroi.x = b.x + b.largura;
    }
  });

  if (checarColisao(heroi, chefe)) {
    if (heroi.vx > 0) heroi.x = chefe.x - heroi.largura;
    if (heroi.vx < 0) heroi.x = chefe.x + chefe.largura;
  }

  // Vertical com Blocos
  heroi.y += heroi.vy;
  heroi.noChao = false;
  blocos.forEach(b => {
    if (checarColisao(heroi, b)) {
      if (heroi.vy < 0) {
        heroi.y = b.y + b.altura;
        heroi.vy = 0;
        heroi.noChao = true;
      } else if (heroi.vy > 0) {
        heroi.y = b.y - heroi.altura;
        heroi.vy = 0;
      }
    }
  });

  if (checarColisao(heroi, chefe)) {
    if (heroi.vy < 0 && heroi.y >= chefe.y + chefe.altura - 15) {
      heroi.y = chefe.y + chefe.altura;
      heroi.vy = 0;
      heroi.noChao = true;
    }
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

// IA DO CHEFE COM CONDIÇÃO DE VISÃO (LINHA DE VISÃO)
function atualizarIAChefe() {
  // Verifica se o herói chegou perto o suficiente (ex: a menos de 550 pixels)
  let heroiViuChefe = heroi.x >= chefe.x - 550;

  if (heroiViuChefe) {
    chefe.x += chefe.vx;
    if (chefe.x >= chefe.limiteDireita || chefe.x <= chefe.limiteEsquerda) {
      chefe.vx = -chefe.vx;
    }

    chefe.direcaoOlhar = heroi.x < chefe.x ? -1 : 1;
    chefe.cooldownTiro++;

    if (chefe.cooldownTiro >= 100) {
      chefeAtirarFlecha(chefe.x, chefe.y, chefe.direcaoOlhar);
      chefe.cooldownTiro = 0;
    }
  }

  elChefe.style.left = chefe.x + "px";
  elChefe.style.bottom = chefe.y + "px";
}

function checarTodasColisoes() {
  // 1. Espinhos
  espinhos.forEach(e => {
    if (checarColisao(heroi, e)) {
      aplicarDanoHeroi(15);
      heroi.y += 8;
    }
  });

  // 2. Baú: Usando a posição dinâmica gerada no entidades.js
  if (bauAtivo && window.bauPosicaoAtual) {
    if (checarColisao(heroi, window.bauPosicaoAtual)) {
      bauAtivo = false;
      elBau.classList.add("escondido");
      pontuacao += 500;
      heroi.vida = Math.min(heroi.vidaMax, heroi.vida + 30);
    }
  }

  // 3. Baú: Atacar destrói sem recompensa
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
      chefe.vida -= 15;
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
    msg.innerText = `Você derrotou o Chefe e somou ${pontuacao} pontos!`;
  } else {
    titulo.innerText = "GAME OVER";
    titulo.style.color = "#e74c3c";
    msg.innerText = `Sua jornada acabou... Pontuação final: ${pontuacao}.`;
  }
}

requestAnimationFrame(loop);