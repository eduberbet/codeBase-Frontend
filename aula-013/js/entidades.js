// GESTÃO DE ENTIDADES DO CENÁRIO EM PISTA LONGA (1800PX - PROCEDURAL)

let blocos = [];
let espinhos = [];
let bauJaUsadoNoAndar = false;

function gerarPosicaoAleatoria(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function criarEspinhoVisual(elMundo, x, y, orientacao = "cima") {
  const largura = orientacao === "cima" ? 20 : 16;
  const altura = 20;

  const esp = { x, y, largura, altura, orientacao };
  espinhos.push(esp);

  const elEsp = document.createElement("div");
  if (orientacao === "esquerda") {
    elEsp.className = "espinho-esquerda";
  } else if (orientacao === "direita") {
    elEsp.className = "espinho-direita";
  } else {
    elEsp.className = "espinho";
  }

  elEsp.style.left = esp.x + "px";
  elEsp.style.bottom = esp.y + "px";
  elMundo.appendChild(elEsp);
}

function inicializarEntidades(manterEstadoBau = false) {
  const elMundo = document.getElementById("mundo");

  if (!manterEstadoBau) {
    bauJaUsadoNoAndar = false;
  }

  // Limpar entidades antigas do DOM
  document.querySelectorAll(".bloco, .espinho, .espinho-esquerda, .espinho-direita").forEach(el => el.remove());
  blocos = [];
  espinhos = [];

  // 1. Chão contínuo principal
  const chao = { x: 0, y: 0, largura: 1800, altura: 30 };
  blocos.push(chao);
  const elChao = document.createElement("div");
  elChao.className = "bloco";
  elChao.style.left = chao.x + "px";
  elChao.style.bottom = chao.y + "px";
  elChao.style.width = chao.largura + "px";
  elChao.style.height = chao.altura + "px";
  elMundo.appendChild(elChao);

  // 2. Plataformas Flutuantes Procedurais
  const posicoesXPlataformas = [250, 550, 850, 1150, 1460];
  const alturasPlataformas = [120, 180, 130, 200, 100];

  posicoesXPlataformas.forEach((posX, index) => {
    const larguraPlat = gerarPosicaoAleatoria(140, 180);
    const alturaPlat = alturasPlataformas[index];

    const bloco = { x: posX, y: alturaPlat, largura: larguraPlat, altura: 20 };
    blocos.push(bloco);

    const elBloco = document.createElement("div");
    elBloco.className = "bloco";
    elBloco.style.left = bloco.x + "px";
    elBloco.style.bottom = bloco.y + "px";
    elBloco.style.width = bloco.largura + "px";
    elBloco.style.height = bloco.altura + "px";
    elMundo.appendChild(elBloco);

    // Probabilidade de ponta lateral: 50% nas próximas ao Chefe, 40% nas demais
    const proximaAoChefe = posX >= 1100;
    const chancePontaLateral = proximaAoChefe ? 0.5 : 0.4;

    if (Math.random() < chancePontaLateral) {
      const lado = Math.random() < 0.5 ? "esquerda" : "direita";
      const espX = lado === "esquerda" ? bloco.x - 16 : bloco.x + bloco.largura;
      const espY = bloco.y;
      criarEspinhoVisual(elMundo, espX, espY, lado);
    }
  });

  // 3. Espinhos Procedurais no Chão
  const posEspinhos = [380, 670, 950, 1300];
  posEspinhos.forEach(px => {
    criarEspinhoVisual(elMundo, px, 30, "cima");
  });

  // 4. Baú Posicionado Aleatoriamente (não renasce se já foi usado neste andar)
  const elBau = document.getElementById("bau");
  if (bauJaUsadoNoAndar) {
    bauAtivo = false;
    window.bauPosicaoAtual = null;
    elBau.classList.add("escondido");
    return;
  }

  bauAtivo = true;
  elBau.classList.remove("escondido");

  const plataformaSorteada = blocos[gerarPosicaoAleatoria(2, 4)];
  const bauX = plataformaSorteada.x + (plataformaSorteada.largura / 2) - 14;
  const bauY = plataformaSorteada.y + plataformaSorteada.altura;

  elBau.style.left = bauX + "px";
  elBau.style.bottom = bauY + "px";

  window.bauPosicaoAtual = { x: bauX, y: bauY, largura: 28, altura: 24 };
}