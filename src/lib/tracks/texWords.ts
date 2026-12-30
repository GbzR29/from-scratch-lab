// ── Words inside formulas, in Portuguese ──────────────────────────────────────
// The \text{…} of the formulas that are words of the language, not names, keyed
// by their exact English text (spaces included). A name the code or the prose
// uses (stride, offset, mask) has no entry and stays as it is; a word that needs
// a different translation in one lesson goes through tx there instead.

export const TEX_WORDS: Record<string, string> = {
  // ── Links between statements ──
  "and": "e", " and ": " e ", "(and ": "(e ", "or": "ou", " or ": " ou ",
  "with": "com", " with ": " com ", "if ": "se ", " if ": " se ", "otherwise": "caso contrário",
  " when ": " quando ", " when": " quando", "from ": "de ", " from ": " de ", " to ": " a ", "on ": "em ", " on ": " em ",
  "for every ": "para todo ", " for every ": " para todo ", " such that ": " tal que ", " there is a ": " existe ",
  "in general": "em geral", "in particular": "em particular", "at most ": "no máximo ", "with probability ": "com probabilidade ",
  "stop": "pare", " (after)": " (depois)", " (before)": " (antes)", " in units where ": " em unidades em que ",

  // ── Maths ──
  "acute": "acutângulo", "obtuse": "obtusângulo", "angle": "ângulo", "turn": "volta",
  "Area": "Área", "area": "área", "area under ": "área sob ",
  "asymptotes: ": "assíntotas: ", "square": "quadrada", "average rate": "taxa média", "at least one arrival in ": "pelo menos uma chegada em ",
  " real roots": " raízes reais", " real": " reais", " planar": " planar", " copies": " cópias",
  "values": "valores", " hours": " horas", "terms": "termos", "error": "erro",
  "change": "variação", "new": "novo", "old": "antigo", "share of ": "parte de ",
  "divisors": "divisores", "constant": "constante", "decay:": "decaimento:",
  "left": "esquerda", "right": "direita", "top": "topo", "bottom": "base", "near": "perto", "far": "longe",
  "rise": "subida", "run": "avanço",
  "row ": "linha ", "column ": "coluna ", "post ": "posto ", "(first entry)": "(primeira entrada)",
  "parallel: ": "paralelas: ", "perpendicular: ": "perpendiculares: ", "plane: ": "plano: ",
  "prism: ": "prisma: ", "pyramid: ": "pirâmide: ", "front: ": "frente: ", "side: ": "lado: ", "top: ": "topo: ",
  " edges": " arestas", " even": " par", " odd": " ímpar", "odd": "ímpares", "even": "par", "(a sum of even numbers)": "(uma soma de números pares)",
  "number of walks ": "número de passeios ",
  "number of (vertex, edge) pairs where the edge touches the vertex": "número de pares (vértice, aresta) em que a aresta toca o vértice",
  "number of times the trail passes through ": "número de vezes que a trilha passa por ",
  "Euler circuit": "circuito euleriano", "Euler trail, not closed": "trilha euleriana aberta", " has a Hamilton cycle": " tem um ciclo hamiltoniano",
  "labels ": "rótulos ", "code ": "código ", "trees on ": "árvores com vértices ", "full binary tree: ": "árvore binária cheia: ",
  "edges around the face": "arestas ao redor da face", " one colour per vertex": " uma cor por vértice", "spanning tree: ": "árvore geradora: ",

  "corners": "cantos", "exact: ": "exato: ", "sum": "soma", "days": "dias", "undefined": "indefinido", "net outflow": "saída líquida", "rain": "chuva",
  "not ": "não ", "all ": "todos os ", " terms equal ": " termos iguais a ", " for ": " para ", " of ": " de ",
  "start": "início", "circuit: no odd vertex": "circuito: nenhum vértice ímpar",
  "trail: exactly 2 odd vertices, its two ends": "trilha: exatamente 2 vértices ímpares, as duas pontas",
  "start at one bottom corner, end at the other": "comece em um canto de baixo, termine no outro",
  "number of ends of ": "número de pontas de ", "a sum of ": "uma soma de ", " odd numbers is even": " números ímpares é par", " is even": " é par",
  "the number of odd-degree vertices is even": "o número de vértices de grau ímpar é par",
  "add an edge ": "acrescente uma aresta ", " of the graph that is not in the tree": " do grafo que não está na árvore",
  "tetrahedron, octahedron, cube, icosahedron, dodecahedron": "tetraedro, octaedro, cubo, icosaedro, dodecaedro",
  " is planar with ": " é planar com ", " vertices: 6-colour it": " vértices: pinte com 6 cores",
  " has at most 5 neighbours, so a 6th colour is free for it": " tem no máximo 5 vizinhos, então sobra uma 6ª cor para ele",
  "bring down ": "desça ", " then repeat: ": " depois repita: ", "next coefficient": "próximo coeficiente",
  "assume every tree on ": "suponha que toda árvore com ", " vertices has ": " vértices tem ", " vertices": " vértices",
  "leaf: a tree on ": "folha: uma árvore com ", "rest ": "resto ", "no line to project onto": "não há reta onde projetar",
  "cone frustum": "tronco de cone", "pyramid frustum": "tronco de pirâmide",

  // ── Physics, chemistry, music ──
  "each O gets 3 lone pairs": "cada O recebe 3 pares livres", "C has only ": "C tem só ", "measured: ": "medido: ",
  "floats on water": "flutua na água", " symbols": " símbolos", "dark for every ": "escuro para todo ",
  "drift": "deriva", "uniform field": "campo uniforme", "period ": "período ", " in metres": " em metros",
  "bright: ": "claro: ", "dark: ": "escuro: ", "photons/s": "fótons/s", "(gas)": "(gás)", "electrons": "elétrons", "loudness": "volume percebido",
  "ionic character": "caráter iônico", "empirical formula": "fórmula empírica", "molecular formula": "fórmula molecular", "one atom": "um átomo",
  "mass of H in one molecule": "massa de H em uma molécula", "mass of one molecule": "massa de uma molécula", "sinks in water": "afunda na água",
  "BPM beats": "BPM batidas", "A on B": "A em B", "B on A": "B em A",

  // ── AI ──
  "node": "nó",
  "if the game is over": "se o jogo acabou", "if MAX is to move": "se é a vez de MAX", "if MIN is to move": "se é a vez de MIN",
  "stop searching this node's remaining children": "pare de buscar os filhos restantes deste nó",
  "alpha-beta, best ordering: ": "alfa-beta, melhor ordem: ",
  "the smallest ": "o menor ",

  // ── Graphics and games ──
  "AABB outside": "AABB fora", "sphere outside": "esfera fora", "occluded": "ocultado", "(x and y only)": "(só x e y)",
  "(transmittance, Beer–Lambert)": "(transmitância, Beer–Lambert)", "toward the sun": "em direção ao sol",
  "sharp": "nítida", "blocky": "em blocos", "cost": "custo", "white": "branco", "planes": "planos",
  "brightness": "brilho", "cell on screen": "célula na tela", "speed on screen": "velocidade na tela", "tip": "ponta",
  "colour": "cor", "vertex 2's colour: ": "cor do vértice 2: ", "point": "ponto", "level": "nível", "levels": "níveis",
  "equal": "igual", "ceiling: ": "teto: ", "floor: ": "chão: ",
  "refine to ": "refine até ", "coarsen past ": "simplifique além de ",
  "cull cluster": "descarte o cluster", "keep": "mantenha", "culled: ": "com descarte: ", "naive forward: ": "forward ingênuo: ",
  "discard if ": "descarte se ", "explicit:": "explícito:", "semi-implicit:": "semi-implícito:", "age": "idade", "life": "vida",
  "frames": "quadros", "glow: ": "brilho: ", "outline: ": "contorno: ", "round: ": "arredondar: ", "onion: ": "casca: ",
  "never": "nunca", "always": "sempre", "irradiance": "irradiância", "speed in cells": "velocidade em células",
  "diamond: ": "diamante: ", "glass: ": "vidro: ", "back: ": "trás: ", "hit when ": "acerto quando ", "repeat: ": "repetir: ", "hit": "acerto",
  "in shadow": "na sombra", "normal, screen:": "normal, tela:", "normal, world:": "normal, mundo:", "scale:": "escala:", "pass": "passa",
  "pixelate:": "pixelizar:", "vignette:": "vinheta:", "aberration:": "aberração:", "alpha blend:": "mistura alfa:",
  "px in ": "px em ", "samples": "amostras", " samples": " amostras",
  "scale: ": "escala: ", "translate: ": "translação: ", "shear: ": "cisalhamento: ",
  "uniform:": "uniforme:", "cosine:": "cosseno:", "wait on fence": "espere a fence",
};

/** Shapes in an index: V_\text{cone}. The other one-word indices are names and stay. */
export const TEX_SHAPES: Record<string, string> = {
  "box": "caixa", "cube": "cubo", "prism": "prisma", "cylinder": "cilindro", "cyl": "cil", "pyramid": "pirâmide", "hemi": "hemi",
  "sphere": "esfera", "sector": "setor", "square": "quadrado", "rect": "ret", "triangle": "triângulo", "para": "paral", "polygon": "polígono",
  "ring": "anel", "disc": "disco",
};

/** Words under an \underbrace, which say what that part of the formula is. */
export const TEX_LABELS: Record<string, string> = {
  "across": "travessia", "along": "ao longo do rio", "gravity": "gravidade", "height": "altura", "width": "largura",
  "prior": "a priori", "prior mean": "média a priori", "data": "dados", "likelihood": "verossimilhança", "bias": "viés", "variance": "variância", "noise": "ruído",
  "exploit": "aproveitar", "explore": "explorar", "target": "alvo", "new": "novo",
  "ambient": "ambiente", "diffuse": "difusa", "specular": "especular", "rotate": "rotação", "translate": "translação",
  "pass": "passada", "most expensive": "mais cara", "least": "menos cara", "exposure": "exposição",
  "Gaussian blur": "desfoque gaussiano", "sharpen": "nitidez", "Laplacian edges": "bordas (laplaciano)",
  "ACES (Narkowicz fit)": "ACES (ajuste de Narkowicz)",
  "irradiance map": "mapa de irradiância", "specular (next chapter)": "especular (próximo capítulo)",
  "prefiltered env (roughness)": "ambiente pré-filtrado (rugosidade)",
  "fragments shaded": "fragmentos sombreados", "can jump": "pode pular", "wants to jump": "quer pular",
};
