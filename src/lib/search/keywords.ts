// src/lib/search/keywords.ts
// Words a beginner types that a track's title and description do not contain
// ("how to make a game" has to find Game Dev). [English, Portuguese]; the
// Portuguese search matches both. Only tracks: lessons are found by title.

export const TRACK_KEYWORDS: Record<string, [string, string]> = {
  cpp: ["programming coding code beginner first program pointers memory", "programação programar código iniciante primeiro programa ponteiros memória"],
  asm: ["how computers work cpu processor low level machine code", "como o computador funciona processador baixo nível código de máquina"],
  opengl: ["3d graphics rendering renderer engine graphics engine gpu", "gráficos 3d renderização renderizador motor gráfico engine gráfica"],
  glsl: ["shader shaders gpu effects procedural art", "efeitos arte procedural"],
  sdl3: ["window input 2d game sprites keyboard", "janela entrada jogo 2d teclado"],
  gamedev: ["game games video game game engine platformer 2d", "jogo jogos videogame motor de jogo plataforma"],
  math: ["maths mathematics calculus algebra geometry statistics", "matemática cálculo álgebra geometria estatística"],
  algorithms: ["data structures sorting searching interview big o", "estruturas de dados ordenação busca entrevista"],
  vulkan: ["graphics api gpu engine low level graphics", "api gráfica motor gráfico"],
  ai: ["machine learning neural network neural networks deep learning ml", "ia aprendizado de máquina rede neural redes neurais inteligência artificial"],
  genai: ["generative ai image generator text to image stable diffusion comfyui prompt latent flux midjourney", "ia generativa gerador de imagens texto para imagem gerar imagens criar imagens prompts difusão"],
  physics: ["simulation mechanics forces motion", "física simulação mecânica forças movimento"],
  chemistry: ["periodic table molecules reactions", "química tabela periódica moléculas reações"],
  music: ["music theory piano harmony chords", "teoria musical piano harmonia acordes"],
};
