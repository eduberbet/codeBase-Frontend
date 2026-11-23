# 🚀 codeBase — Frontend (`codeBase-frontend`)

> Um caminho didático, prático e guiado sem bibliotecas ou frameworks: aprenda a construir uma aplicação Web completa do zero à arquitetura profissional com HTML, CSS e JavaScript nativos.

---

## 📌 Sobre o Projeto

O **codeBase** é um curso open-source de desenvolvimento Frontend projetado para quem quer aprender lógica, arquitetura Web e engenharia de software construindo um projeto real, interativo e divertido: um **Jogo de Plataforma e Tiro em 2D (*Side-Scrolling Platformer / Shooter*)**.

A visão macro do **codeBase** é ser o ponto de partida para o aprendizado de programação: começamos pelo **Frontend** para que, quando o aluno avançar para outras linguagens e ecossistemas no futuro (como Java, Python e aplicações *backend* ou *full-stack*), já domine a base nativa da Web, a interação com o usuário e a organização de código.

Em vez de exemplos isolados ou artificiais, cada aula parte de uma necessidade ou "dor" real do código e apresenta o conceito que resolve aquele problema de forma progressiva, evoluindo a mesma base por meio de refatorações.

---

## 📍 Onde Estamos Agora (Status da Trilha)

* **Concluído até a Aula 011:** Base da trinca da Web, condicionais, barra de vida dinâmica, controles 2D, arquitetura SPA com loop a 60 FPS, geração procedural, combate com faca e ataque mergulhado (*pound down*), temas de acessibilidade, arco com carga de tensão, colisão sólida com blocos, organização em pastas (`css/` e `js/`), módulo `js/combate.js`, *scrolling* de arena, indicador visual de direção, recuo tático, baú e primeiro confronto com o Chefe[cite: 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].
* **Momento atual:** Planejamento e desenvolvimento a partir da **Aula 012**, avançando de forma incremental até a **Aula 015**.

---

## 🧩 Metodologia Pedagógica

1. **Evolução Contínua na Mesma Base:** O aluno acompanha o ciclo de vida real de um software, vendo o jogo crescer e se refatorar aula após aula em vez de recomeçar do zero a cada tópico[cite: 13].
2. **Refatoração Guiada por Âncoras:** As alterações de código usam âncoras de contexto para facilitar a localização exata no editor[cite: 13].
3. **Glossário Incremental (`glossario.tech`):** Cada aula apresenta os novos conceitos, tags, propriedades e comandos introduzidos naquele passo[cite: 13, 14].
4. **Fundamentos da Web + UX e Acessibilidade:** Além da mecânica do jogo, o projeto trabalha componentes nativos (`<input>`, `<select>`, `<input type="range">`, `<input type="checkbox">`), temas de contraste e usabilidade[cite: 13, 18, 22, 23].
5. **Bloco Hardcore:** Todas as aulas incluem um aprofundamento técnico sobre o funcionamento interno do navegador (Call Stack, Event Loop, ciclo de renderização/DOM, memória, física e arquitetura)[cite: 13, 14].

---

## 🎯 Visão das Mecânicas Planejadas (Norte da Trilha de 15 Aulas)

Este documento nasceu para ser o **norte** do projeto. Na prática, várias ideias foram amadurecendo, mudando de ordem ou se dividindo em etapas mais sólidas conforme o código ganhava corpo — mantendo sempre uma visão clara do destino.

### 👤 O Herói e a Jogabilidade
* **Personalização:** Nome do Herói via `<input>`, escolha de cor no menu inicial e indicador visual de direção (olho/orientação)[cite: 17, 22].
* **Atributos e Escalonamento:** Evolução progressiva de atributos como vida máxima, dano de ataques e recursos de combate ao longo da jornada.
* **Controles e Acessibilidade de Entrada:** Movimentação 2D, pulo e pulo duplo (`F`), ataques (`Q` e `E`, incluindo variações como recuo tático e ataque mergulhado), manual de teclas na lateral da tela e suporte a controles *touch* nas laterais externas à arena de `800px`[cite: 18, 22, 23].

### 👾 Inimigos, Chefes e Progressão
* **Arquétipos e Comportamentos de Boss:** Evolução de encontros com Chefes com padrões próprios de movimentação, percepção e ataque, além de diferentes tipos de inimigos e desafios[cite: 13].
* **Baús e Escolhas Táticas:** Interação com baús (toque vs. ataque) evoluindo para escolhas de atributos e recompensas que impactam a partida[cite: 21].
* **Andares, Meta e Sobrevivência:** Progressão por andares com meta configurável no menu, sistema de vida extra para retornar ao início da fase atual e escalabilidade gradual de dificuldade.
* **Áudio Nativo Sem Copyright:** Integração de efeitos sonoros e feedback de áudio gerados via **Web Audio API**, sem dependência de arquivos externos protegidos por direitos autorais.

---

## 🛠️ O Que Não Está Incluso (E Por Que)

Para construir uma base sólida sem depender de abstrações pesadas logo no início, o projeto evita propositalmente:

* ❌ **React / Vue / Angular:** Entender o DOM, eventos e estado puro primeiro torna qualquer *framework* muito mais claro depois[cite: 13].
* ❌ **TypeScript:** O foco inicial é dominar o JavaScript nativo e sua tipagem dinâmica na prática[cite: 13].
* ❌ **SASS / LESS / Tailwind:** Todo o estilo é construído com CSS3 puro (Flexbox, variáveis/classes, transições e temas)[cite: 13, 22, 23].
* ❌ **HTML5 Canvas:** A renderização usa elementos do DOM (`<div>`, `<span>`) para facilitar a leitura visual e a inspeção no navegador[cite: 13].
* ❌ **Build Tools / Bundlers (`npm`, Vite, Webpack):** O projeto roda direto no navegador, sem etapa de compilação obrigatória no início[cite: 13].
* ❌ **Classes POO Pesadas Logo de Cara:** Começamos com variáveis, funções e objetos literais para focar na lógica e na arquitetura antes de introduzir abstrações mais complexas[cite: 13].

---

## 📖 Como Estudar Este Material

Cada aula conta com sua apostila (`aula-XXX.md`) e os respectivos arquivos de código do projeto:
* **Contexto e "Dor":** O problema prático que motiva a aula[cite: 13, 14].
* **`glossario.tech`:** Os novos recursos de HTML, CSS e JS daquela etapa[cite: 13, 14].
* **Passo a Passo e Código:** A implementação guiada com foco na mudança da aula[cite: 13, 14].
* **Exercícios de Fixação:** Experimentos para testar e consolidar a lógica.
* **🔥 Bloco Hardcore:** Bastidores da engenharia do navegador e desafios extras para ir além[cite: 13, 14].

---

## 📚 Estrutura das Aulas & Trilha do Curso (15 Aulas)

### Fase 1 — Primeiros Passos, Estado e Modularização Inicial (Aulas 001 a 005)
| Aula | Tópico Principal | Destaques Práticos | 🔥 Aprofundamento Hardcore |
| :---: | :--- | :--- | :--- |
| **`aula-001`** | **Nascimento do Herói** | Arquivo único, arena, círculo e o Pulo Suicida[cite: 14]. | Call Stack, Web APIs, Event Loop, DOM, Reflow/Repaint e coerção[cite: 14]. |
| **`aula-002`** | **Condicionais e Cura** | `if`/`else`, trava contra o "Bug do Defunto" e botão de cura[cite: 15]. | Coerção de tipos, curto-circuito (`&&`), Fonte Única da Verdade e `disabled`[cite: 15]. |
| **`aula-003`** | **Barra de Vida Dinâmica** | Indicador visual com porcentagem e mudança de cor por faixa de HP[cite: 16]. | Box Model, especificidade CSS, ciclo de renderização e DRY[cite: 16]. |
| **`aula-004`** | **Separação em Arquivos** | Divisão em `index.html`, `style.css`, `script.js` e nome do Herói[cite: 17]. | Render-blocking CSS/FOUC, ordem de scripts/`defer`, `.value` e escopo[cite: 17]. |
| **`aula-005`** | **Controles 2D e Acessibilidade** | Teclado (`keydown`), limites da arena, slider de brilho e narrador[cite: 18]. | `event.code`, `preventDefault()`, Event Bubbling, *key repeat* e bordas[cite: 18]. |

### Fase 2 — SPA, Física Contínua, Combate e Refatoração Modular (Aulas 006 a 011)
| Aula | Tópico Principal | Destaques Práticos | 🔥 Aprofundamento Hardcore |
| :---: | :--- | :--- | :--- |
| **`aula-006`** | **SPA e Loop de Física** | Telas em estado único, `stopPropagation()`, `requestAnimationFrame` e gravidade[cite: 19]. | *Event bubbling* com inputs e loop contínuo a 60 FPS[cite: 19]. |
| **`aula-007`** | **Geração Procedural e Faca** | `Math.random()`, `createElement`, arrays de entidades e golpe de faca[cite: 20]. | Remoção física vs. lógica, *memory leaks* e *Garbage Collector*[cite: 20]. |
| **`aula-008`** | **Módulos JS e Entidades** | Separação em `entidades.js` e `jogo.js`, direção do olhar, blocos, espinhos, baús e vitória[cite: 21]. | Ordem de scripts, polimorfismo em arrays e transição de estado[cite: 21]. |
| **`aula-009`** | **Temas, Dificuldade e Mergulho** | Temas de contraste, dificuldade procedural, colisão sólida em blocos e *pound down*[cite: 22]. | Limpeza de nós ativos no DOM e troca de temas via classe no `body`[cite: 22]. |
| **`aula-010`** | **CSS Modular e Arco (Tecla Q)** | `style-menus.css` e `style-jogo.css`, carga de tensão do arco e pouso em blocos[cite: 23]. | Tensão temporal, trajetórias/balística e gestão de projéteis na memória[cite: 23]. |
| **`aula-011`** | **Pastas, Combate e Primeiro Chefe** | Pastas `css/` e `js/`, `js/combate.js`, *scrolling* de 1800px, olho indicador, cor do herói, recuo tático, baú e Chefe. | Fronteiras entre módulos, câmera vs. mundo, linha de visão e colisão de flechas. |

### Fase 3 — Expansão Planejada: Chefes, Progressão, Áudio e Controles (Aulas 012 a 015)
| Aula | Tópico Planejado | Mecânicas e Evoluções no Radar |
| :---: | :--- | :--- |
| **`aula-012`** | **Novos Inimigos/Chefes e Manual Lateral** | Diversificação de tipos de inimigos/Chefes e manual de teclas na lateral da tela. |
| **`aula-013`** | **Atributos no Baú e Andares** | Escolha de atributos/melhorias no baú e progressão por andares com meta configurável no menu. |
| **`aula-014`** | **Vida Extra, Escalabilidade e Áudio** | Vida extra para voltar ao início da fase atual, escalabilidade de dificuldade e sons via Web Audio API. |
| **`aula-015`** | **Controles Touch, Pulo Duplo e Combate** | Botões *touch* nas laterais (fora da arena de `800px`), pulo duplo (`F`), ataques (`Q` e `E`) e fechamento. |

---

## 🤝 Contribuições e Contato

Sugestões, correções de bugs nas apostilas ou ideias de novas mecânicas pedagógicas são sempre bem-vindas!

Entre em contato pelo e-mail: **edu.berbet@gmail.com**[cite: 13]