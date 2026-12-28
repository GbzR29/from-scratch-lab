// ── About the Assembly track ──────────────────────────────────────────────────
// The text block of the track page (/Assembly, /pt/Assembly): what the track is,
// what the reader learns to do, what they need and the simulator. Read by
// components/track/TrackAbout.

import type { TrackAbout } from "@/lib/tracks/about";
import { simulatorHref } from "@/lib/tracks/urls";

export const asmAbout: TrackAbout = {
  en: {
    title: "Learn x86-64 assembly by watching the CPU run it",
    paragraphs: [
      "Assembly is the readable form of the instructions a processor executes. This tutorial teaches it for x86-64, the architecture of most PCs, with the NASM assembler, Intel syntax and Linux system calls. It starts with what a register is and ends with SIMD, the CPU pipeline and a comparison with ARM64.",
      "The programs in the figures run in your browser, one instruction at a time. At each step you see the registers, the flags, the stack, the memory that was read or written and the terminal. In several of them you can remove a line and run again, to see how the program breaks: a segmentation fault, an endless loop, a stack overflow.",
      "The figures run the programs chosen for each lesson. To write your own, the first lesson shows how to install NASM on Linux or WSL, and how to use Compiler Explorer if you would rather not install anything. All the lessons are free, in English and Portuguese, with no sign-up.",
    ],
    build: [
      "a program that prints a line and exits, with no C library",
      "loops, conditions and functions made of jumps and the stack",
      "assembly that calls C, and C that calls assembly",
      "a method for reading the code a compiler writes",
      "packed SSE code that works on four numbers at once",
    ],
    need: [
      "some C or C++: variables, loops, functions and pointers (the C/C++ track covers them)",
      "for your own programs: Linux, or WSL on Windows, with NASM and gdb",
      "no assembly beforehand: binary and hexadecimal are explained in the first lesson",
    ],
    links: {
      title: "Try it in the browser",
      short: "x86-64 CPU simulator",
      items: [{ label: "x86-64 CPU, step by step", href: simulatorHref("assembly-cpu", "en") }],
    },
  },
  pt: {
    title: "Aprenda Assembly x86-64 vendo a CPU executar",
    paragraphs: [
      "Assembly é a forma legível das instruções que um processador executa. Este tutorial ensina o assembly x86-64, a arquitetura da maioria dos PCs, com o montador NASM, a sintaxe Intel e as chamadas de sistema do Linux. Começa pelo que é um registrador e termina em SIMD, no pipeline da CPU e numa comparação com o ARM64.",
      "Os programas das figuras rodam no navegador, uma instrução por vez. A cada passo você vê os registradores, as flags, a pilha, a memória lida ou escrita e o terminal. Em vários deles dá para remover uma linha e rodar de novo, para ver como o programa quebra: falha de segmentação, laço sem fim, estouro de pilha.",
      "As figuras rodam os programas escolhidos para cada aula. Para escrever os seus, a primeira aula mostra como instalar o NASM no Linux ou no WSL, e como usar o Compiler Explorer se você preferir não instalar nada. Todas as aulas são gratuitas, em português e inglês, sem cadastro.",
    ],
    build: [
      "um programa que imprime uma linha e termina, sem a biblioteca do C",
      "laços, condições e funções feitos de saltos e da pilha",
      "assembly que chama C, e C que chama assembly",
      "um método para ler o código que o compilador escreve",
      "código SSE que trabalha com quatro números de uma vez",
    ],
    need: [
      "um pouco de C ou C++: variáveis, laços, funções e ponteiros (a trilha de C/C++ cobre isso)",
      "para os seus programas: Linux, ou WSL no Windows, com NASM e gdb",
      "nenhum assembly antes: binário e hexadecimal são explicados na primeira aula",
    ],
    links: {
      title: "Experimente no navegador",
      short: "Simulador de CPU x86-64",
      items: [{ label: "CPU x86-64, passo a passo", href: simulatorHref("assembly-cpu", "pt") }],
    },
  },
};
