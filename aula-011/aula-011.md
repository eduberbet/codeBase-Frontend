# 🎮 Aula 011: Arquitetura Modular, Física de Parábola e o Confronto com o Chefe

---

## 🎯 Objetivos de Aprendizagem

Nesta aula, damos um salto qualitativo na engenharia do nosso jogo. Saímos de um protótipo de fase estática para uma **estrutura modular profissional** com pista longa (*scrolling*), física balística real e inteligência artificial reativa. Ao final desta aula, você saberá:

1. **Estruturar projetos profissionais em pastas** (`css/` e `js/`), aplicando o princípio da Separação de Responsabilidades (*Separation of Concerns*).
2. **Implementar Câmera Dinâmica (*Scrolling*)** em uma pista de `1800px`, mantendo a HUD fixa enquanto o mundo desliza.
3. **Aplicar Game Design e Feedback Visual**, criando o indicador direcional (o "olho" do herói) e a customização de cores via DOM.
4. **Programar Física Balística (Parábola) e Colisão de Projéteis**, impedindo que flechas atravessem blocos sólidos e transformando um *bug* de disparo rápido em **Recuo Tático (*Kiting*)**.
5. **Desenvolver IA com Linha de Visão (*Line of Sight*)**, fazendo o Chefe patrulhar e atacar apenas quando detecta o Herói, além de permitir interação física sólida (subir no Chefe).

---

## 🏛️ 1. Arrumando a Casa: Estrutura de Pastas Profissional

Até a Aula 010, todos os arquivos ficavam soltos na pasta raiz. Conforme o código cresce, manter estilos, lógica de cenário, combate e motor principal misturados transforma o projeto em um "código espaguete" difícil de debugar.

Na engenharia de software profissional, organizamos os arquivos por **domínio e responsabilidade**:

```text
meu-jogo/
│
├── index.html              <-- Estrutura semântica, Menus e HUD
│
├── css/
│   ├── style-menus.css     <-- Estilos de Overlays, Cards e Temas (A11y)
│   └── style-jogo.css      <-- Estilos da Arena, Câmera, Entidades e Projéteis
│
└── js/
    ├── entidades.js        <-- Geração procedural de plataformas, espinhos e baú
    ├── combate.js          <-- Sistema de faca, arco (parábola) e projéteis
    └── jogo.js             <-- Motor principal (Loop 60 FPS, Câmera, Física e IA)
```

### ⚠️ Atenção à Ordem de Carregamento no `index.html`
Como estamos trabalhando com JavaScript puro (*Vanilla JS*) sem ferramentas de empacotamento (*bundlers*), a ordem das tags `<script>` no final do `index.html` é vital. O motor principal (`jogo.js`) precisa que as funções de `entidades.js` e `combate.js` já existam na memória antes de iniciar:

```html
  <!-- ORDEM CORRETA DOS SCRIPTS -->
  <script src="js/entidades.js"></script>
  <script src="js/combate.js"></script>
  <script src="js/jogo.js"></script>
</body>
```

---

## 🎥 2. Pista Longa (`1800px`) e Câmera de *Scrolling*

Na versão anterior, toda a ação ocorria em uma caixa fixa de `800px`. Para criar uma sensação real de aventura e exploração até encontrar o Chefe, expandimos o elemento `#mundo` para **`1800px` de largura** como era antes, dentro de uma janela (`#container-jogo`) de `800px` com `overflow: hidden`.

### Como a Câmera Acompanha o Herói (`js/jogo.js`)
A cada quadro (*frame*), calculamos o deslocamento horizontal do mundo baseado na posição `X` do herói, travando os limites para que a câmera não mostre o "vazio" fora do mapa:

```javascript
function atualizarCamera() {
  // Mantém o herói centralizado próximo ao pixel 380 da tela
  let posCam = heroi.x - 380;
  
  // Trava o limite esquerdo (início da pista) e direito (1800 - 800 = 1000)
  if (posCam < 0) posCam = 0;
  if (posCam > 1000) posCam = 1000;

  // Desloca o cenário na direção oposta ao movimento do herói
  elMundo.style.left = -posCam + "px";
}
```
> **Por que o `#hud-topo` não sai da tela?** Porque no `index.html`, a HUD está posicionada dentro de `#container-jogo` com `position: absolute` e `z-index: 10`, *fora* da div `#mundo` que desliza. Isso é o padrão da indústria para interfaces fixas (*HUD Overlay*).

---

## 🎨 3. Game Design Visual: O Olho Direcional e Customização

Quando o herói é representado por uma forma geométrica circular, o jogador precisa de uma pista visual imediata (*affordance*) para saber para qual lado o ataque será disparado.

1. **Customização no Menu:** Capturamos o valor hexadecimal do `<select id="select-cor">` (com 4 opções: Roxo Místico, Verde Esmeralda, Azul Cibernético e Laranja Fogo) e aplicamos diretamente no DOM via `elHeroi.style.backgroundColor = configuracoes.corHeroi;`.
2. **O Olho Dinâmico (`js/jogo.js`):** Sempre que o jogador pressiona `A`/`Seta Esquerda` ou `D`/`Seta Direita`, atualizamos `heroi.direcaoOlhar` (`1` ou `-1`) e reposicionamos a `<div id="olho-heroi">`:

```javascript
if (heroi.direcaoOlhar === 1) {
  elOlhoHeroi.style.left = "auto";
  elOlhoHeroi.style.right = "6px"; // Olhando para a direita
} else {
  elOlhoHeroi.style.right = "auto";
  elOlhoHeroi.style.left = "6px";  // Olhando para a esquerda
}
```

---

## 🏹 4. Física Balística (Parábola) e o "Bug" que Virou Feature

Em `js/combate.js`, evoluímos o sistema de combate para usar teclas ergonômicas próximas ao `WASD`: **`F`** para ataque rápido de faca e **`E`** para tensionar e disparar o arco.

### A Parábola e Colisão com o Cenário
Diferente de um tiro laser em linha reta, uma flecha sofre ação da gravidade (`vy -= 0.4` a cada frame) e **não pode atravessar paredes ou plataformas flutuantes** como um fantasma. Por isso, passamos o array `blocos` para dentro de `atualizarCombate(blocos)`:

```javascript
// Trecho de js/combate.js: Atualização balística e colisão física da flecha
fl.x += fl.vx;
fl.y += fl.vy;
fl.vy -= 0.4; // Gravidade puxando a flecha para baixo (cria a parábola)

// Verifica se a flecha atingiu algum bloco ou plataforma flutuante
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
```

### Transformando um Bug em Mecânica: Recuo Tático (*Kiting*)
Durante os testes da Aula 010, notamos que um toque ultrarrápido na tecla do arco (`tempoCargaArco < 15` quadros) fazia a flecha sair para trás e não para cima atingindo o proprio heroi (punição por clicar rapido demais). Em vez de descartar esse comportamento, nós o lapidamos como uma habilidade tática oficial: **o jogador pode fugir do Chefe para a esquerda e dar um toque rápido em `E` para atirar para trás enquanto corre!**

---

## 🎲 5. Geração Procedural de Plataformas e Baús (`js/entidades.js`)

Para garantir rejogabilidade (*replayability*), não deixamos o cenário totalmente estático. Na função `inicializarEntidades()`, geramos larguras variadas para as plataformas e sorteamos em qual plataforma intermediária o **Baú de Tesouro** vai aparecer:

```javascript
// Sorteia uma plataforma entre a 2ª e a 4ª para posicionar o baú
let plataformaSorteada = blocos[gerarPosicaoAleatoria(2, 4)];
let bauX = plataformaSorteada.x + (plataformaSorteada.largura / 2) - 14;
let bauY = plataformaSorteada.y + plataformaSorteada.altura;

// Salvamos as coordenadas reais para a detecção de colisão em jogo.js
window.bauPosicaoAtual = { x: bauX, y: bauY, largura: 28, altura: 24 };
```
* **Regra de Interação com o Baú:** Se o herói **encostar** no baú, ganha `+500 PTS` e recupera `+30 HP`. Porém, se o herói **atacar** o baú com faca ou flecha, o baú é destruído sem entregar a recompensa!

---

## 👹 6. Inteligência Artificial do Chefe e Solidez Física (`js/jogo.js`)

Um erro clássico de *Game Design* é fazer um inimigo fora da tela atirar projéteis "do além" contra o jogador. Para evitar isso, implementamos uma **Linha de Visão (*Line of Sight*)**:

```javascript
function atualizarIAChefe() {
  // O Chefe só entra em modo de combate quando o Herói está a menos de 550px
  let heroiViuChefe = heroi.x >= chefe.x - 550;

  if (heroiViuChefe) {
    // Patrulha horizontal entre os limites da arena final
    chefe.x += chefe.vx;
    if (chefe.x >= chefe.limiteDireita || chefe.x <= chefe.limiteEsquerda) {
      chefe.vx = -chefe.vx;
    }

    // Mira dinamicamente na direção onde o Herói se encontra
    chefe.direcaoOlhar = heroi.x < chefe.x ? -1 : 1;
    chefe.cooldownTiro++;

    if (chefe.cooldownTiro >= 100) {
      chefeAtirarFlecha(chefe.x, chefe.y, chefe.direcaoOlhar);
      chefe.cooldownTiro = 0;
    }
  }
}
```

### Chefe Sólido (Interação Física)
Além de receber dano de facas (`-15 HP`) e flechas (`-25 HP`), tratamos o corpo do Chefe como uma entidade sólida na física vertical (`atualizarFisicaHeroi()`). Isso impede que o Chefe seja um "fantasma" e permite que o Herói pule e pouse em cima dele para manobras aéreas:

```javascript
// Permite que o Herói pouse e fique em cima do topo do Chefe
if (checarColisao(heroi, chefe)) {
  if (heroi.vy < 0 && heroi.y >= chefe.y + chefe.altura - 15) {
    heroi.y = chefe.y + chefe.altura;
    heroi.vy = 0;
    heroi.noChao = true;
  }
}
```

---

## 🧰 7. Onde Encontrar o Código Completo?

> 📂 **Lembrete de Organização:** Seguindo o padrão de todas as aulas do nosso curso, o **código-fonte completo e testado** de todos os 6 arquivos (`index.html`, `css/style-menus.css`, `css/style-jogo.css`, `js/entidades.js`, `js/combate.js` e `js/jogo.js`) está disponível na pasta dedicada da **Aula 011** no repositório do projeto. Compare os trechos explicados acima com os arquivos completos para consolidar seu aprendizado!

---

## 💻 Exercícios Práticos de Fixação

1. **Novas Cores de Herói:** No arquivo `index.html`, adicione mais duas opções no `<select id="select-cor">`: **Rosa Choque** (`#fd79a8`) e **Amarelo Raio** (`#f1c40f`). Teste ambas na arena.
2. **Calibrando a Balística:** No arquivo `js/combate.js`, altere a força da gravidade da flecha de `fl.vy -= 0.4` para `fl.vy -= 0.25`. Observe como o alcance horizontal da parábola aumenta e como isso facilita acertar o Chefe à distância.
3. **Efeito Visual de Dano no Olho:** No arquivo `js/jogo.js`, dentro da função `aplicarDanoHeroi(qtd)`, faça o `elOlhoHeroi` mudar a cor de fundo para `#e74c3c` (vermelho) por `200ms` usando `setTimeout`, voltando para `#ffffff` em seguida.

---

## 🔥 Bloco Hardcore: Arquitetura, Armadilhas de Escopo e Engenharia por Baixo dos Panos

Se você chegou até aqui e o jogo está rodando liso, você já domina o fluxo principal da aplicação. Este bloco é para quem quer entender **por que** certos bugs acontecem em projetos modulares com Vanilla JS e como pensar como um engenheiro de software na hora de escalar o código.

---

### 1. A Anatomia de um Bug Modular: Por que o Código Quebrou Antes de Funcionar?

Quando dividimos um projeto em vários arquivos (`entidades.js`, `combate.js`, `jogo.js`), ganhamos organização, mas abrimos espaço para **bugs de fronteira entre módulos**. Na refatoração desta aula, passamos por três armadilhas clássicas de desenvolvimento:

* **Desacoplamento de estado e colisão:** Criar um elemento visual na tela (`appendChild`) não significa que o motor de física sabe que ele existe. A colisão só acontece quando o objeto lógico (com `x`, `y`, `largura`, `altura`) está em um array acessível no loop principal e é testado contra os alvos no quadro certo.
* **Mundo comprimido vs. Câmera com *Scrolling*:** Se o contêiner `#mundo` tem a mesma largura da janela (`800px`), tudo aparece espremido na mesma tela e não há deslocamento lateral. Ao expandir `#mundo` para `1800px` e mover `elMundo.style.left` com base na posição do herói (`posCam`), criamos a ilusão de câmera acompanhando a ação.
* **Inimigo estático e sem percepção:** Um chefe que não altera suas coordenadas `x` e dispara a esmo de qualquer distância quebra a imersão. Vincular o comportamento do chefe a uma distância de ativação (`heroi.x >= chefe.x - 550`) cria **Linha de Visão (*Line of Sight*)**, fazendo a luta começar no momento certo.

---

### 2. Física Balística e Colisão de Projéteis no Cenário

Uma flecha em um jogo de plataforma não é apenas um retângulo que anda para o lado. Para que o arco pareça responsivo e tático, ele combina três camadas:

1. **Vetor inicial baseado no tempo de carga (`tempoCargaArco`):** Toques curtos geram o **recuo tático** (disparo invertido para trás); cargas maiores aumentam impulso horizontal e vertical.
2. **Integração de gravidade por quadro:** A cada execução do loop, a velocidade vertical (`vy`) sofre redução contínua (`vy -= 0.4`), curvando a trajetória em parábola.
3. **Interrupção por obstáculo:** Se a flecha atravessasse blocos flutuantes sem ser testada contra eles, o jogador atiraria através de paredes. Verificar a colisão AABB da flecha contra o array `blocos` faz o cenário ter peso real.

```javascript
// Exemplo conceitual: flecha testada contra blocos e limites do mundo
let colidiuComBloco = blocos.some(b =>
  fl.x < b.x + b.largura &&
  fl.x + fl.largura > b.x &&
  fl.y < b.y + b.altura &&
  fl.y + fl.altura > b.y
);

if (fl.y <= 0 || colidiuComBloco || fl.x < -50 || fl.x > 1850) {
  fl.el.remove();
  listaFlechasHeroi.splice(i, 1);
}
3. Variáveis Globais no Navegador: Vantagem Didática vs. Risco Real
Nesta fase do curso, usamos variáveis e funções no escopo global porque não estamos usando um bundler nem módulos ES (import/export). Isso facilita muito para o iniciante enxergar onde cada dado vive logo no começo da jornada.

Porém, em aplicações grandes, depender de variáveis globais soltas pode gerar colisão de nomes (dois arquivos tentando usar o mesmo nome de variável ou função) e dificultar rastrear quem alterou um estado.

Regra de ouro para manter a ordem: A ordem das tags <script> no index.html importa! entidades.js e combate.js precisam ser carregados antes de jogo.js para que as funções existam quando o loop começar.

Visão de futuro: Conforme o projeto avançar para sistemas maiores (como novos tipos de chefe, escolhas de atributos e múltiplos andares), manter cada arquivo com uma responsabilidade clara será o que vai impedir o código de virar um "espaguete".

4. Desafios Hardcore (Para Quem Quer ir Além)
A Carona no Chefe (Moving Platform): Quando o herói pousa em cima do chefe (heroi.y >= chefe.y + chefe.altura - 15 e heroi.vy <= 0), some o deslocamento horizontal do chefe (chefe.vx) à posição x do herói para ele "viajar" sobre o chefe durante a patrulha.

Indicador Visual de Carga do Arco: Enquanto pressionandoArco for verdadeiro, mude sutilmente a borda ou o brilho do herói (ou exiba o tempo de carga no HUD) para o jogador sentir visualmente quando passou do recuo tático para o tiro parabólico carregado.

Bloqueio de Flechas do Chefe por Blocos: Assim como as flechas do herói param nos blocos, experimente aplicar a mesma verificação de colisão com blocos nas listaFlechasChefe — e avalie se isso deixa o combate mais justo ou fácil demais!