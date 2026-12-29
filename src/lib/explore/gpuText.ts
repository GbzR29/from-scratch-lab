// ── "Inside the GPU" experience: its words ───────────────────────────────────
// EN + PT. `stages` follows the stops of components/explore/gpu/stage.ts: memory, layout,
// vertex shader, clipping, rasterization, fragment shader, framebuffer.

import type { UrlLang } from "@/lib/tracks/urls";

const en = {
  name: "Inside the GPU",
  kicker: "Interactive laboratory",
  seoTitle: "Inside the GPU: the graphics pipeline, one triangle from bytes to pixels",
  seoDesc: "Follow one triangle through the OpenGL pipeline: the bytes of the VBO, stride and offset, vertex shader, clipping, rasterization, fragment shader and depth test. Change any byte and watch the pixels follow. Free, in the browser.",
  cardText: "Follow one triangle from 72 bytes to the screen. Flip a bit, break the stride, drag a vertex, and watch every stage answer.",

  aimTitle: "Inside the GPU",
  aimBody: "This picture was 72 bytes a moment ago. Seven stages turned them into pixels, and here you can stop at each one, look inside and change it.",
  start: "Start from the bytes",

  next: "Next", again: "Back to the bytes", lesson: "Read the lesson on the pipeline", reset: "Undo my changes",
  play: "Play", pause: "Pause", before: "Previous stage", after: "Next stage", speed: "Speed", timeline: "Place in the pipeline",
  code: "The code of this stage",
  byKeys: "On the keyboard, with the drawing in focus:",

  stages: [
    { name: "Memory", words: "The vertex buffer (VBO) is a row of 72 bytes, written here in hexadecimal. Nothing in it says what they mean. Choose four of them and flip their bits.",
      drawing: "The 72 bytes of the vertex buffer.", keys: "arrows choose the float." },
    { name: "Layout", words: "The vertex array (VAO) records how to read those bytes. For each attribute, vertex i starts at byte offset + i × stride. Here a vertex takes 24 bytes: 3 floats of position and 3 of colour, 4 bytes each.",
      drawing: "The bytes joined into floats, coloured by the attribute that reads them, and the three vertices they make.", keys: "arrows choose the float." },
    { name: "Vertex shader", words: "Your first program runs three times, once per vertex, and none of the runs sees the others. It places its vertex by writing gl_Position. Drag one: the new position goes back into the bytes.",
      drawing: "The three vertices where the vertex shader placed them.", keys: "1, 2 and 3 choose the vertex and the arrows move it." },
    { name: "Clipping", words: "The vertices are joined into a triangle. The GPU cuts away what falls outside the visible volume, then divides x, y and z by w. What is left lies between −1 and 1 on every axis.",
      drawing: "The triangle cut along the edges of the visible square.", keys: "1, 2 and 3 choose the vertex and the arrows move it." },
    { name: "Rasterization", words: "The square from −1 to 1 is stretched over the pixels of the window. Each pixel whose centre falls inside the triangle becomes a fragment. Choose one to see how much of each vertex it takes.",
      drawing: "The grid of pixels, with the ones the triangle covers lit up.", keys: "arrows choose the pixel." },
    { name: "Fragment shader", words: "Your second program runs once for each fragment, and its result is the colour. The runs happen in parallel, in no order you can count on. The inputs arrive already mixed from the three vertices.",
      drawing: "Each fragment in the colour its shader returned.", keys: "arrows choose the pixel." },
    { name: "Framebuffer", words: "A grey box was drawn before the triangle. Each pixel remembers the depth of what it shows, and a fragment is written only if it is nearer. What passes is the picture you see.",
      drawing: "The final picture: the triangle and the grey box, each in front where it is nearer.", keys: "arrows choose the pixel." },
  ],

  // Memory
  float: "Float", bytes: "bytes", value: "Value", bitsOf: "Bits of the chosen float", byte: "byte",
  sign: "sign", exponent: "exponent", fraction: "fraction",
  bitsNote: "The four bytes are in memory order, the lowest first (little-endian), so the sign is in the last one.",
  bit: "bit {n} of byte {b}",
  notNumber: "These bits are not a finite number. With one in a position, the GPU draws nothing.",
  // Layout
  presets: "Common mistakes", correct: "Correct", stride12: "Stride 12", colour0: "Colour at offset 0", packed: "Stride 0",
  presetNotes: {
    correct: "Every vertex gets its own 24 bytes.",
    stride12: "The next vertex starts 12 bytes on, where the colour is: colours are read as positions.",
    colour0: "The colour starts where the position does, so the coordinates are read as red, green and blue. Negative ones become 0.",
    packed: "Stride 0 means the values are packed together, 12 bytes from one to the next. That is wrong for this buffer, where position and colour alternate.",
    other: "Follow the colours: they show which floats each attribute reads.",
  },
  stride: "stride", offset: "offset",
  past: "Part of the reading goes past byte 72, the end of the buffer. In OpenGL that is undefined behaviour; here it reads zeros.",
  // Vertex shader and clipping
  turn: "Turn", scale: "Scale", move: "Move", tilt: "Tilt",
  wNote: "The tilt moves one side away. w = 1 + 0.5 · z grows with that distance, as seen by a camera 2 units from the centre; dividing by w makes what is far smaller.",
  vertex: "vertex", outside: "outside",
  corners: "Clipping left a polygon of {n} corners, drawn as {m} triangles.", uncut: "Nothing was outside, so nothing was cut.", nothing: "Nothing of the triangle is left inside.",
  // Pixels
  resolution: "Size of the framebuffer", covers: "The triangle covers {n} of the {all} pixels.",
  pixel: "Pixel", centre: "centre", noFragment: "The centre is outside the triangle: there is no fragment here.",
  weights: "Share of each vertex", weightsNote: "The three shares add up to 1. They are how the colours, and any other out variable, reach the fragment shader.",
  shaders: "Fragment shader", blend: "Mixed colours", flat: "One colour", stripes: "Stripes", depth: "Depth",
  // Framebuffer
  boxDepth: "Depth of the grey box", depthTest: "Depth test", on: "on", off: "off",
  fragmentDepth: "Depth of the fragment", stored: "Depth already there", written: "Nearer: written.", discarded: "Farther: discarded.", untested: "No test: written over whatever was there.",
  depthNote: "0 is the nearest and 1 the farthest. An empty pixel holds 1.",
  finalColour: "Colour on the screen",
};

const pt: typeof en = {
  name: "Por dentro da GPU",
  kicker: "Laboratório interativo",
  seoTitle: "Por dentro da GPU: o pipeline gráfico, um triângulo dos bytes aos pixels",
  seoDesc: "Acompanhe um triângulo pelo pipeline do OpenGL: os bytes do VBO, stride e offset, vertex shader, recorte, rasterização, fragment shader e teste de profundidade. Mude qualquer byte e veja os pixels mudarem. Grátis, no navegador.",
  cardText: "Acompanhe um triângulo de 72 bytes até a tela. Troque um bit, erre o stride, arraste um vértice e veja cada etapa responder.",

  aimTitle: "Por dentro da GPU",
  aimBody: "Há um instante, esta imagem eram 72 bytes. Sete etapas os transformaram em pixels, e aqui você pode parar em cada uma, olhar por dentro e mudar o que quiser.",
  start: "Começar pelos bytes",

  next: "Seguir", again: "Voltar aos bytes", lesson: "Ler a aula sobre o pipeline", reset: "Desfazer mudanças",
  play: "Reproduzir", pause: "Pausar", before: "Etapa anterior", after: "Próxima etapa", speed: "Velocidade", timeline: "Posição no pipeline",
  code: "O código desta etapa",
  byKeys: "No teclado, com o desenho em foco:",

  stages: [
    { name: "Memória", words: "O buffer de vértices (VBO) é uma fila de 72 bytes, escritos aqui em hexadecimal. Nada nele diz o que significam. Escolha quatro deles e troque os bits.",
      drawing: "Os 72 bytes do buffer de vértices.", keys: "as setas escolhem o float." },
    { name: "Layout", words: "O vertex array (VAO) guarda como ler esses bytes. Em cada atributo, o vértice i começa no byte offset + i × stride. Aqui um vértice ocupa 24 bytes: 3 floats de posição e 3 de cor, com 4 bytes cada.",
      drawing: "Os bytes reunidos em floats, com a cor do atributo que os lê, e os três vértices que eles formam.", keys: "as setas escolhem o float." },
    { name: "Vertex shader", words: "Seu primeiro programa roda três vezes, uma por vértice, e nenhuma execução vê as outras. Ele posiciona o vértice escrevendo em gl_Position. Arraste um deles: a posição nova volta para os bytes.",
      drawing: "Os três vértices onde o vertex shader os colocou.", keys: "1, 2 e 3 escolhem o vértice, e as setas o movem." },
    { name: "Recorte", words: "Os vértices são ligados num triângulo. A GPU corta o que fica fora do volume visível e depois divide x, y e z por w. O que sobra está entre −1 e 1 em todos os eixos.",
      drawing: "O triângulo cortado nas bordas do quadrado visível.", keys: "1, 2 e 3 escolhem o vértice, e as setas o movem." },
    { name: "Rasterização", words: "O quadrado de −1 a 1 é esticado sobre os pixels da janela. Cada pixel cujo centro cai dentro do triângulo vira um fragmento. Escolha um para ver quanto ele recebe de cada vértice.",
      drawing: "A grade de pixels, com os que o triângulo cobre acesos.", keys: "as setas escolhem o pixel." },
    { name: "Fragment shader", words: "Seu segundo programa roda uma vez por fragmento, e o resultado é a cor. As execuções acontecem em paralelo, sem ordem garantida. As entradas já chegam misturadas dos três vértices.",
      drawing: "Cada fragmento com a cor que o shader devolveu.", keys: "as setas escolhem o pixel." },
    { name: "Framebuffer", words: "Uma caixa cinza foi desenhada antes do triângulo. Cada pixel guarda a profundidade do que mostra, e um fragmento só é escrito se estiver mais perto. O que passa é a imagem que você vê.",
      drawing: "A imagem final: o triângulo e a caixa cinza, cada um na frente onde está mais perto.", keys: "as setas escolhem o pixel." },
  ],

  float: "Float", bytes: "bytes", value: "Valor", bitsOf: "Bits do float escolhido", byte: "byte",
  sign: "sinal", exponent: "expoente", fraction: "fração",
  bitsNote: "Os quatro bytes estão na ordem da memória, do menos para o mais significativo (little-endian), por isso o sinal fica no último.",
  bit: "bit {n} do byte {b}",
  notNumber: "Esses bits não formam um número finito. Com um valor assim na posição, a GPU não desenha nada.",
  presets: "Erros comuns", correct: "Correto", stride12: "Stride 12", colour0: "Cor no offset 0", packed: "Stride 0",
  presetNotes: {
    correct: "Cada vértice recebe os seus 24 bytes.",
    stride12: "O vértice seguinte começa 12 bytes adiante, onde está a cor: cores são lidas como posições.",
    colour0: "A cor começa no mesmo lugar que a posição, então as coordenadas são lidas como vermelho, verde e azul. As negativas viram 0.",
    packed: "Stride 0 quer dizer valores colados, a 12 bytes um do outro. Isso está errado neste buffer, em que posição e cor se alternam.",
    other: "Siga as cores: elas mostram quais floats cada atributo lê.",
  },
  stride: "stride", offset: "offset",
  past: "Parte da leitura passa do byte 72, o fim do buffer. No OpenGL isso é comportamento indefinido; aqui são lidos zeros.",
  turn: "Girar", scale: "Escala", move: "Mover", tilt: "Inclinar",
  wNote: "Inclinar afasta um dos lados. w = 1 + 0,5 · z cresce com essa distância, como vista por uma câmera a 2 unidades do centro; dividir por w diminui o que está longe.",
  vertex: "vértice", outside: "fora",
  corners: "O recorte deixou um polígono de {n} cantos, desenhado como {m} triângulos.", uncut: "Nada estava fora, então nada foi cortado.", nothing: "Não sobrou nada do triângulo do lado de dentro.",
  resolution: "Tamanho do framebuffer", covers: "O triângulo cobre {n} dos {all} pixels.",
  pixel: "Pixel", centre: "centro", noFragment: "O centro está fora do triângulo: aqui não há fragmento.",
  weights: "Parte de cada vértice", weightsNote: "As três partes somam 1. É por elas que as cores, e qualquer outra variável out, chegam ao fragment shader.",
  shaders: "Fragment shader", blend: "Cores misturadas", flat: "Uma cor", stripes: "Listras", depth: "Profundidade",
  boxDepth: "Profundidade da caixa cinza", depthTest: "Teste de profundidade", on: "ligado", off: "desligado",
  fragmentDepth: "Profundidade do fragmento", stored: "Profundidade que já estava lá", written: "Mais perto: escrito.", discarded: "Mais longe: descartado.", untested: "Sem teste: escrito por cima do que havia.",
  depthNote: "0 é o mais perto e 1 o mais longe. Um pixel vazio guarda 1.",
  finalColour: "Cor na tela",
};

export const GPU_TEXT: Record<UrlLang, typeof en> = { en, pt };
export type GpuText = typeof en;
