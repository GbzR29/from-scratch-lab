# OpenGL camera

The complete program from the lesson "Camera & View Matrix":
https://www.fromscratchlab.com/OpenGL/camera

(Em português: LEIA-ME.md)

## What you need

- CMake 3.20 or newer, and Git (CMake uses it to download GLFW and GLM)
- a C++ compiler: Visual Studio with "Desktop development with C++", MinGW, GCC or Clang
- a graphics driver with OpenGL 4.6. macOS stops at 4.1, so this program does not open a window there

On Linux, GLFW also needs the development files of the window system:

    # Debian, Ubuntu
    sudo apt install build-essential cmake git xorg-dev libwayland-dev libxkbcommon-dev

## Build and run

Open a terminal in this folder:

    cmake -S . -B build
    cmake --build build

The first command downloads GLFW 3.4 and GLM 1.0.1, so it needs the internet and takes a little longer the first time.

    build\Debug\app.exe     Windows, Visual Studio
    build\app.exe           Windows, MinGW
    ./build/app             Linux

With MinGW, tell CMake which build tool to use in the first command: `cmake -S . -B build -G Ninja`, or `-G "MinGW Makefiles"`.

A window opens with five brick cubes turning, and the mouse cursor disappears: the mouse now turns the camera.

    W A S D         walk
    mouse           look around
    scroll wheel    zoom
    Esc             close

## What is in the folder

    CMakeLists.txt     the build file from "Window & Context", with the lines the "Textures" lesson adds
    src/main.cpp       the program from the lesson, with the helper functions and the cube's data written in full
    src/stb_image.cpp  compiles stb_image, the library that reads the image
    src/glad.c         GLAD 1, generated for OpenGL 4.6 Core (https://glad.dav1d.de)
    include/           the GLAD headers and stb_image.h (https://github.com/nothings/stb)
    assets/wall.jpg    the bricks: red_brick_03 from Poly Haven, CC0 (https://polyhaven.com/a/red_brick_03)

To use another image, put it in assets/ and change the name "wall.jpg" in src/main.cpp.

## If something goes wrong

- "Could NOT find ..." or "... headers not found" on Linux: install the packages above.
- The program ends without opening a window: the driver does not offer OpenGL 4.6. Update it. On a laptop with two graphics cards, choose the dedicated one for app.exe.
- The terminal shows "Could not load ...wall.jpg": the program reads the image from assets/ in this folder. If you moved the folder, delete build/ and build again. On Windows, also keep the project in a path without accented letters.
- The camera does something strange: see the table under "Your main.cpp so far" in the lesson.
