# Triângulo em OpenGL

O programa completo da aula "Desenhando o triângulo":
https://www.fromscratchlab.com/pt/OpenGL/triangle

(In English: README.md)

## O que é preciso

- CMake 3.20 ou mais novo, e Git (o CMake o usa para baixar a GLFW e a GLM)
- um compilador C++: Visual Studio com "Desenvolvimento para desktop com C++", MinGW, GCC ou Clang
- um driver de vídeo com OpenGL 4.6. O macOS para na versão 4.1, então lá este programa não abre a janela

No Linux, a GLFW também precisa dos arquivos de desenvolvimento do sistema de janelas:

    # Debian, Ubuntu
    sudo apt install build-essential cmake git xorg-dev libwayland-dev libxkbcommon-dev

## Compilar e rodar

Abra um terminal nesta pasta:

    cmake -S . -B build
    cmake --build build

O primeiro comando baixa a GLFW 3.4 e a GLM 1.0.1, então precisa de internet e demora um pouco mais na primeira vez.

    build\Debug\app.exe     Windows, Visual Studio
    build\app.exe           Windows, MinGW
    ./build/app             Linux

Com o MinGW, diga ao CMake qual ferramenta usar já no primeiro comando: `cmake -S . -B build -G Ninja`, ou `-G "MinGW Makefiles"`.

Abre uma janela com um triângulo vermelho, verde e azul. Esc fecha.

## O que há na pasta

    CMakeLists.txt     o arquivo de build da aula "Janela e contexto"
    src/main.cpp       o programa, igual ao da aula
    src/glad.c         GLAD 1, gerado para OpenGL 4.6 Core (https://glad.dav1d.de)
    include/           os cabeçalhos do GLAD

A GLM ainda não é usada. Ela está no arquivo de build porque as aulas de transformações precisam dela.

## Se algo der errado

- "Could NOT find ..." ou "... headers not found" no Linux: instale os pacotes acima.
- O programa termina sem abrir a janela: o driver não oferece OpenGL 4.6. Atualize-o. Num notebook com duas placas de vídeo, escolha a dedicada para o app.exe.
- A janela abre, mas fica preta: veja "Quando a tela fica preta" na aula.
