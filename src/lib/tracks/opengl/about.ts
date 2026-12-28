// ── About the OpenGL track ────────────────────────────────────────────────────
// The text block of the track page (/OpenGL, /pt/OpenGL): what the track is,
// what the reader builds, what they need and the projects they can download
// (tests/projects.test.ts checks that list). Read by components/track/TrackAbout.

import type { TrackAbout } from "@/lib/tracks/about";
import { chapterHref, type UrlLang } from "@/lib/tracks/urls";

/** The section of a lesson that offers its program as a project. */
const project = (chapterId: string, lang: UrlLang) => `${chapterHref("OpenGL", chapterId, lang)}#the-whole-project-ready-to-build`;

export const openglAbout: TrackAbout = {
  en: {
    title: "Learn modern OpenGL 4.6 in C++, with figures you can move",
    paragraphs: [
      "OpenGL is the graphics API many people start with: a C++ program sends vertices, textures and small programs called shaders to the GPU, and the GPU draws the picture. This tutorial teaches the modern, shader-based OpenGL, with a 4.6 Core context from the first window. It begins with a single triangle and goes on to lighting, shadows, physically based rendering, post-processing and compute shaders.",
      "Each lesson has two halves. The interactive figures run in your browser, so you can turn a matrix, move a light or follow a vertex through the pipeline before writing any code. The C++ runs on your own computer, because a web page cannot run desktop OpenGL. The maths is explained term by term, where the lesson needs it.",
      "The first complete programs can also be downloaded: the triangle, the textured cube, the camera and Phong lighting. Each one comes as a CMake project with the same code as its lesson, and as a program already built for Windows. All the lessons are free, in English and Portuguese, with no sign-up.",
    ],
    build: [
      "a window, a first triangle and a textured, rotating cube",
      "a camera that moves with the keyboard and the mouse",
      "Phong and Blinn-Phong lighting, with several lights",
      "shadow maps, normal mapping, HDR and bloom",
      "physically based materials with image-based lighting",
      "3D models loaded with Assimp, particles and terrain",
      "compute shaders, and frames you can measure and speed up",
    ],
    need: [
      "basic C++: functions, arrays and pointers (the C/C++ track covers them)",
      "a C++20 compiler, CMake and Git",
      "Windows or Linux with an OpenGL 4.6 driver; macOS stops at 4.1, so part of the track does not run there",
      "no 3D maths beforehand: vectors and matrices have their own lessons here",
    ],
    links: {
      title: "Projects to download",
      short: "4 C++ projects to download",
      items: [
        { label: "First triangle", href: project("triangle", "en") },
        { label: "Textured cube", href: project("cube", "en") },
        { label: "Camera", href: project("camera", "en") },
        { label: "Phong lighting", href: project("lighting", "en") },
      ],
    },
  },
  pt: {
    title: "Aprenda OpenGL 4.6 moderno em C++, com figuras que você mexe",
    paragraphs: [
      "OpenGL é a API gráfica por onde muita gente começa: um programa em C++ manda vértices, texturas e pequenos programas chamados shaders para a GPU, e a GPU desenha a imagem. Este tutorial ensina o OpenGL moderno, baseado em shaders, com um contexto 4.6 Core desde a primeira janela. Começa com um único triângulo e segue até iluminação, sombras, renderização baseada em física, pós-processamento e compute shaders.",
      "Cada aula tem duas metades. As figuras interativas rodam no navegador, então você pode girar uma matriz, mover uma luz ou seguir um vértice pelo pipeline antes de escrever código. O C++ roda no seu computador, porque uma página web não executa o OpenGL de desktop. A matemática é explicada termo a termo, na aula que precisa dela.",
      "Os primeiros programas completos também podem ser baixados: o triângulo, o cubo com textura, a câmera e a iluminação de Phong. Cada um vem como projeto CMake, com o mesmo código da aula, e como programa já compilado para Windows. Todas as aulas são gratuitas, em português e inglês, sem cadastro.",
    ],
    build: [
      "uma janela, um primeiro triângulo e um cubo com textura que gira",
      "uma câmera que anda com o teclado e o mouse",
      "iluminação de Phong e Blinn-Phong, com várias luzes",
      "shadow maps, normal mapping, HDR e bloom",
      "materiais baseados em física, com iluminação por imagem",
      "modelos 3D carregados com Assimp, partículas e terreno",
      "compute shaders, e quadros que você sabe medir e acelerar",
    ],
    need: [
      "C++ básico: funções, arrays e ponteiros (a trilha de C/C++ cobre isso)",
      "um compilador com C++20, CMake e Git",
      "Windows ou Linux com driver OpenGL 4.6; o macOS para no 4.1, então parte da trilha não roda nele",
      "nenhuma matemática 3D antes: vetores e matrizes têm aulas próprias aqui",
    ],
    links: {
      title: "Projetos para baixar",
      short: "4 projetos em C++ para baixar",
      items: [
        { label: "Primeiro triângulo", href: project("triangle", "pt") },
        { label: "Cubo com textura", href: project("cube", "pt") },
        { label: "Câmera", href: project("camera", "pt") },
        { label: "Iluminação de Phong", href: project("lighting", "pt") },
      ],
    },
  },
};
