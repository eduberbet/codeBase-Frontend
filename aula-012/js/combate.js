// SISTEMA DE OFENSIVAS, PROJÉTEIS E COMBATE MODULAR

let listaAtaquesFaca = [];
let listaFlechasHeroi = [];
let listaFlechasChefe = [];

let tempoCargaArco = 0;
let pressionandoArco = false;

// EXECUTAR ATAQUE COM FACA (NORMAL OU MERGULHADO NO AR COM BAIXO)
// Se o herói usou pulo duplo a partir do topo do Chefe e atacou para baixo, aplica dano 4x
function executarAtaqueFaca(
  posX,
  posY,
  direcao,
  noChao = true,
  mergulhando = false,
  comboQuatroXChefe = false
) {
  const elMundo = document.getElementById("mundo");
  const elAtaque = document.createElement("div");

  const ataqueMergulho = !noChao && mergulhando;
  elAtaque.className = ataqueMergulho ? "ataque-faca-mergulho" : "ataque-faca";

  const facaX = ataqueMergulho
    ? posX + 11
    : (direcao === 1 ? posX + 32 : posX - 24);

  const facaY = ataqueMergulho
    ? posY - 22
    : posY + 12;

  const danoBase = 15;
  const danoFinal = ataqueMergulho
    ? (comboQuatroXChefe ? danoBase * 4 : danoBase * 2)
    : danoBase;

  const ataque = {
    x: facaX,
    y: facaY,
    largura: ataqueMergulho ? 10 : 24,
    altura: ataqueMergulho ? 24 : 8,
    dano: danoFinal,
    mergulho: ataqueMergulho,
    comboQuatroX: ataqueMergulho && comboQuatroXChefe,
    tempoVida: 12,
    el: elAtaque
  };

  elAtaque.style.left = ataque.x + "px";
  elAtaque.style.bottom = ataque.y + "px";
  elMundo.appendChild(elAtaque);

  listaAtaquesFaca.push(ataque);
  return ataque;
}

function iniciarCargaArco() {
  pressionandoArco = true;
  tempoCargaArco = 0;
}

function soltarCargaArco(posX, posY, direcao) {
  if (!pressionandoArco) return;
  pressionandoArco = false;

  const elMundo = document.getElementById("mundo");
  const elFlecha = document.createElement("div");
  elFlecha.className = "flecha-heroi";

  let direcaoTiro = direcao;
  let velX = 0;
  let velY = 0;

  if (tempoCargaArco < 15) {
    direcaoTiro = -direcao;
    velX = 6 * direcaoTiro;
    velY = 4;
  } else {
    let multiplicador = Math.min(tempoCargaArco / 40, 1.5);
    velX = (10 + (8 * multiplicador)) * direcao;
    velY = 5 + (3 * multiplicador);
  }

  const flecha = {
    x: direcaoTiro === 1 ? posX + 32 : posX - 16,
    y: posY + 14,
    vx: velX,
    vy: velY,
    largura: 16,
    altura: 4,
    el: elFlecha
  };

  elFlecha.style.left = flecha.x + "px";
  elFlecha.style.bottom = flecha.y + "px";
  elMundo.appendChild(elFlecha);

  listaFlechasHeroi.push(flecha);
  tempoCargaArco = 0;
}

function atualizarCombate(blocos) {
  if (pressionandoArco) {
    tempoCargaArco++;
  }

  for (let i = listaAtaquesFaca.length - 1; i >= 0; i--) {
    let f = listaAtaquesFaca[i];
    f.tempoVida--;
    if (f.tempoVida <= 0) {
      f.el.remove();
      listaAtaquesFaca.splice(i, 1);
    }
  }

  for (let i = listaFlechasHeroi.length - 1; i >= 0; i--) {
    let fl = listaFlechasHeroi[i];
    fl.x += fl.vx;
    fl.y += fl.vy;
    fl.vy -= 0.4;

    fl.el.style.left = fl.x + "px";
    fl.el.style.bottom = fl.y + "px";

    let colidiuComBloco = false;
    for (let b of blocos) {
      if (
        fl.x < b.x + b.largura &&
        fl.x + fl.largura > b.x &&
        fl.y < b.y + b.altura &&
        fl.y + fl.altura > b.y
      ) {
        colidiuComBloco = true;
        break;
      }
    }

    if (fl.y <= 0 || colidiuComBloco || fl.x < -50 || fl.x > 1850) {
      fl.el.remove();
      listaFlechasHeroi.splice(i, 1);
    }
  }

  for (let i = listaFlechasChefe.length - 1; i >= 0; i--) {
    let fc = listaFlechasChefe[i];
    fc.x += fc.vx;
    fc.el.style.left = fc.x + "px";

    if (fc.x < -50 || fc.x > 1850) {
      fc.el.remove();
      listaFlechasChefe.splice(i, 1);
    }
  }
}

function chefeAtirarFlecha(cx, cy, direcaoParaHeroi, velocidadeFlecha = 7) {
  const elMundo = document.getElementById("mundo");
  const elFlecha = document.createElement("div");
  elFlecha.className = "flecha-chefe";

  const flecha = {
    x: direcaoParaHeroi === 1 ? cx + 60 : cx - 18,
    y: cy + 25,
    vx: velocidadeFlecha * direcaoParaHeroi,
    largura: 18,
    altura: 6,
    el: elFlecha
  };

  elFlecha.style.left = flecha.x + "px";
  elFlecha.style.bottom = flecha.y + "px";
  elMundo.appendChild(elFlecha);

  listaFlechasChefe.push(flecha);
}

function limparProjeteis() {
  listaAtaquesFaca.forEach(a => a.el.remove());
  listaFlechasHeroi.forEach(f => f.el.remove());
  listaFlechasChefe.forEach(f => f.el.remove());
  listaAtaquesFaca = [];
  listaFlechasHeroi = [];
  listaFlechasChefe = [];
}