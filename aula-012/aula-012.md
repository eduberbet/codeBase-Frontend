# codeBase: Frontend (`codeBase-frontend`)
## Aula 012 — Perfis de Chefe (com Modo Aleatório), Controles Laterais e Física de Carona

---

## 1. Introdução: A Dor da Previsibilidade e o Próximo Passo de Experiência

Seja bem-vindo à **`aula-012`**!

Ao encerrar a **Aula 011**, deixamos o nosso projeto com uma base arquitetural sólida: pastas separadas (`css/` e `js/`), módulo exclusivo para combate (`js/combate.js`), pista com *scrolling* de `1800px`, balística de arco em parábola, recuo tático (*kiting*), olho indicador de direção e a primeira luta contra um Chefe com linha de visão.

Mas, ao testar o jogo repetidas vezes com olhar crítico de desenvolvedor, três limitações ("dores") ficam evidentes:

1. **O Chefe sempre tem o mesmo ritmo:** Após duas ou três vitórias, o jogador decora o tempo exato de patrulha e disparo do Chefe. Falta variedade de comportamento e imprevisibilidade.
2. **Barreiras de entrada nos controles e falta de apoio *touch*:** Quem abre o jogo pela primeira vez não vê na tela quais teclas controlam movimentação e ataques — e quem está em uma tela sensível ao toque (*touch*) não tem controles laterais fora da arena de `800px` para jogar.
3. **Física incompleta no topo do Chefe e plataformas previsíveis:** Subir em cima do Chefe faz ele "escorregar" por baixo do Herói em vez de carregá-lo, enquanto as plataformas flutuantes funcionam sempre como zonas seguras sem risco lateral.

Nesta aula, vamos resolver cada um desses pontos sem perder a limpeza da nossa arquitetura:
* Criaremos **perfis distintos de Chefe** (*Equilibrado*, *Tank*, *Ágil* e *Aleatório*).
* Adicionaremos um **manual básico em linha única logo abaixo da HUD** e **controles táteis ("joystick") nas laterais externas** à arena de `800px` (com direcionais de um lado e ícones de espada e arco do outro).
* Implementaremos o **pulo duplo** e resgataremos o **ataque mergulhado para baixo**, criando um **combo secreto de dano `x4`** quando executado após um pulo duplo partindo do topo do Chefe (mantendo ambas as mecânicas fora do manual para recompensar quem explora os controles!).
* Implementaremos a **física de carona no Chefe** (com queda ao ser arrastado contra obstáculos) e **pontas/espinhos laterais** sorteados nas plataformas flutuantes (**50%** de chance nas próximas ao Chefe e **40%** nas demais).

---

## 2. `glossario.tech` (Novidades da Aula 012)

> 💡 *Nota: Consulte os glossários das aulas anteriores sempre que precisar relembrar conceitos já trabalhados.*

### 🧱 HTML & Acessibilidade
* **`<kbd>`**: Tag semântica utilizada para representar teclas do teclado na interface (ex: `<kbd>W</kbd>`, `<kbd>Q</kbd>`), ideal para exibir atalhos de forma clara logo abaixo da HUD.
* **`aria-label`**: Atributo de acessibilidade que dá um nome descritivo a botões ou controles visuais que usam apenas ícones (como os botões laterais de espada e arco).
* **`data-*` (Atributos de Dados)**: Atributos personalizados no HTML (ex: `data-tecla="KeyD"`) que permitem associar botões virtuais da tela diretamente aos códigos de tecla já processados pelo motor do jogo.

### 🎨 CSS & Layout Externo à Arena
* **`Layout Lateral Simétrico (Flexbox)`**: Organização em três colunas onde a arena fixa de `800px` permanece intacta no centro, ladeada pelos controles de movimentação à esquerda e pelos botões de disparo à direita.
* **`Triângulos Laterais em CSS`**: Uso de `border-top` e `border-bottom` transparentes combinados com `border-left` ou `border-right` colorido para desenhar pontas/espinhos apontados para os lados das plataformas.

### 🧠 JavaScript & Engenharia de Gameplay
* **Dicionário de Configuração (*Data-Driven Profiles*)**: Objeto literal (`PERFIS_CHEFE`) que centraliza vida, velocidade, cadência de tiro e aparência de cada tipo de Chefe, evitando múltiplos `if/else` espalhados pelo código.
* **Deslocamento Relativo (`deltaChefeX`)**: Cálculo da diferença entre a posição anterior e a posição atual do Chefe no quadro (`chefe.x - xAnterior`) para transportar o Herói de carona quando ele está parado sobre o Chefe.
* **Contador de Saltos (`pulosRestantes`)**: Controle numérico que permite executar até 2 saltos antes de tocar novamente o chão, uma plataforma ou o topo do Chefe.
* **Rastreio de Origem do Salto (`partiuDoChefe`)**: Flag que identifica se o salto/pulo duplo começou a partir do topo do Chefe, habilitando o multiplicador máximo de dano (`x4`) no ataque mergulhado.

---

## 3. Explicando as Implementações da Aula 012

### 3.1. Perfis de Chefe e Modo Aleatório (`js/jogo.js`)

Em vez de duplicar funções de IA para cada tipo de inimigo final, definimos um catálogo de perfis em um único objeto. Se o jogador escolher `random` no menu inicial, sorteamos uma das chaves do catálogo com `Math.random()`:

```javascript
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

function configurarChefeDaPartida(escolha) {
  const chaves = Object.keys(PERFIS_CHEFE);
  const chaveFinal = escolha === "random"
    ? chaves[Math.floor(Math.random() * chaves.length)]
    : escolha;

  const perfil = PERFIS_CHEFE[chaveFinal] || PERFIS_CHEFE.equilibrado;
  chefe.vidaMax = perfil.vidaMax;
  chefe.vida = perfil.vidaMax;
  chefe.vx = Math.abs(perfil.vx);
  chefe.intervaloTiro = perfil.intervaloTiro;
  chefe.velocidadeFlecha = perfil.velocidadeFlecha;

  elChefe.style.backgroundColor = perfil.corFundo;
  elChefe.style.border = perfil.borda;
  document.getElementById("hud-nome-chefe").innerText = perfil.nome;
}
```

---

### 3.2. Controles Laterais ("Joystick") e Manual Enxuto Abaixo da HUD

Mantemos a arena de `800px` preservada no centro e usamos as laterais externas para controles de toque/clique:
* **Lateral Esquerda:** Botões direcionais (`←`, `→` e `↑` pular).
* **Lateral Direita:** Botões de disparo com ícones intuitivos de **espada/faca** (`⚔️`) e **arco** (`🏹`).
* **Abaixo da HUD:** Uma linha compacta informando apenas o básico (`W A S D` — movimentação | `Q` / `E` — ataques), mantendo o **pulo duplo** e o **ataque mergulhado** em segredo para o jogador descobrir experimentando!

```html
<!-- Linha compacta abaixo da HUD -->
<div id="barra-manual">
  <span><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> — Movimentação</span>
  <span><kbd>Q</kbd> / <kbd>E</kbd> — Ataques (Faca / Arco)</span>
</div>
```

No JavaScript, conectamos os botões virtuais (`pointerdown` / `pointerup`) ao mesmo objeto `teclas` e às mesmas funções de ataque, evitando duplicar regras de física ou combate:

```javascript
// Exemplo de integração dos controles laterais com o estado existente
document.querySelectorAll("[data-tecla]").forEach(btn => {
  const codigo = btn.dataset.tecla;

  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    teclas[codigo] = true;
    acionarComandoPorCodigo(codigo);
  });

  const soltar = () => {
    teclas[codigo] = false;
    if (estadoJogo === "JOGANDO" && codigo === "KeyE") {
      soltarCargaArco(heroi.x, heroi.y, heroi.direcaoOlhar);
    }
  };

  btn.addEventListener("pointerup", soltar);
  btn.addEventListener("pointerleave", soltar);
  btn.addEventListener("pointercancel", soltar);
});
```

---

### 3.3. Pulo Duplo Secreto e o Combo `x4` Partindo do Topo do Chefe

Ao permitir `pulosMax = 2`, o jogador pode dar um segundo salto enquanto está no ar. Além disso, rastreamos se o salto começou de cima do Chefe (`heroi.partiuDoChefe`):
1. **Mergulho aéreo normal** (pular do chão/plataforma e apertar **Baixo + Faca** no ar): multiplica o dano base da faca por **`2x`**.
2. **Combo de Alta Altitude a partir do Chefe** (estar em cima do Chefe, executar o **pulo duplo** para ganhar altura extra e disparar o **ataque para baixo**): como a altura e o risco da manobra são maiores, o multiplicador sobe para **`4x`**!

```javascript
// Trecho conceitual em js/jogo.js ao acionar o ataque de faca
const segurandoBaixo = Boolean(teclas["KeyS"] || teclas["ArrowDown"]);
const saltoDuploUsado = heroi.pulosRestantes === 0;
const comboChefeX4 = !heroi.noChao && segurandoBaixo && heroi.partiuDoChefe && saltoDuploUsado;

const multiplicadorDano = comboChefeX4 ? 4 : ((!heroi.noChao && segurandoBaixo) ? 2 : 1);
const ataque = executarAtaqueFaca(
  heroi.x,
  heroi.y,
  heroi.direcaoOlhar,
  heroi.noChao,
  segurandoBaixo,
  multiplicadorDano
);

if (ataque && ataque.mergulho) {
  heroi.vy = -13;
  heroi.sobreChefe = false;
}
```

---

### 3.4. Física de Carona no Chefe com Queda ao Bater em Obstáculo

Para que o Chefe carregue o Herói quando ele está parado sobre suas costas — mas o derrube caso o Herói seja empurrado contra um obstáculo — calculamos primeiro o deslocamento horizontal do Chefe (`deltaChefeX`) e o aplicamos ao Herói antes de checar bloqueios laterais:

```javascript
// 1. Se o Herói está parado em cima do Chefe, acompanha o deslocamento dele
if (heroi.sobreChefe && !movendoHorizontal && deltaChefeX !== 0) {
  heroi.x += deltaChefeX;
  aplicarColisaoHorizontalBlocos();
}

// 2. Se um bloco barrar o Herói enquanto o Chefe continua andando por baixo,
// a sobreposição horizontal deixa de existir no frame seguinte e o Herói cai!
```

---

### 3.5. Pontas Laterais Procedurais nas Plataformas (`js/entidades.js`)

Ao gerar as plataformas flutuantes no `js/entidades.js`, sorteamos se uma plataforma ganhará uma **ponta lateral** (apontada para a esquerda ou direita) usando probabilidades distintas conforme a proximidade com a arena do Chefe:
* **Plataformas próximas ao Chefe:** **50%** de chance (`Math.random() < 0.50`), criando perigo real para quem pega carona no Chefe sem observar o cenário.
* **Demais plataformas:** **40%** de chance (`Math.random() < 0.40`).

```javascript
// Trecho de js/entidades.js: Probabilidade diferenciada de ponta lateral
const ehPlataformaProximaDoChefe = bloco.x >= 1300;
const chancePonta = ehPlataformaProximaDoChefe ? 0.50 : 0.40;

if (Math.random() < chancePonta) {
  const lado = Math.random() < 0.5 ? "esquerda" : "direita";
  const espX = lado === "esquerda" ? bloco.x - 16 : bloco.x + bloco.largura;
  const espY = bloco.y;
  criarEspinhoVisual(elMundo, espX, espY, lado);
}
```

Quando o Herói encosta em uma dessas pontas laterais (seja pulando ou sendo carregado de carona pelo Chefe), ele perde a carona, sofre dano e é repelido na direção oposta à ponta.

---

## 4. Onde Encontrar o Código Completo?

> 📂 **Lembrete de Organização:** Assim como em todas as aulas anteriores, os arquivos completos e testados da **Aula 012** (`index.html`, `css/style-menus.css`, `css/style-jogo.css`, `js/entidades.js`, `js/combate.js` e `js/jogo.js`) estão salvos na pasta dedicada da aula no repositório.

---

## 5. Exercícios Práticos de Fixação

1. **Criando um Quarto Arquétipo de Chefe:** No objeto `PERFIS_CHEFE` em `js/jogo.js`, adicione o perfil **`caotico`** (ex.: cor dourada `#f39c12`, velocidade alta e disparos muito rápidos) e inclua a opção correspondente no `<select id="select-chefe">` do `index.html`.
2. **Feedback Visual no Combo `x4`:** Quando o ataque mergulhado atingir o Chefe com multiplicador `4x`, altere temporariamente a cor de fundo do `#chefe` por `150ms` com `setTimeout` para destacar o impacto crítico.
3. **Ajustando Probabilidades de Cenário:** No `js/entidades.js`, experimente alterar a chance de pontas laterais nas plataformas próximas ao Chefe de `0.50` para `0.65` e observe como isso muda a estratégia de usar a carona no Chefe.

---

## 6. 🔥 Bloco Hardcore: Engenharia de Plataforma, Eventos Unificados e Arquitetura Orientada a Dados

### 6.1. Por que Plataformas Móveis (e Chefes) Precisam de `deltaX`?
Um erro muito comum ao programar plataformas móveis ou inimigos carregáveis é somar diretamente a velocidade teórica (`chefe.vx`) ao jogador. O problema é que, quando o Chefe atinge um limite da arena e inverte sua direção no mesmo quadro, a velocidade teórica pode divergir da distância real percorrida.

Ao calcular o **deslocamento efetivo do quadro** (`const deltaX = chefe.x - xAnterior`), garantimos conservação exata de movimento: o Herói se desloca exatamente os mesmos pixels que o Chefe se deslocou naquele frame. Se uma parede ou bloco impedir o Herói de avançar enquanto o Chefe continua se movendo, o centro de massa do Herói sai da caixa delimitadora superior do Chefe (`!estaSobrepostoHorizontalmente(heroi, chefe)`) e a gravidade assume naturalmente no mesmo ciclo.

### 6.2. Unificação de Entrada: Teclado + Pointer Events (`pointerdown` / `pointerup`)
Em vez de usar eventos separados de mouse (`mousedown`) e toque (`touchstart`) — o que costuma gerar disparos duplicados em telas híbridas — utilizamos **Pointer Events** (`pointerdown`, `pointerup`, `pointerleave`, `pointercancel`).

Mapeando cada botão lateral para o mesmo dicionário `teclas[codigo]` usado pelo teclado físico, aplicamos o padrão **Adapter**: a camada de física e combate não precisa saber se o comando veio de um teclado mecânico ou de um dedo na tela *touch*.

### 6.3. Programação Orientada a Dados (*Data-Driven Design*)
Compare manter três blocos `if (tipoChefe === 'tank') ... else if (tipoChefe === 'agil') ...` espalhados pelo motor com o uso do dicionário `PERFIS_CHEFE`:
* **Extensibilidade:** Adicionar 10 novos tipos de Chefe exige apenas inserir novas entradas no objeto de dados, sem tocar na lógica do loop a 60 FPS.
* **Preparação para o Futuro:** Essa mesma estrutura em objetos literais é a base direta para carregar configurações vindas de arquivos JSON ou de uma API *backend* (em Java ou Python) nas próximas etapas da sua formação!

### 6.4. Desafios Hardcore
1. **Indicador Sutil de Combo `x4`:** Faça o projétil/rastro do ataque mergulhado ganhar uma classe CSS extra (`.ataque-faca-critico`) quando o multiplicador for `4x`, aumentando seu brilho sem revelar a combinação no manual.
2. **Bloqueio de Touch em Desktop:** Adicione uma verificação opcional ou botão de alternância para ocultar/exibir os controles táteis laterais quando o jogador preferir jogar apenas no teclado.
3. **Ponta Lateral Destrutível?** Avalie e implemente uma regra: será que o jogador pode quebrar uma ponta lateral da plataforma usando a faca antes de subir de carona no Chefe?
