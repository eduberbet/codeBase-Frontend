# codeBase: Frontend (`codeBase-frontend`)

## Aula 013 — Escolhas de Atributos, Progressão por Andares e IA Reativa do Chefe

## 1. Introdução: A Dor da Partida Única e o Salto para Roguelike

Seja bem-vindo à **`aula-013`**!

Na **Aula 012**, demos personalidade ao combate com arquétipos distintos de Chefe (*Equilibrado*, *Tank*, *Ágil* e *Aleatório*), controles laterais tipo *joystick*, pulo duplo e ataque mergulhado secretos, além da física de carona no Chefe e pontas laterais nas plataformas.

Mas, ao jogar várias partidas seguidas, surgem novas limitações ("dores") importantes:

1. **A partida termina em um único andar:** Derrotar o Chefe encerra o jogo na hora. Não há uma jornada contínua com meta de andares, evolução gradual do Herói nem escalada de dificuldade.
2. **Atributos invisíveis e baú sem decisão tática:** O jogador não enxerga na HUD quanto de dano sua faca e seu arco causam (nem os valores do Chefe), e o baú apenas entrega um bônus fixo em vez de propor uma escolha estratégica.
3. **Estratégia repetitiva contra o Chefe:** Como o Chefe só atira flechas e não mostra para onde está olhando, o jogador pode simplesmente colar nele e apertar faca sem parar, sem punição corpo a corpo.
4. **HUD e manual disputando espaço dentro da arena:** Manter barras e texto de manual sobrepostos ao cenário reduz a área livre de visão da ação.

Nesta aula, transformaremos o projeto em uma experiência **roguelike por andares**:

* **HUD Superior e Manual Inferior Externos à Arena:** A barra de status fica acima da caixa do jogo (com `ANDAR X / META` ao centro, HP na linha superior e atributos de Faca e Arco na linha inferior para Herói e Chefe), enquanto o manual básico fica no pé, fora da área jogável.
* **Olhos no Chefe e Ataque de Faca Reativo (`3x` do Arco):** O Chefe ganha olhos que acompanham sua direção e um golpe de faca punitivo (`3x` o dano do arco), liberado por **memória permanente na *run*** (se o Herói atacar de faca) ou por **desespero temporário no andar atual** (enquanto o Chefe estiver vivo com menos de `30%` de HP).
* **Escalonamento Assimétrico por Andar (`base * andarVencido`):** A tabela base de *upgrades* alimenta o Herói sem multiplicação e serve de base multiplicada pelo andar vencido para o Chefe — com **80% de tendência da classe / 20% de mutação** para *Tank* e *Ágil*, e uma **rotação completa sem mutação** baseada nos 2 últimos *upgrades* para o *Equilibrado*.
* **Escolhas de Upgrade no Baú e na Vitória sobre o Chefe:**
  * **Baú (2 opções):** Se o Herói estiver ferido (`vida < vidaMax`), uma das opções é obrigatoriamente **Recuperar +25 HP**; a outra é sorteada entre os atributos permanentes.
  * **Vitória sobre o Chefe (3 opções):** Inclui a opção exclusiva de **Vida Extra** (renasce no início do mesmo andar com `100%` de vida, Chefe com `100%` de vida, mantendo pontuação acumulada e sem fazer o baú reaparecer se já foi usado).
  * **Proteção Anti-Clique Acidental:** A tela de escolha bloqueia teclas por **2 segundos**; depois disso, `Q` / `W` / `E` (ou o clique) escolhem o card, e **qualquer outra tecla** (ou "Não quero upgrade") dispensa a melhoria.

---

## 2. `glossario.tech` (Novidades da Aula 013)

> 💡 *Nota: Consulte os glossários das aulas anteriores sempre que precisar reabrir conceitos já vistos.*

### 🧱 HTML & UI Externa ao Palco

* **Layout Empilhado Externo (`#coluna-arena`)**: Estrutura vertical que posiciona a HUD de status acima do `#container-jogo` e a faixa de manual abaixo dele, mantendo os `800px x 450px` da área jogável totalmente livres de sobreposições.
* **Overlay de Escolha Tática (`#tela-upgrade`)**: Modal exibido durante o estado `ESCOLHENDO_UPGRADE`, apresentando os cards clicáveis e os atalhos `Q`, `W`, `E` e dispensa.

### 🧠 JavaScript & Engenharia de Progressão

* **Fonte Única de Upgrades (`BASE_UPGRADES`)**: Objeto literal que centraliza os incrementos base (`vida: 25`, `faca: 5`, `arco: 7`). O Herói aplica o valor puro; o Chefe multiplica o mesmo valor pelo andar vencido (`base * andarVencido`).
* **Estado de *Run* vs. Estado de Andar**: Separação arquitetural entre variáveis que duram toda a partida (`andarAtual`, `vidasExtras`, `memoriaFacaPermanente`, `historicoUpgradesEquilibrado`) e variáveis reiniciadas a cada piso ou renascimento (`bauAtivo`, `facaDesesperoNoAndar`).
* **Janela de Bloqueio Temporal (*Grace Period*)**: Controle via `Date.now()` (`upgradeLiberadoEm = Date.now() + 2000`) que ignora entradas de teclado nos primeiros `2000ms` após abrir a tela de escolha, evitando escolhas acidentais no calor do combate.
* **Janela Deslizante de Histórico (`slice(-2)`)**: Técnica usada no arquétipo *Equilibrado* para registrar os dois últimos atributos melhorados e garantir que o terceiro seja escolhido na rodada seguinte antes de repetir o ciclo.

---

## 3. Explicando as Implementações da Aula 013

### 3.1. HUD Superior e Manual Inferior Fora da Área Jogável

Separamos a coluna central em três blocos verticais: `#hud-topo` (em cima), `#container-jogo` (no meio, intacto com `800px` de largura) e `#manual-inferior` (embaixo).

Na `#hud-topo`, o centro exibe **`ANDAR X / META`** e a pontuação, enquanto cada lateral exibe o nome/HP na linha superior e os atributos (**Faca** e **Arco**) em fonte compacta logo abaixo:

```html
<div id="hud-topo">
  <div class="hud-lutador">
    <div class="hud-info">
      <span id="hud-nome-heroi">HERÓI</span>
      <span id="hud-texto-vida-heroi">100/100 HP</span>
    </div>
    <div class="barra-vida-bg">
      <div id="barra-vida-heroi" class="barra-vida-fill"></div>
    </div>
    <div class="hud-atributos">
      <span id="hud-stats-heroi">🗡️ 15 | 🏹 25 | ❤️ 0</span>
    </div>
  </div>

  <div id="hud-centro">
    <span id="hud-andar">ANDAR 1 / 5</span>
    <span id="hud-pontos">PTS: 0</span>
  </div>

  <div class="hud-lutador hud-direita">
    <div class="hud-info">
      <span id="hud-texto-vida-chefe">200/200 HP</span>
      <span id="hud-nome-chefe">O CHEFE</span>
    </div>
    <div class="barra-vida-bg">
      <div id="barra-vida-chefe" class="barra-vida-fill barra-chefe"></div>
    </div>
    <div class="hud-atributos">
      <span id="hud-stats-chefe">🏹 15 | 🗡️ 45 (BLOQ.)</span>
    </div>
  </div>
</div>
```

### 3.2. Olhos no Chefe e Ataque de Faca com Duas Regras (`3x` do Arco)

Dentro de `#chefe`, adicionamos `#olhos-chefe` com dois olhos que mudam de lado conforme `chefe.direcaoOlhar` e ganham destaque visual quando o ataque de faca do Chefe está ativo.

O dano da faca do Chefe nasce em **`3x` o dano do arco** (`chefe.danoFaca = chefe.danoArco * 3`), mas só pode ser disparado em curto alcance quando pelo menos uma das duas condições estiver ativa:

1. **Memória Permanente (`memoriaFacaPermanente === true`):** O Herói atacou de faca em algum momento da *run* — vale para o andar atual e para todos os próximos andares.
2. **Desespero Temporário (`chefe.vida > 0 && chefe.vida < chefe.vidaMax * 0.3`):** O Chefe está vivo com menos de `30%` de vida — vale **apenas para o andar atual**.

```javascript
function chefePodeUsarFaca() {
  const desesperoNoAndar = chefe.vida > 0 && chefe.vida < (chefe.vidaMax * 0.3);
  return memoriaFacaPermanente || desesperoNoAndar;
}
```

### 3.3. Escalonamento Assimétrico do Chefe por Andar (`base * andarVencido`)

Definimos a tabela base única de *upgrades* (`BASE_UPGRADES`):

```javascript
const BASE_UPGRADES = {
  vida: 25,
  faca: 5,
  arco: 7
};
```

Quando o Herói vence o `andarAtual` (por exemplo, o **Andar 3**) e avança para o próximo andar (**Andar 4**), o multiplicador do ganho do Chefe é `andarVencido` (`3`):

* **Arquétipos `tank` e `agil`:** Têm **80%** de chance de evoluir o atributo principal da classe (`vida` no *Tank*, `arco` no *Ágil*) e **20%** de chance de **mutação** para sortear um dos outros dois atributos.
* **Arquétipo `equilibrado` (sem mutação):** Consulta `historicoUpgradesEquilibrado` (que guarda no máximo os **2 últimos upgrades**). Na 1ª subida escolhe 1 entre os 3; na 2ª escolhe 1 entre os 2 restantes; na 3ª pega o 3º atributo restante; e nas seguintes repete naturalmente o ciclo pegando o atributo que ficou fora dos 2 últimos!

```javascript
function escolherAtributoUpgradeChefe(classeChefe) {
  const todos = ["vida", "arco", "faca"];

  if (classeChefe === "equilibrado") {
    const disponiveis = todos.filter(attr => !historicoUpgradesEquilibrado.includes(attr));
    const escolhido = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    historicoUpgradesEquilibrado = [...historicoUpgradesEquilibrado, escolhido].slice(-2);
    return escolhido;
  }

  const preferido = classeChefe === "tank" ? "vida" : "arco";
  if (Math.random() < 0.8) {
    return preferido;
  }

  const outros = todos.filter(attr => attr !== preferido);
  return outros[Math.floor(Math.random() * outros.length)];
}
```

### 3.4. Escolhas de Upgrade (Baú vs. Vitória no Chefe) e *Grace Period* de 2 Segundos

Ao abrir o baú ou derrotar o Chefe, mudamos `estadoJogo = "ESCOLHENDO_UPGRADE"` e registramos `upgradeLiberadoEm = Date.now() + 2000`:

* **Baú (2 opções):**
  * Se `heroi.vida < heroi.vidaMax`: a **opção 1** é obrigatoriamente **`Recuperar +25 HP`**, e a **opção 2** é sorteada entre `+25 Vida Máxima`, `+5 Dano Faca` ou `+7 Dano Arco`.
  * Se `heroi.vida >= heroi.vidaMax`: ambas as opções são sorteadas entre os 3 atributos permanentes (sem repetição).
* **Vitória sobre o Chefe (3 opções):**
  * Sortea **2 atributos permanentes** distintos e adiciona como **3ª opção exclusiva** **`+1 Vida Extra`**.
* **Regras de Teclado no Modal:**
  * Nos primeiros **2 segundos** (`Date.now() < upgradeLiberadoEm`), qualquer tecla é ignorada para evitar que o jogador aperte algo por reflexo da batalha.
  * Passados os 2 segundos: `KeyQ` escolhe o Card 1, `KeyW` escolhe o Card 2, `KeyE` escolhe o Card 3 (se existir), e **qualquer outra tecla** (ou o botão **"Não quero upgrade"**) fecha o modal sem aplicar melhoria.

### 3.5. Renascimento com Vida Extra

Se `heroi.vida <= 0` e `heroi.vidasExtras > 0`:

1. Consome 1 vida extra (`heroi.vidasExtras--`).
2. Restaura `heroi.vida = heroi.vidaMax` (`100%`) e reposiciona o Herói no início do andar atual.
3. Restaura `chefe.vida = chefe.vidaMax` (`100%`) e reposiciona o Chefe na zona de patrulha.
4. Mantém **toda a pontuação acumulada** e **não recria o baú** caso `bauAtivo` já seja `false` naquele andar.

---

## 4. Onde Encontrar o Código Completo?

> 📂 **Organização Modular:** Os arquivos completos da **Aula 013** (`index.html`, `css/style-menus.css`, `css/style-jogo.css`, `js/entidades.js`, `js/combate.js` e `js/jogo.js`) serão gerados e atualizados na pasta do projeto mantendo a separação de responsabilidades.

---

## 5. Exercícios Práticos de Fixação

1. **Contador Regressivo no Modal de Upgrade:** Exiba um pequeno texto avisando `"Aguarde 2s para escolher..."` que muda para `"Escolha com Q, W, E ou clique (outra tecla dispensa)"` assim que o bloqueio de 2 segundos terminar.
2. **Inspecionando a Escala do Chefe:** Use `console.log` dentro de `evoluirChefeParaProximoAndar()` para acompanhar qual atributo o Chefe escolheu, se houve mutação e quanto foi o ganho (`BASE_UPGRADES[attr] * andarVencido`).
3. **Testando a Memória da Faca:** Jogue o Andar 1 usando apenas o arco até o Chefe ficar abaixo de `30%` de vida (ativando a faca temporária) e observe no Andar 2 que a faca dele volta bloqueada — depois teste atacar de faca e veja que a memória permanece ativa nos andares seguintes.

---

## 6. 🔥 Bloco Hardcore: Máquinas de Estado, Janelas Temporais e Economia Roguelike

### 6.1. Estados Mutuamente Exclusivos (`estadoJogo`)

Quando um jogo ganha modais interativos no meio da partida, misturar `pausado = true` com `escolhendoUpgrade = true` e `gameOver = true` em várias variáveis booleanas gera bugs difíceis de rastrear (como pausar por cima de uma escolha de baú).

Centralizar o fluxo em uma **Máquina de Estados Finita** com uma única variável (`"MENU"`, `"JOGANDO"`, `"PAUSADO"`, `"ESCOLHENDO_UPGRADE"`, `"FIM"`) garante que apenas um comportamento de entrada e atualização esteja ativo por vez.

### 6.2. Proteção Contra *Input Buffer* Humano (`Date.now()`)

Em jogos de ação rápida, o jogador frequentemente pressiona teclas de movimento ou ataque no exato milissegundo em que um baú abre ou o último golpe acerta o Chefe. Sem uma janela de proteção temporal (`Date.now() < upgradeLiberadoEm`), o comando destinado ao combate seria interpretado imediatamente pelo modal como `"outra tecla -> dispensar upgrade"`.

Medir o intervalo com `Date.now()` desacopla o tempo real da taxa de quadros (`FPS`) do monitor.

### 6.3. Desafios Hardcore

1. **Indicador de Ciclo do Chefe Equilibrado:** Mostre no console ou em um badge discreto de debug quais foram os últimos upgrades do Chefe Equilibrado para validar o algoritmo de rotação sem mutação.
2. **Feedback Visual de Desespero (`< 30%` HP):** Faça a borda do `#chefe` pulsar ou mudar de cor quando ele entrar em estado de desespero abaixo de `30%` de vida, diferenciando visualmente o modo temporário da memória permanente de faca.
3. **Preparando o Terceiro Tipo de Meta (Modo Infinito):** Observe como `andarAtual` e `metaAndares` foram estruturados em `js/jogo.js` e pense em como uma opção `"infinito"` (`Infinity`) pode ser plugada sem reescrever o motor de andares.
