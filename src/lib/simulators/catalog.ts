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
