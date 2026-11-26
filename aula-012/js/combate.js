// SISTEMA DE OFENSIVAS, PROJÉTEIS E COMBATE MODULAR

let listaAtaquesFaca = [];
let listaFlechasHeroi = [];
let listaFlechasChefe = [];

let tempoCargaArco = 0;
let pressionandoArco = false;

// EXECUTAR ATAQUE COM FACA (TECLA F)
function executarAtaqueFaca(posX, posY, direcao) {
  const elMundo = document.getElementById("mundo");
  const elAtaque = document.createElement("div");
  elAtaque.className = "ataque-faca";

  const facaX = direcao === 1 ? posX + 32 : posX - 24;
  const facaY = posY + 12;

  const ataque = {
    x: facaX,
    y: facaY,
    largura: 24,
    altura: 8,
    tempoVida: 12,
    el: elAtaque
  };

  elAtaque.style.left = ataque.x + "px";
  elAtaque.style.bottom = ataque.y + "px";
  elMundo.appendChild(elAtaque);

  listaAtaquesFaca.push(ataque);
  return ataque;
}

// INICIAR CARGA DO ARCO (TECLA E)
function iniciarCargaArco() {
  pressionandoArco = true;
  tempoCargaArco = 0;
}

// DISPARAR ARCO (SOLTAR TECLA E)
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

// ATUALIZAR ATAQUES E PROJÉTEIS (COM COLISÃO NOS BLOCOS)
function atualizarCombate(blocos) {
  if (pressionandoArco) {
    tempoCargaArco++;
  }

  // 1. Facas
  for (let i = listaAtaquesFaca.length - 1; i >= 0; i--) {
    let f = listaAtaquesFaca[i];
    f.tempoVida--;
    if (f.tempoVida <= 0) {
      f.el.remove();
      listaAtaquesFaca.splice(i, 1);
    }
  }

  // 2. Flechas do Herói (Verifica colisão com o mundo e blocos)
  for (let i = listaFlechasHeroi.length - 1; i >= 0; i--) {
    let fl = listaFlechasHeroi[i];
    fl.x += fl.vx;
    fl.y += fl.vy;
    fl.vy -= 0.4; // Gravidade

    fl.el.style.left = fl.x + "px";
    fl.el.style.bottom = fl.y + "px";

    // Colisão com os blocos do cenário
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

    // Remover se bater no chão, num bloco ou sair da tela
    if (fl.y <= 0 || colidiuComBloco || fl.x < -50 || fl.x > 1850) {
      fl.el.remove();
      listaFlechasHeroi.splice(i, 1);
    }
  }

  // 3. Flechas do Chefe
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

function chefeAtirarFlecha(cx, cy, direcaoParaHeroi) {
  const elMundo = document.getElementById("mundo");
  const elFlecha = document.createElement("div");
  elFlecha.className = "flecha-chefe";

  const flecha = {
    x: direcaoParaHeroi === 1 ? cx + 60 : cx - 18,
    y: cy + 25,
    vx: 7 * direcaoParaHeroi,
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