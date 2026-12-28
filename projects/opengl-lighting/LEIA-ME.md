# Iluminação em OpenGL (Phong)

O programa completo da aula "Iluminação básica (Phong)":
https://www.fromscratchlab.com/pt/OpenGL/lighting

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

Abre uma janela com cinco cubos coral girando sob uma lâmpada que dá voltas no primeiro, e o cursor do mouse some: agora o mouse vira a câmera.

    W A S D      andar
    mouse        olhar em volta
    rodinha      zoom
    Esc          fechar

## O que há na pasta

    CMakeLists.txt     o arquivo de build de "Janela e contexto", com as linhas que a aula "Texturas" acrescenta
    src/main.cpp       o programa da aula, com as funções auxiliares e os índices escritos por inteiro
    src/stb_image.cpp  compila a stb_image, a biblioteca que lê a imagem
    src/glad.c         GLAD 1, gerado para OpenGL 4.6 Core (https://glad.dav1d.de)
    include/           os cabeçalhos do GLAD e a stb_image.h (https://github.com/nothings/stb)
    assets/wall.jpg    os tijolos: red_brick_03, do Poly Haven, CC0 (https://polyhaven.com/a/red_brick_03)

A imagem é carregada, mas ainda não é desenhada: ela volta na aula "Mapas de iluminação".

## Se algo der errado

- "Could NOT find ..." ou "... headers not found" no Linux: instale os pacotes acima.
- O programa termina sem abrir a janela: o driver não oferece OpenGL 4.6. Atualize-o. Num notebook com duas placas de vídeo, escolha a dedicada para o app.exe.
- O terminal mostra "Could not load ...wall.jpg": o programa lê a imagem da pasta assets/ daqui. Se você mudou a pasta de lugar, apague build/ e compile de novo. No Windows, deixe também o projeto num caminho sem acentos.
- Os cubos estão pretos ou mal iluminados: veja a tabela de "O seu main.cpp até aqui" na aula.
