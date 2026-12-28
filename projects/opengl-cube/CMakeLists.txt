cmake_minimum_required(VERSION 3.20)
project(GLApp LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)

FetchContent_Declare(glfw
    GIT_REPOSITORY https://github.com/glfw/glfw.git
    GIT_TAG        3.4)
set(GLFW_BUILD_DOCS     OFF CACHE BOOL "" FORCE)
set(GLFW_BUILD_TESTS    OFF CACHE BOOL "" FORCE)
set(GLFW_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(glfw)

FetchContent_Declare(glm
    GIT_REPOSITORY https://github.com/g-truc/glm.git
    GIT_TAG        1.0.1)
FetchContent_MakeAvailable(glm)

# GLAD is generated source — compile it directly
add_library(glad STATIC src/glad.c)
target_include_directories(glad PUBLIC include)

add_executable(app src/main.cpp src/stb_image.cpp)         # stb_image.cpp added
target_link_libraries(app PRIVATE glad glfw glm::glm)
target_compile_definitions(app PRIVATE ASSET_DIR="${CMAKE_SOURCE_DIR}/assets/")
