# codeBase: Frontend (`codeBase-frontend`)

## Aula 014 — Monitoramento Assíncrono, Tela "Você Morreu", Modo Infinito e IA Caçadora

## 1. Introdução: Quando o Jogo Mostra as Garras nos Testes Reais

Seja bem-vindo à **`aula-014`**!

Na **Aula 013**, o nosso jogo deu um salto enorme: ganhamos progressão por andares, escalonamento assimétrico do Chefe, olhos expressivos, ataque de faca reativo (`3x` do arco), escolhas táticas no baú e na vitória e até a proteção de 2 segundos para evitar cliques acidentais.

Mas sabe o que acontece quando a gente testa o próprio jogo de verdade, sem aliviar para o herói? Aparecem os bugs de borda e as brechas de jogabilidade que só quem joga descobre:

1. **Queda / Empurrão Pós-Dano e Limbo Fora da Área:**
   Você toma um golpe do Chefe, é jogado para o lado ou para baixo, sai da referência esperada de chão ou da faixa visível/jogável — e aí acontece o limbo: o personagem continua andando, o mapa continua rolando, mas você nem ganha nem perde. Fica preso num meio-termo estranho.
2. **Fugas Pontuais de Eixo (`x` ou `y`):**
   Em situações de transição, colisão ou pulo fora de hora (inclusive em estados iniciais ou deslocamentos bruscos), um dos eixos pode acabar saindo do intervalo aceitável da arena.
3. **Morte Sem Tela Intermediária Clara de "Você Morreu":**
   Quando a vida chega a `0`, o fluxo não dá aquele respiro visual claro de **"Você Morreu"** com um botão bem evidente para você clicar, gastar uma **Vida Extra** e voltar para a fase atual quando tiver uma disponível.
4. **O "Cover Eterno" Contra o Chefe:**
   Como o Chefe fazia uma ronda curta fixa no chão e só atirava em linha reta, bastava subir na plataforma acima dele e atirar flechas sem sair do lugar para vencer sem risco — uma estratégia segura demais que tira a emoção da luta.

---

## 2. O Que Vamos Corrigir e as Novas Oportunidades da Aula 014

Respira fundo: bug e brecha de jogabilidade não são sinais de fracasso — são o jogo te mostrando exatamente onde evoluir. Nesta aula, vamos resolver essas situações e aproveitar a deixa para deixar a experiência muito mais completa:

* **Verificação Assíncrona + `respawn` por Eixo (`clamp`):**
  De tempos em tempos, uma função assíncrona vai ler a posição do herói (`heroi.x` e `heroi.y`). Se perceber que algum eixo (`x` ou `y`) saiu da faixa aceitável, corrige **apenas o eixo que saiu da linha** para o valor válido mais próximo. Assim, cobrimos tanto o empurrão pós-dano quanto outros deslizes em bordas ou transições.
* **Tela "Você Morreu" com Botão de Vida Extra:**
  Quando o HP zera em combate normal, em vez de um corte seco, apresentamos uma tela clara de **"Você Morreu"**:
  * Se você tiver **Vida Extra**, aparece o botão para gastar 1 vida extra e **voltar para o andar atual** (com vida do herói e do Chefe restauradas, pontuação acumulada preservada e sem fazer o baú já usado reaparecer).
  * Se não tiver vida extra, o fluxo segue para o encerramento com opção de jogar novamente.
* **Oportunidade 1 — Modo Infinito:**
  Por que prender quem quer testar seus limites a um número fixo de andares? Vamos adicionar o **Modo Infinito**!
  * **Uma conversa franca sobre o "infinito":** Na computação, o infinito é **teórico**. Na prática, toda variável numérica tem um limite — então colocamos um teto numérico alto (por exemplo, `1.000` ou `1.000.000` de andares) para simular uma jornada sem fim. E, se um dia alguém chegar nesse teto... fica combinado que em outra aula a gente cria uma tela especial para esse feito histórico!
* **Oportunidade 2 — IA Caçadora do Chefe (Adeus, "Cover Eterno"):**
  Vamos dar mais liberdade ao Chefe com regras justas e bem definidas:
  * **Modo Caça e Patrulha Ampliada:** Quando o herói sobe em plataformas ou tenta manter distância segura, o Chefe entra em **Modo Caça**, avançando na direção do herói e usando o cenário.
  * **Arco com Parábola:** Quando o herói está em um patamar mais alto, o Chefe dispara flechas com trajetória parabólica para alcançar quem está "camperando" em cima.
  * **Salto Único com *Countdown* (5s a 10s) e Sem Tiro no Ar:** Diferente do herói, o Chefe **não tem pulo duplo**, mas seu salto normal tem força suficiente para alcançar pelo menos a primeira linha de plataformas acima dele. Para não virar caos, ele respeita um *countdown* de **5 a 10 segundos** entre um pulo e outro, e **não pula e atira ao mesmo tempo** (só volta a atirar depois que pousa).
  * **Esmagamento (*Instant Kill* Absoluto):** Se o Chefe pular e cair exatamente por cima do herói, o impacto **esmaga** o herói na hora — é **Game Over instantâneo**, ignorando até mesmo Vidas Extras acumuladas!

---

## 3. `glossario.tech` (Novidades da Aula 014)

> 💡 *Nota: Sempre que bater dúvida sobre conceitos das aulas anteriores, vale voltar nos glossários passados sem pressa.*

### ⚙️ Assincronia & Controle Temporal

* **Síncrono:** Quando uma tarefa espera a anterior terminar na mesma linha de execução antes de passar para a próxima.
* **Assíncrono:** Quando uma tarefa pode ser agendada ou aguardar um evento/tempo sem travar ou congelar o restante da aplicação.
* **`Promise`:** Objeto do JavaScript que representa uma operação que será concluída no futuro (ou falhará), permitindo aguardar sua resolução de forma organizada.
* **`async` / `await`:** Sintaxe que permite escrever rotinas assíncronas com leitura mais limpa, aguardando intervalos ou promessas sem bloquear a tela.
* ***Cooldown* / *Countdown* de Ação:** Temporizador que impede que uma habilidade forte (como o salto esmagador do Chefe) seja usada em sequência ininterrupta.

### 📐 Geometria, Limites e Estados

* **`clamp` (Limitação por Faixa):** Regra que prende um valor entre um mínimo e um máximo: se passar de um lado, encosta no limite válido mais próximo; se já estiver dentro, não mexe.
* **Limbo de Estado:** Quando a movimentação ou a câmera continuam funcionando, mas o personagem fica fora das condições normais de vitória, derrota ou recuperação.
* **Teto Numérico:** Limite prático escolhido para uma variável quando o conceito de "infinito" é usado no domínio do jogo.
* ***Instant Kill* (Morte Instantânea):** Condição especial de derrota imediata que ignora pontos de vida restantes e recursos de reviver.

---

## 4. O Que É Síncrono e Assíncrono? (Nossa Primeira Conversa Séria Sobre Assincronia)

Aqui entra uma virada de chave importante na sua formação: esta é a primeira vez que colocamos o conceito de **função assíncrona** no centro de uma mecânica do projeto.

Pensa numa cozinha de restaurante:

* **No jeito síncrono:** O cozinheiro começa a cortar os legumes, termina tudo, depois começa a fritar o bife, termina tudo, e só então monta o prato. Se uma panela demorar 10 minutos fervendo e ele ficar parado olhando para ela sem fazer mais nada, tudo trava. No nosso *game loop*, a física e as colisões rodam de forma síncrona a cada quadro — e precisam ser rápidas para manter o jogo fluido.
* **No jeito assíncrono:** Você coloca a água no fogo, agenda um aviso para daqui a um tempo e, enquanto isso, o resto do sistema continua funcionando normalmente. Quando o tempo chega ou a `Promise` resolve, aquela rotina roda o que precisa fazer.

Com uma função `async` aguardando pequenos intervalos de tempo, conseguimos vigiar periodicamente se `heroi.x` ou `heroi.y` fugiram da área aceitável e aplicar o ajuste sem engessar o *loop* principal. E guarde bem essa ideia: quando você for para o **backend**, lidar com requisições, bancos de dados e APIs vai depender o tempo todo de entender como o código espera coisas que não acontecem no mesmo milissegundo.

---

## 5. Por Que o `jogo.js` Está com ~1.000 Linhas e Ainda Não Foi Refatorado?

Vamos falar abertamente sobre isso, porque coerência importa.

Nas aulas anteriores, a gente deixou bem claro que **código é feito para humanos lerem** — para a máquina, tanto faz um arquivo de mil linhas ou dez de cem linhas. Agora você olha para o `jogo.js` na casa das mil linhas e pode perguntar com toda razão: *"Sensei, não era para o código ser fácil de ler? Por que não dividir logo?"*

A resposta tem dois lados que se complementam:

1. **A regra continua valendo de verdade:** Escrever para humanos lerem não virou exceção. Um arquivo grande exige organização interna clara, bons nomes e responsabilidade bem definida.
2. **Por que segurar a divisão nesta aula específica:** Na **Aula 14**, o nosso foco é resolver um bug de eixo/limbo com checagem assíncrona, criar a tela **"Você Morreu"** com botão de Vida Extra, adicionar o **Modo Infinito** e evoluir a IA do Chefe. Se começarmos a fatiar o `jogo.js` em vários arquivos justo agora, corremos o risco de misturar *bug de mudança de arquivo/escopo* com *bug da lógica do jogo* e perder a visão panorâmica do fluxo.

Quando a mistura de física, IA, progressão, upgrades e interface começar a pesar na manutenção, vamos quebrar por **responsabilidade** — no momento certo, com propósito técnico real, e não por regra cega de número de linhas.

---

## 6. Explicando as Mudanças da Aula 014

1. **Vigia Assíncrono de Posição (`clamp` por Eixo):**
   * Uma rotina `async` roda periodicamente enquanto o jogo está ativo, lendo `heroi.x` e `heroi.y`.
   * Se `heroi.x` sair do intervalo válido da arena, corrige **apenas `heroi.x`** para o limite mais próximo.
   * Se `heroi.y` cair abaixo do limite aceitável ou passar do teto da faixa válida, corrige **apenas `heroi.y`** para o valor mais próximo (e ajusta a velocidade vertical se necessário para evitar queda/subida indevida).
   * Isso resolve tanto o empurrão pós-dano quanto situações em que o herói saia dos limites esperados em outras telas ou transições.
2. **Tela "Você Morreu" com Botão de Vida Extra:**
   * Quando o HP chega a `0` por dano comum, o jogo exibe a tela de **"Você Morreu"** com clareza.
   * Se o herói tiver **Vida Extra**, o jogador clica no botão para usar a vida extra e **voltar para o andar atual** (herói e Chefe com vida cheia, pontuação mantida e o baú já usado continuando sem reaparecer).
   * Se não houver vida extra, o jogo segue para a tela final com opção de reiniciar.
3. **Modo Infinito:**
   * No menu inicial, o jogador pode escolher **Modo Infinito**, definindo um limite numérico alto na variável de meta de andares para continuar subindo e enfrentando a escalada do Chefe.
4. **IA Caçadora, Flechas Parabólicas, Salto com *Countdown* e Esmagamento:**
   * O Chefe ganha gravidade e colisão com chão/plataformas, amplia sua área de atuação e entra em **Modo Caça** quando o herói tenta se esconder em plataformas superiores.
   * Seu pulo único alcança a primeira linha de plataformas acima dele, respeita um *countdown* entre **5 e 10 segundos** para não dar pulos seguidos e bloqueia disparos enquanto estiver no ar (atirando só após pousar).
   * Quando o herói está mais alto, as flechas do Chefe ganham trajetória parabólica.
   * Se o Chefe cair de um salto por cima do herói, dispara o **Esmagamento (*Instant Kill*)**, levando direto ao **Game Over** mesmo se o herói tiver dezenas de Vidas Extras.

---

## 7. Exercícios de Fixação

1. **Por Que Corrigir Apenas o Eixo Fora da Faixa?** Se o herói encostar no limite lateral (`x`) enquanto está no meio de um pulo válido (`y`), o que aconteceria se a função de correção resetasse `x` e `y` juntos em vez de ajustar só o eixo fora da faixa?
2. **Leitura Justa na IA do Chefe:** Explique como as duas travas do salto do Chefe — **não atirar no ar** e **respeitar um *countdown* de 5 a 10 segundos** — tornam o **Esmagamento (*Instant Kill*)** perigoso sem ser injusto para o jogador.
3. **Sentindo a Diferença Entre Síncrono e Assíncrono:** Explique com as suas palavras por que uma espera feita com `Promise` + `setTimeout` dentro de uma função `async` é diferente de prender o navegador num laço que trava a tela.

---

## 8. 🔥 Bloco Hardcore

1. **Contador de Correções de Eixo (`X` e `Y`):** Registre quantas vezes a verificação assíncrona precisou corrigir o eixo `X` e quantas vezes precisou corrigir o eixo `Y` durante a partida, exibindo isso de forma discreta no console ou na HUD externa para testar os pontos onde o herói mais escapa.
2. **Sinal Visual Antes do Salto Esmagador:** Faça o `#chefe` dar um pequeno aviso visual (como abaixar levemente ou mudar o brilho dos olhos `0.4s` antes de saltar) para recompensar jogadores atentos na hora de desviar do esmagamento.
3. **Mapa de Refatoração Futura do `jogo.js`:** Separe mentalmente (ou num rascunho) o que hoje vive dentro do `jogo.js` em três caixas: **UI/Telas**, **Progressão/Upgrades** e **Motor/Física/IA**, preparando o terreno para quando formos dividir o arquivo no momento certo.

---

## 🔮 E o Que Vem Depois?

Com a **Aula 014**, o jogo ganha rede de segurança assíncrona contra saídas de eixo, uma tela de morte mais humana com uso claro de Vida Extra, o Modo Infinito e um Chefe caçador que não aceita mais "cover eterno". Nas próximas etapas, continuamos lapidando a experiência e preparando o terreno para expandir ainda mais a arquitetura!