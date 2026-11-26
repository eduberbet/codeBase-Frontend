// GESTÃO DE ENTIDADES DO CENÁRIO EM PISTA LONGA (1800px - PROCEDURAL)

let blocos = [];
let espinhos = [];

function gerarPosicaoAleatoria(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function inicializarEntidades() {
  const elMundo = document.getElementById("mundo");

  // Limpar entidades antigas do DOM
  document.querySelectorAll(".bloco, .espinho").forEach(el => el.remove());
  blocos = [];
  espinhos = [];

  // 1. Chão contínuo principal
  const chao = { x: 0, y: 0, largura: 1800, altura: 30 };
  blocos.push(chao);
  let elChao = document.createElement("div");
  elChao.className = "bloco";
  elChao.style.left = chao.x + "px";
  elChao.style.bottom = chao.y + "px";
  elChao.style.width = chao.largura + "px";
  elChao.style.height = chao.altura + "px";
  elMundo.appendChild(elChao);

  // 2. Plataformas Flutuantes Procedurais (Espalhadas pela pista até próximo ao chefe)
  let posicoesXPlataformas = [250, 550, 850, 1150, 1400];
  let alturasPlataformas = [120, 180, 130, 210, 150];

  posicoesXPlataformas.forEach((posX, index) => {
    let larguraPlat = gerarPosicaoAleatoria(140, 180);
    let alturaPlat = alturasPlataformas[index];

    let bloco = { x: posX, y: alturaPlat, largura: larguraPlat, altura: 20 };
    blocos.push(bloco);

    let elBloco = document.createElement("div");
    elBloco.className = "bloco";
    elBloco.style.left = bloco.x + "px";
    elBloco.style.bottom = bloco.y + "px";
    elBloco.style.width = bloco.largura + "px";
    elBloco.style.height = bloco.altura + "px";
    elMundo.appendChild(elBloco);
  });

  // 3. Espinhos Procedurais no Chão
  let posEspinhos = [380, 670, 950, 1300];
  posEspinhos.forEach(px => {
    let esp = { x: px, y: 30, largura: 20, altura: 20 };
    espinhos.push(esp);

    let elEsp = document.createElement("div");
    elEsp.className = "espinho";
    elEsp.style.left = esp.x + "px";
    elEsp.style.bottom = esp.y + "px";
    elMundo.appendChild(elEsp);
  });

  // 4. Baú Posicionado de Forma Aleatória sobre uma das plataformas intermediárias
  const elBau = document.getElementById("bau");
  elBau.classList.remove("escondido");
  
  // Sorteia uma plataforma entre a 2ª e a 4ª para colocar o baú em cima
  let plataformaSorteada = blocos[gerarPosicaoAleatoria(2, 4)];
  let bauX = plataformaSorteada.x + (plataformaSorteada.largura / 2) - 14;
  let bauY = plataformaSorteada.y + plataformaSorteada.altura;

  elBau.style.left = bauX + "px";
  elBau.style.bottom = bauY + "px";

  // Guardamos a coordenada real do baú para checagem de colisão no jogo.js
  window.bauPosicaoAtual = { x: bauX, y: bauY, largura: 28, altura: 24 };
}