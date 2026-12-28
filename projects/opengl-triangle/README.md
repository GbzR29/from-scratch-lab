# OpenGL triangle

The complete program from the lesson "Drawing the Triangle":
https://www.fromscratchlab.com/OpenGL/triangle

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

A window opens with a red, green and blue triangle. Esc closes it.

## What is in the folder

    CMakeLists.txt     the build file from the "Window & Context" lesson
    src/main.cpp       the program, the same as in the lesson
    src/glad.c         GLAD 1, generated for OpenGL 4.6 Core (https://glad.dav1d.de)
    include/           the GLAD headers

GLM is not used yet. It is in the build file because the lessons on transformations need it.

## If something goes wrong

- "Could NOT find ..." or "... headers not found" on Linux: install the packages above.
- The program ends without opening a window: the driver does not offer OpenGL 4.6. Update it. On a laptop with two graphics cards, choose the dedicated one for app.exe.
- A window opens but stays black: see "When the screen stays black" in the lesson.
