// src/lib/simulators/catalog.ts
// THE list of simulators: lesson widgets that also get a page of their own at
// /simulators/<id> (and /pt/simulators/<id>), so a search for "C pointer
// simulator" can land on the figure itself and go on to the lesson.
// Text only, safe on the server (metadata, sitemap, preview images); the
// widgets each page mounts are in components/simulators/widgets.tsx.
// The id is in the URL: never rename one.
//
// Add a simulator: one entry here + one entry in widgets.tsx.

export type Text = { en: string; pt: string };

export interface Simulator {
  /** URL segment. */
  id: string;
  /** The lesson that teaches it: track route segment, chapter id, track id (glyph, lesson text). */
  track: string;
  chapter: string;
  trackId: string;
  /** Short name for cards and breadcrumbs. */
  name: Text;
  /** Page and search title: what someone would type. */
  title: Text;
  /** First paragraph and meta description: what it shows, in two sentences. */
  summary: Text;
  /** Things to try, in order. */
  tryThis: { en: string[]; pt: string[] };
  /** Needs a browser feature that some do not have. */
  needs?: "webgl2";
}

export const SIMULATORS: Simulator[] = [
  {
    id: "c-pointers",
    track: "C++", chapter: "c-pointers", trackId: "cpp",
    name: { en: "Pointers in C", pt: "Ponteiros em C" },
    title: { en: "C pointer simulator: addresses, & and * in memory", pt: "Simulador de ponteiros em C: endereços, & e * na memória" },
    summary: {
      en: "Every variable here is a box with an address. Click an expression such as *p or &x and the simulator shows which box it names, its type and its value; then retarget the pointer, pass a variable to a function by value and by address, walk an array with p + i, and break things on purpose with NULL, an unset pointer and an index past the end.",
      pt: "Cada variável aqui é uma caixa com um endereço. Clique numa expressão como *p ou &x e o simulador mostra qual caixa ela nomeia, o tipo e o valor; depois mude para onde o ponteiro aponta, passe uma variável para uma função por valor e por endereço, percorra um array com p + i e quebre tudo de propósito com NULL, um ponteiro nunca inicializado e um índice além do fim.",
    },
    tryThis: {
      en: [
        "Click p = &y, then *p = 99: the same line now writes into y.",
        "Press \"break it: p = NULL\" and read what *p does.",
        "Run swap by value and by pointer step by step: only one of them swaps the caller's variables.",
        "In the array figure, slide i to 4 (allowed: one past the end) and then to 5 (undefined behaviour even before any read).",
      ],
      pt: [
        "Clique em p = &y e depois em *p = 99: a mesma linha agora escreve em y.",
        "Aperte \"quebre aqui: p = NULL\" e leia o que *p faz.",
        "Rode a troca por valor e por ponteiro passo a passo: só uma delas troca as variáveis de quem chamou.",
        "Na figura do array, deslize i até 4 (permitido: um depois do fim) e depois até 5 (comportamento indefinido antes mesmo de ler).",
      ],
    },
  },
  {
    id: "assembly-cpu",
    track: "Assembly", chapter: "first-program", trackId: "asm",
    name: { en: "x86-64 CPU", pt: "CPU x86-64" },
    title: { en: "x86-64 assembly simulator: run a program one instruction at a time", pt: "Simulador de assembly x86-64: rode um programa uma instrução por vez" },
    summary: {
      en: "Real x86-64 programs for Linux, with the address and machine-code bytes of every instruction, run on a CPU you can watch: rip, the registers in hex, the flags, the stack, the memory each step reads and writes, and the terminal. Remove a marked line and run again to see what the processor does with a broken program: a segmentation fault, an endless loop or a stack overflow.",
      pt: "Programas x86-64 de verdade para Linux, com o endereço e os bytes de código de máquina de cada instrução, rodando numa CPU que você acompanha: o rip, os registradores em hexadecimal, as flags, a pilha, a memória que cada passo lê e escreve e o terminal. Remova uma linha marcada e rode de novo para ver o que o processador faz com um programa quebrado: falha de segmentação, laço sem fim ou estouro de pilha.",
    },
    tryThis: {
      en: [
        "Step through hello: rax = 1 picks the write system call, and the 17 bytes appear in the terminal at the first syscall.",
        "In hello, press remove beside mov rax, 60 (it takes out the three exit lines) and play again: the CPU runs on into the zeros after the code and Linux stops it with exit status 139.",
        "In the for loop, remove inc ecx: nothing changes what cmp compares, and the loop never ends.",
        "In recursion, watch the stack grow two slots per call while computing 5! = 120, then remove the base case and let it overflow.",
      ],
      pt: [
        "Avance passo a passo no hello: rax = 1 escolhe a chamada de sistema write, e os 17 bytes aparecem no terminal no primeiro syscall.",
        "No hello, aperte remover ao lado de mov rax, 60 (isso tira as três linhas de saída) e rode de novo: a CPU segue para os zeros depois do código e o Linux encerra o programa com status 139.",
        "No laço for, remova o inc ecx: nada muda o que o cmp compara, e o laço não acaba nunca.",
        "Em recursão, veja a pilha crescer duas posições por chamada enquanto calcula 5! = 120; depois remova o caso base e deixe estourar.",
      ],
    },
  },
  {
    id: "diffusion-model",
    track: "GenerativeAI", chapter: "diffusion-models", trackId: "genai",
    name: { en: "Diffusion model", pt: "Modelo de difusão" },
    title: { en: "Diffusion model simulator: turn noise into an image, step by step", pt: "Simulador de modelo de difusão: do ruído à imagem, passo a passo" },
    summary: {
      en: "A real diffusion model, small enough to run in your browser. Start from pure noise and follow each step: the image so far, the clean image the network believes is hidden in it, and where the walk ends. Change the class, the seed and the number of steps, then the guidance scale, and see what each one does to the result.",
      pt: "Um modelo de difusão de verdade, pequeno o bastante para rodar no navegador. Comece com ruído puro e acompanhe cada passo: a imagem até ali, a imagem limpa que a rede acredita estar escondida nela e onde a caminhada termina. Mude a classe, a seed e o número de passos, depois a escala de guidance, e veja o que cada um faz com o resultado.",
    },
    tryThis: {
      en: [
        "Press play with the planet and watch the network's guess: a blur at step 0, sharper at each step.",
        "Set the number of steps to 1: the result is that first blur, the average of many planets.",
        "Keep everything and change only the seed: another planet, in another place.",
        "In the guidance figure, go from w = 0 to w = 8: first the class appears, then the drawings are damaged.",
      ],
      pt: [
        "Aperte play com o planeta e observe o palpite da rede: um borrão no passo 0, mais nítido a cada passo.",
        "Ponha o número de passos em 1: o resultado é aquele primeiro borrão, a média de muitos planetas.",
        "Mantenha tudo e mude só a seed: outro planeta, em outro lugar.",
        "Na figura do guidance, vá de w = 0 a w = 8: primeiro a classe aparece, depois os desenhos se estragam.",
      ],
    },
  },
  {
    id: "prompt-laboratory",
    track: "GenerativeAI", chapter: "prompt-engineering", trackId: "genai",
    name: { en: "Prompt laboratory", pt: "Laboratório de prompts" },
    title: { en: "Prompt laboratory: a text-to-image model you can test word by word", pt: "Laboratório de prompts: um modelo de texto para imagem para testar palavra por palavra" },
    summary: {
      en: "A text-to-image diffusion model with a vocabulary of 15 words, running in your browser. Write a prompt and a negative prompt, change the guidance, and see eight images whose noise never changes, so every difference comes from your words. It is made for learning how prompts work, not for making finished pictures.",
      pt: "Um modelo de difusão de texto para imagem com um vocabulário de 15 palavras, rodando no navegador. Escreva um prompt e um prompt negativo, mude o guidance e veja oito imagens cujo ruído nunca muda, então toda diferença vem das suas palavras. Ele serve para aprender como os prompts funcionam, não para fazer imagens prontas.",
    },
    tryThis: {
      en: [
        "Clear the prompt, then add one word at a time: \"moon\", \"red moon\", \"small red moon\".",
        "Write \"a heart without red\": the model does not know \"without\", and the hearts turn red.",
        "Write \"a heart\" with \"red\" as the negative prompt, and raise the guidance to 4.",
        "Ask for \"a red and blue star\", which no training image had.",
        "Press the last two buttons: the colours change places in the text, and the eight images stay the same.",
      ],
      pt: [
        "Apague o prompt e acrescente uma palavra por vez: \"lua\", \"lua vermelha\", \"lua vermelha pequena\".",
        "Escreva \"um coração sem vermelho\": o modelo não conhece \"sem\", e os corações ficam vermelhos.",
        "Escreva \"um coração\" com \"vermelho\" no prompt negativo e suba o guidance para 4.",
        "Peça \"uma estrela vermelha e azul\", que nenhuma imagem de treino tinha.",
        "Aperte os dois últimos botões: as cores trocam de lugar no texto, e as oito imagens continuam as mesmas.",
      ],
    },
  },
  {
    id: "composition-laboratory",
    track: "GenerativeAI", chapter: "attribute-binding", trackId: "genai",
    name: { en: "Composition laboratory", pt: "Laboratório de composição" },
    title: { en: "Composition laboratory: which colour belongs to which object?", pt: "Laboratório de composição: qual cor é de qual objeto?" },
    summary: {
      en: "A diffusion model that draws two objects, running in your browser. Choose the shape and the colour on each side, and the page asks for that scene and for the same one with the colours swapped, from the same noise. In one row the model receives a loose list of words, in the other a description of each object, and you see which row can follow the swap.",
      pt: "Um modelo de difusão que desenha dois objetos, rodando no navegador. Escolha a forma e a cor de cada lado, e a página pede essa cena e a mesma com as cores trocadas, a partir do mesmo ruído. Numa linha o modelo recebe uma lista solta de palavras, na outra uma descrição de cada objeto, e você vê qual linha consegue acompanhar a troca.",
    },
    tryThis: {
      en: [
        "Say which rows will change, then press play: with loose words, A and B stay equal at every step.",
        "Move the seed: in the first row the noise decides which object gets which colour, and sometimes the side.",
        "Press \"equal colours\", the control: the swap changes nothing in either row.",
        "Press \"the judge's mistake\" and decide for yourself whether the left square is green or blue.",
      ],
      pt: [
        "Diga quais linhas vão mudar e aperte play: com palavras soltas, A e B ficam iguais em todos os passos.",
        "Mexa na seed: na primeira linha é o ruído que decide qual objeto fica com qual cor, e às vezes o lado.",
        "Aperte \"cores iguais\", o controle: a troca não muda nada em nenhuma das linhas.",
        "Aperte \"o erro do juiz\" e decida você se o quadrado da esquerda é verde ou azul.",
      ],
    },
  },
  {
    id: "llm-laboratory",
    track: "GenerativeAI", chapter: "how-llms-write", trackId: "genai",
    name: { en: "Language model laboratory", pt: "Laboratório de modelo de linguagem" },
    title: { en: "Language model laboratory: watch a small GPT write, token by token", pt: "Laboratório de modelo de linguagem: veja um GPT pequeno escrever, token por token" },
    summary: {
      en: "Two small GPTs, one trained on Machado de Assis and one on Sherlock Holmes, write in your browser one token at a time. Every token shows the probability the model gave it; open one to see the other candidates, take another path and let the story continue from there, or see which earlier tokens the model looked at. Temperature, top-k, top-p and the seed are yours to change.",
      pt: "Dois GPTs pequenos, um treinado com Machado de Assis e outro com Sherlock Holmes, escrevem no seu navegador um token por vez. Cada token mostra a probabilidade que o modelo deu a ele; abra um para ver os outros candidatos, tome outro caminho e deixe a história continuar dali, ou veja para quais tokens anteriores o modelo olhou. Temperatura, top-k, top-p e seed ficam com você.",
    },
    tryThis: {
      en: [
        "Open a red token, a surprise, and choose the most likely candidate instead.",
        "Change only the seed: same model, same rules, another story.",
        "Set the temperature to 0 and wait for the text to repeat itself.",
        "Set the temperature to 1.5, then lower top-p to 0.5.",
      ],
      pt: [
        "Abra um token vermelho, uma surpresa, e escolha o candidato mais provável no lugar dele.",
        "Mude só a seed: mesmo modelo, mesmas regras, outra história.",
        "Ponha a temperatura em 0 e espere o texto se repetir.",
        "Ponha a temperatura em 1,5 e depois baixe o top-p para 0,5.",
      ],
    },
  },
  {
    id: "platformer-jump",
    track: "GameDev", chapter: "platformer", trackId: "gamedev",
    name: { en: "Platformer jump", pt: "Pulo de plataforma" },
    title: { en: "Platformer jump simulator: coyote time, jump buffer and gravity", pt: "Simulador de pulo de plataforma: coyote time, jump buffer e gravidade" },
    summary: {
      en: "A small level you can play, with the controller of a 2D platformer exposed as sliders: jump height, time to the top of the jump, air control, heavier fall, and the two input windows that make jumps feel fair, coyote time and the jump buffer. Each assist can be switched off, and the trail marks the jumps that only happened because of one.",
      pt: "Uma fase pequena para jogar, com o controle de um jogo de plataforma 2D exposto em sliders: altura do pulo, tempo até o topo, controle no ar, queda mais pesada e as duas janelas de entrada que deixam o pulo justo, o coyote time e o jump buffer. Cada ajuda pode ser desligada, e o rastro marca os pulos que só aconteceram por causa de uma delas.",
    },
    tryThis: {
      en: [
        "Run off a long ledge and press jump a moment late: an amber dot means coyote time saved you.",
        "Switch coyote time off and try the same jump.",
        "Set the time to apex to 0.7 s and then to 0.2 s, keeping the height: floaty against snappy.",
        "Tap jump for a short hop, then hold it, with and without variable height.",
      ],
      pt: [
        "Saia correndo de uma beirada longa e aperte pular um instante atrasado: um ponto âmbar quer dizer que o coyote time te salvou.",
        "Desligue o coyote time e tente o mesmo pulo.",
        "Ponha o tempo até o topo em 0,7 s e depois em 0,2 s, com a mesma altura: flutuante contra seco.",
        "Toque o pulo para um pulinho e depois segure, com e sem altura variável.",
      ],
    },
  },
  {
    id: "collision-response",
    track: "GameDev", chapter: "collision-response", trackId: "gamedev",
    name: { en: "Collision response", pt: "Resposta a colisões" },
    title: { en: "2D collision response simulator: impulses, restitution and friction", pt: "Simulador de resposta a colisões 2D: impulsos, restituição e atrito" },
    summary: {
      en: "Sixteen balls fall into a box and push each other apart with impulses, the method 2D physics engines use. Change the bounciness, the friction and how many times per step the contacts are solved, or switch off the position correction and watch the pile sink into itself. The second figure takes one head-on collision apart: the impulse, the velocities after it, the momentum and the kinetic energy.",
      pt: "Dezesseis bolas caem numa caixa e se empurram com impulsos, o método que os motores de física 2D usam. Mude a elasticidade, o atrito e quantas vezes por passo os contatos são resolvidos, ou desligue a correção de posição e veja a pilha afundar em si mesma. A segunda figura desmonta uma única colisão frontal: o impulso, as velocidades depois dele, a quantidade de movimento e a energia cinética.",
    },
    tryThis: {
      en: [
        "Let the pile settle, then switch off positional correction: the deepest overlap, about 1 cm before, keeps growing for as long as you watch.",
        "Press defaults and set iterations to 1: the pile never quite comes to rest.",
        "Drag a ball and let go while moving to throw it at the others.",
        "In the head-on collision, equal masses with e = 1 swap velocities: 3 and −1 m/s become −1 and 3 m/s.",
        "Press clay, e = 0: two equal lumps at 3 m/s stop dead, and all 18 J of kinetic energy are gone while the momentum stays at 0.",
      ],
      pt: [
        "Deixe a pilha se acomodar e desligue a correção de posição: a maior sobreposição, antes de cerca de 1 cm, continua crescendo enquanto você olhar.",
        "Aperte padrões e ponha as iterações em 1: a pilha nunca chega a parar de todo.",
        "Arraste uma bola e solte em movimento para arremessá-la nas outras.",
        "Na colisão frontal, massas iguais com e = 1 trocam de velocidade: 3 e −1 m/s viram −1 e 3 m/s.",
        "Escolha a massinha, e = 0: dois pedaços iguais a 3 m/s param na hora, e os 18 J de energia cinética somem, enquanto a quantidade de movimento continua 0.",
      ],
    },
  },
  {
    id: "separating-axis-theorem",
    track: "GameDev", chapter: "sat", trackId: "gamedev",
    name: { en: "Separating axis theorem", pt: "Teorema do eixo separador" },
    title: { en: "Separating Axis Theorem (SAT) visualizer: convex polygon collision", pt: "Visualizador do teorema do eixo separador (SAT): colisão entre polígonos convexos" },
    summary: {
      en: "Drag and rotate two convex polygons and see the test that decides whether they touch. Both shapes are projected onto each candidate axis: one gap between the shadows proves they are apart, and with no gap the smallest overlap gives the shortest push that separates them, the minimum translation vector (MTV).",
      pt: "Arraste e gire dois polígonos convexos e veja o teste que decide se eles se tocam. As duas formas são projetadas em cada eixo candidato: um vão entre as sombras prova que estão separadas e, sem vão nenhum, a menor sobreposição dá o menor empurrão que as separa, o vetor de translação mínima (MTV).",
    },
    tryThis: {
      en: [
        "At the start the shapes are apart: three of the eight axes show a gap, and any one of them is enough.",
        "Drag B onto A until every gap is gone: the amber arrow is the MTV, the shortest way to push B out.",
        "Click different axes to compare the overlaps; the MTV always uses the smallest.",
        "Change B to a square: its opposite edges share a normal, so there are 7 axes to test instead of 8.",
      ],
      pt: [
        "No começo as formas estão separadas: três dos oito eixos mostram um vão, e um só já basta.",
        "Arraste B para cima de A até sumirem todos os vãos: a seta âmbar é o MTV, o caminho mais curto para tirar B de lá.",
        "Clique em eixos diferentes para comparar as sobreposições; o MTV sempre usa a menor.",
        "Troque B por um quadrado: os lados opostos têm a mesma normal, então são 7 eixos a testar, e não 8.",
      ],
    },
  },
  {
    id: "rigid-body",
    track: "GameDev", chapter: "rigid-body", trackId: "gamedev",
    name: { en: "2D rigid bodies", pt: "Corpos rígidos 2D" },
    title: { en: "2D rigid body physics simulator: stacking boxes, friction and torque", pt: "Simulador de corpos rígidos 2D: pilhas de caixas, atrito e torque" },
    summary: {
      en: "Boxes that fall, tip, slide and stack, moved by the same kind of solver as Box2D, with every contact point drawn. Build a tower, a pyramid or a ramp, drop and throw boxes, and change the solver until the stack collapses. The second figure strikes a floating box at a point you choose and shows how much of the blow becomes motion and how much becomes spin.",
      pt: "Caixas que caem, tombam, deslizam e se empilham, movidas pelo mesmo tipo de solver do Box2D, com cada ponto de contato desenhado. Monte uma torre, uma pirâmide ou uma rampa, solte e arremesse caixas e mude o solver até a pilha desabar. A segunda figura golpeia uma caixa flutuante no ponto que você escolher e mostra quanto do golpe vira movimento e quanto vira giro.",
    },
    tryThis: {
      en: [
        "Drag a box out of the bottom of the tower.",
        "Set iterations to 1, switch warm starting off and press reset: the tower leans and falls within seconds.",
        "Press defaults, choose ramp and lower the friction μ to 0.3: the boxes slide off. The ramp is at 20°, so they can only hold while μ is above tan 20° ≈ 0.36.",
        "In the second figure, strike through the centre and then at a corner with the same J: the centre moves at 0.80 m/s both times, but at the corner the box also spins.",
      ],
      pt: [
        "Arraste uma caixa para fora da base da torre.",
        "Ponha as iterações em 1, desligue o warm starting e aperte reiniciar: a torre se inclina e cai em poucos segundos.",
        "Aperte padrões, escolha a rampa e baixe o atrito μ para 0,3: as caixas escorregam. A rampa está a 20°, então elas só se seguram com μ acima de tan 20° ≈ 0,36.",
        "Na segunda figura, golpeie pelo centro e depois numa quina com o mesmo J: o centro anda a 0,80 m/s nas duas vezes, mas na quina a caixa também gira.",
      ],
    },
  },
  {
    id: "damped-spring",
    track: "GameDev", chapter: "springs", trackId: "gamedev",
    name: { en: "Damped spring", pt: "Mola amortecida" },
    title: { en: "Damped spring simulator: frequency, damping ratio and overshoot", pt: "Simulador de mola amortecida: frequência, razão de amortecimento e overshoot" },
    summary: {
      en: "A block follows a target through a spring, the way game cameras and menus are animated. Two sliders control everything: the frequency f sets how fast it reacts, the damping ratio ζ how much it bounces. Drag the target and compare the motion with the exact response curve below.",
      pt: "Um bloco segue um alvo por uma mola, do jeito que se animam câmeras e menus de jogos. Dois sliders controlam tudo: a frequência f define a rapidez da reação, e a razão de amortecimento ζ, o quanto ela balança. Arraste o alvo e compare o movimento com a curva exata da resposta, embaixo.",
    },
    tryThis: {
      en: [
        "Pick ζ = 0.15 and drag the target: the block overshoots by 62 % and rings.",
        "Pick ζ = 0.5: the overshoot drops to 16 %.",
        "Pick ζ = 1, critical damping: the fastest arrival with no overshoot. With ζ = 2 it creeps.",
        "Keep ζ and change f: the curve gets narrower or wider, but the overshoot stays the same.",
      ],
      pt: [
        "Escolha ζ = 0.15 e arraste o alvo: o bloco passa 62 % do ponto e fica oscilando.",
        "Escolha ζ = 0.5: o overshoot cai para 16 %.",
        "Escolha ζ = 1, o amortecimento crítico: a chegada mais rápida sem passar do ponto. Com ζ = 2 o bloco se arrasta.",
        "Mantenha ζ e mude f: a curva fica mais estreita ou mais larga, mas o overshoot continua igual.",
      ],
    },
  },
  {
    id: "circular-motion",
    track: "Physics", chapter: "circular-motion", trackId: "physics",
    name: { en: "Circular motion", pt: "Movimento circular" },
    title: { en: "Circular motion simulator: centripetal acceleration, tension and skidding", pt: "Simulador de movimento circular: aceleração centrípeta, tração e derrapagem" },
    summary: {
      en: "Whirl a ball on a string at constant speed and see its velocity along the tangent and its acceleration towards the centre, with the period and the tension beside them; then cut the string. The second scene puts a car on a flat curve, where only friction can turn it, and compares the grip it needs with the grip it has.",
      pt: "Gire uma bola presa a uma corda com velocidade constante e veja a velocidade ao longo da tangente e a aceleração em direção ao centro, com o período e a tração ao lado; depois corte a corda. A segunda cena põe um carro numa curva plana, onde só o atrito consegue virá-lo, e compara a aderência de que ele precisa com a que ele tem.",
    },
    tryThis: {
      en: [
        "Press play, then cut the string: the ball leaves along the tangent, not outwards.",
        "Double the speed from 4 to 8 m/s: the tension goes from 4 N to 16 N, four times as much.",
        "Halve the radius from 1.2 to 0.6 m at the same speed: the acceleration doubles.",
        "Switch to the car on a curve: with R = 50 m and μ = 0.7 it holds at 65 km/h and skids at 68.",
        "Lower μ to 0.4, a wet road, at 54 km/h: the car slides off.",
      ],
      pt: [
        "Aperte rodar e depois corte a corda: a bola sai pela tangente, não para fora.",
        "Dobre a velocidade de 4 para 8 m/s: a tração vai de 4 N para 16 N, quatro vezes mais.",
        "Reduza o raio à metade, de 1,2 para 0,6 m, com a mesma velocidade: a aceleração dobra.",
        "Troque para o carro na curva: com R = 50 m e μ = 0,7 ele se segura a 65 km/h e derrapa a 68.",
        "Baixe μ para 0,4, pista molhada, a 54 km/h: o carro sai da pista.",
      ],
    },
  },
  {
    id: "pendulum",
    track: "Physics", chapter: "simple-harmonic", trackId: "physics",
    name: { en: "Pendulum: big swings", pt: "Pêndulo: grandes amplitudes" },
    title: { en: "Pendulum simulator: when the small-angle approximation fails", pt: "Simulador de pêndulo: quando a aproximação de ângulos pequenos falha" },
    summary: {
      en: "Two pendulums released from the same angle: one follows the true equation θ'' = −(g/L) sin θ, the other the textbook small-angle answer that assumes sin θ ≈ θ. Raise the release angle and watch them drift apart, with the exact period and the approximate one side by side.",
      pt: "Dois pêndulos soltos do mesmo ângulo: um segue a equação verdadeira θ'' = −(g/L) sen θ, o outro a resposta de livro para ângulos pequenos, que supõe sen θ ≈ θ. Aumente o ângulo de soltura e veja os dois se separarem, com o período exato e o aproximado lado a lado.",
    },
    tryThis: {
      en: [
        "At 10° the two bobs stay together for many swings: the approximation is good.",
        "At 90° the true period is already about 18 % longer.",
        "At 175° the approximation still says about 2.0 s, while the real pendulum takes about 5.8 s, nearly three times as long.",
      ],
      pt: [
        "Em 10° as duas massas andam juntas por muitas oscilações: a aproximação é boa.",
        "Em 90° o período verdadeiro já é cerca de 18 % maior.",
        "Em 175° a aproximação continua dizendo cerca de 2,0 s, enquanto o pêndulo real leva cerca de 5,8 s, quase três vezes mais.",
      ],
    },
  },
  {
    id: "projectile",
    track: "Physics", chapter: "kinematics-2d", trackId: "physics",
    name: { en: "Projectile launcher", pt: "Lançador de projéteis" },
    title: { en: "Projectile motion simulator: angle, speed, range and air drag", pt: "Simulador de lançamento oblíquo: ângulo, velocidade, alcance e resistência do ar" },
    summary: {
      en: "Fire a ball at any angle and speed, from the ground or from a height, on the Earth, the Moon or Mars. Two shadow balls copy only its height and only its horizontal position, which shows that a projectile is two independent one-dimensional motions; switch on air drag to see where the textbook parabola stops being true.",
      pt: "Dispare uma bola com qualquer ângulo e velocidade, do chão ou de uma altura, na Terra, na Lua ou em Marte. Duas bolas sombra copiam só a altura e só a posição horizontal, o que mostra que um projétil são dois movimentos independentes em uma dimensão; ligue a resistência do ar para ver onde a parábola do livro deixa de valer.",
    },
    tryThis: {
      en: [
        "Fire at 45° and 20 m/s: the ball lands about 40.8 m away after 2.88 s.",
        "Fire at 30° and then at 60°: both trails land at the same spot, about 35.3 m.",
        "Switch to the Moon with the same shot: the range grows to about 247 m, six times as far.",
        "Back on Earth, switch on air drag: the 45° shot falls to about 26 m, and the best angle drops to about 42°.",
      ],
      pt: [
        "Dispare a 45° e 20 m/s: a bola cai a cerca de 40,8 m depois de 2,88 s.",
        "Dispare a 30° e depois a 60°: os dois rastros caem no mesmo ponto, a cerca de 35,3 m.",
        "Troque para a Lua com o mesmo disparo: o alcance vai para cerca de 247 m, seis vezes mais longe.",
        "De volta à Terra, ligue a resistência do ar: o disparo a 45° cai para cerca de 26 m, e o melhor ângulo desce para cerca de 42°.",
      ],
    },
  },
  {
    id: "periodic-table",
    track: "Chemistry", chapter: "periodic-trends", trackId: "chemistry",
    name: { en: "Periodic table trends", pt: "Tendências da tabela periódica" },
    title: { en: "Interactive periodic table: radius, ionisation energy and electronegativity trends", pt: "Tabela periódica interativa: tendências de raio, energia de ionização e eletronegatividade" },
    summary: {
      en: "All 118 elements coloured by one property at a time: category, state at 25 °C, covalent radius, first ionisation energy, electronegativity, electron affinity, density and melting point, with a card for each element. Switch to the graph against the atomic number to see the saw-tooth that gives the table its name.",
      pt: "Os 118 elementos coloridos por uma propriedade de cada vez: categoria, estado a 25 °C, raio covalente, primeira energia de ionização, eletronegatividade, afinidade eletrônica, densidade e ponto de fusão, com uma ficha para cada elemento. Troque para o gráfico contra o número atômico para ver o dente de serra que dá nome à tabela.",
    },
    tryThis: {
      en: [
        "Colour by category: metals fill the left and the middle, with a staircase of metalloids before the nonmetals.",
        "Colour by electronegativity and find the top: fluorine, 3.98.",
        "Switch to the graph of ionisation energy: it peaks at every noble gas and drops at the alkali metal that follows.",
        "Press \"break it: order by mass\": Ar and K, Co and Ni, Te and I come out swapped.",
      ],
      pt: [
        "Colora por categoria: os metais ocupam a esquerda e o meio, com uma escada de semimetais antes dos não metais.",
        "Colora por eletronegatividade e ache o topo: o flúor, 3,98.",
        "Troque para o gráfico da energia de ionização: ela tem um pico em cada gás nobre e cai no metal alcalino seguinte.",
        "Aperte \"quebre: ordenar pela massa\": Ar e K, Co e Ni, Te e I saem trocados.",
      ],
    },
  },
  {
    id: "perceptron",
    track: "AI", chapter: "perceptron", trackId: "ai",
    name: { en: "Perceptron", pt: "Perceptron" },
    title: { en: "Perceptron simulator: watch the learning rule move the line", pt: "Simulador de perceptron: veja a regra de aprendizado mover a reta" },
    summary: {
      en: "A single neuron learns to tell which students passed from their hours of study and of sleep. Step through the perceptron rule one student at a time: every mistake turns and shifts the dividing line, and the counters show how many epochs and updates it takes, or that it never finishes when no line can separate the data.",
      pt: "Um único neurônio aprende a dizer quais alunos passaram a partir das horas de estudo e de sono. Avance a regra do perceptron um aluno de cada vez: cada erro gira e desloca a reta divisória, e os contadores mostram quantas épocas e atualizações ela leva, ou que nunca termina quando nenhuma reta separa os dados.",
    },
    tryThis: {
      en: [
        "With 12 students and centred features, press one epoch twice: the rule stops after 3 updates.",
        "Switch to raw hours and press 100 epochs until it stops: the same data now takes 804 epochs and 1807 updates.",
        "Switch to all 14: no line separates them, so the rule never stops; the pocket keeps the best line, with 1 student wrong.",
      ],
      pt: [
        "Com 12 alunos e dados centrados, aperte uma época duas vezes: a regra para depois de 3 atualizações.",
        "Troque para horas cruas e aperte 100 épocas até parar: os mesmos dados agora levam 804 épocas e 1807 atualizações.",
        "Troque para todos os 14: nenhuma reta separa os alunos, então a regra nunca para; o bolso guarda a melhor reta, com 1 aluno errado.",
      ],
    },
  },
  {
    id: "neural-network",
    track: "AI", chapter: "mlp", trackId: "ai",
    name: { en: "Neural network: XOR", pt: "Rede neural: XOR" },
    title: { en: "Neural network simulator: how a hidden layer solves XOR", pt: "Simulador de rede neural: como uma camada escondida resolve o XOR" },
    summary: {
      en: "A network with two hidden neurons computes XOR, the problem a single neuron cannot solve, and shows every value inside it. Beside the network, the input square shaded by the output, and the same square after the hidden layer has bent it, where one straight line is now enough.",
      pt: "Uma rede com dois neurônios escondidos calcula o XOR, o problema que um neurônio sozinho não resolve, e mostra cada valor dentro dela. Ao lado da rede, o quadrado das entradas sombreado pela saída e o mesmo quadrado depois que a camada escondida o dobrou, onde uma única reta passa a bastar.",
    },
    tryThis: {
      en: [
        "Click each corner of the square and follow its values through the network.",
        "Lower the steepness k: below about 2.2 the network starts getting XOR wrong.",
        "Choose \"no activation (break it)\": the square is flattened onto one line, and no k gets all four corners right.",
      ],
      pt: [
        "Clique em cada canto do quadrado e acompanhe os valores dele pela rede.",
        "Diminua a inclinação k: abaixo de cerca de 2,2 a rede começa a errar o XOR.",
        "Escolha \"sem ativação (quebre isso)\": o quadrado vira uma única reta, e nenhum k acerta os quatro cantos.",
      ],
    },
  },
  {
    id: "matrix-basis",
    track: "OpenGL", chapter: "linear-algebra", trackId: "opengl",
    name: { en: "Matrix as basis vectors", pt: "Matriz como vetores de base" },
    title: { en: "2D matrix transformation visualizer: basis vectors, determinant and GLM", pt: "Visualizador de transformações 2D com matrizes: vetores de base, determinante e GLM" },
    summary: {
      en: "Drag the two basis vectors î and ĵ and the whole plane follows: the grid, an F-shaped figure and a vector v, with the 2×2 matrix whose columns are î and ĵ written beside them. The determinant shows how areas grow, shrink, flip or collapse, and the same matrix is printed as GLM code.",
      pt: "Arraste os dois vetores de base î e ĵ e o plano inteiro vai junto: a grade, uma figura em forma de F e um vetor v, com a matriz 2×2 cujas colunas são î e ĵ escrita ao lado. O determinante mostra como as áreas crescem, encolhem, viram do avesso ou somem, e a mesma matriz aparece como código GLM.",
    },
    tryThis: {
      en: [
        "Pick shear: î stays at (1, 0) and ĵ leans to (1, 1), so v = (2, 1) lands at 2·(1, 0) + 1·(1, 1) = (3, 1).",
        "Pick scale: the determinant is 1.5 × 0.75 = 1.125, and the F's area grows by that factor.",
        "Pick reflect: the determinant turns negative and the F is drawn mirrored.",
        "Pick det = 0: ĵ = (2, 1) is exactly twice î = (1, 0.5), and the whole plane falls onto one line.",
      ],
      pt: [
        "Escolha cisalhamento: î fica em (1, 0) e ĵ se inclina para (1, 1), então v = (2, 1) vai para 2·(1, 0) + 1·(1, 1) = (3, 1).",
        "Escolha escala: o determinante é 1,5 × 0,75 = 1,125, e a área do F cresce por esse fator.",
        "Escolha reflexão: o determinante fica negativo e o F aparece espelhado.",
        "Escolha det = 0: ĵ = (2, 1) é exatamente o dobro de î = (1, 0,5), e o plano inteiro cai numa reta.",
      ],
    },
  },
  {
    id: "black-hole",
    track: "GLSL", chapter: "black-hole", trackId: "glsl",
    name: { en: "Black hole", pt: "Buraco negro" },
    title: { en: "Black hole simulator: ray-traced light bending in your browser", pt: "Simulador de buraco negro: luz curvada por ray tracing no navegador" },
    summary: {
      en: "A black hole and its glowing disk of gas, ray traced on your GPU: every pixel follows a ray of light around the hole, integrated step by step. Switch the bending between none, Newton and Einstein, turn the Doppler and gravitational redshifts on and off, and orbit the camera to see why the far side of the disk appears above the shadow.",
      pt: "Um buraco negro e o seu disco de gás brilhante, renderizados por ray tracing na sua GPU: cada pixel segue um raio de luz em volta do buraco, integrado passo a passo. Troque a curvatura entre nenhuma, Newton e Einstein, ligue e desligue os desvios Doppler e gravitacional e gire a câmera para ver por que o lado de trás do disco aparece por cima da sombra.",
    },
    tryThis: {
      en: [
        "Set bending to none, then Newton, then Einstein: the arc over the shadow appears only with bending, and Newton's bends half as much.",
        "Switch the view to images to see how many times each ray met the disk.",
        "Turn Doppler off: the two sides of the disk become equally bright.",
        "Move the camera close (distance D near 3 rₛ) and orbit.",
      ],
      pt: [
        "Ponha a curvatura em nenhuma, depois Newton, depois Einstein: o arco sobre a sombra só aparece com curvatura, e a de Newton curva a metade.",
        "Troque a visualização para imagens e veja quantas vezes cada raio encontrou o disco.",
        "Desligue o Doppler: os dois lados do disco ficam igualmente brilhantes.",
        "Aproxime a câmera (distância D perto de 3 rₛ) e gire.",
      ],
    },
    needs: "webgl2",
  },
];

export function getSimulator(id: string): Simulator | undefined {
  return SIMULATORS.find((s) => s.id === id);
}
