#include <glad/glad.h>      // MUST come before glfw3.h
#include <GLFW/glfw3.h>
#include <iostream>
#include "stb_image.h"
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>
#include <glm/gtc/type_ptr.hpp>

// ── Shaders ─────────────────────────────────────────────────────────────────
const char* vertexShaderSource = R"(#version 460 core
layout (location = 0) in vec3 aPos;
layout (location = 1) in vec3 aNormal;                          // NEW: was aTexCoord
out vec3 FragPos;                                               // NEW
out vec3 Normal;                                                // NEW
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;
uniform mat3 uNormalMatrix;                                     // NEW
void main() {
    FragPos     = vec3(uModel * vec4(aPos, 1.0));               // NEW: position in the world
    Normal      = uNormalMatrix * aNormal;                      // NEW: direction in the world
    gl_Position = uProjection * uView * vec4(FragPos, 1.0);
})";

const char* fragmentShaderSource = R"(#version 460 core
in vec3 FragPos;                                                // NEW
in vec3 Normal;                                                 // NEW
out vec4 FragColor;
uniform vec3 uObjectColor;
uniform vec3 uLightColor;
uniform vec3 uLightPos;                                         // NEW
uniform vec3 uViewPos;                                          // NEW
void main() {                                                   // NEW: Phong
    vec3 norm     = normalize(Normal);
    vec3 lightDir = normalize(uLightPos - FragPos);
    vec3 viewDir  = normalize(uViewPos - FragPos);

    vec3 ambient  = 0.1 * uLightColor;
    vec3 diffuse  = max(dot(norm, lightDir), 0.0) * uLightColor;
    float spec    = pow(max(dot(viewDir, reflect(-lightDir, norm)), 0.0), 32.0);
    vec3 specular = 0.5 * spec * uLightColor;

    FragColor = vec4((ambient + diffuse + specular) * uObjectColor, 1.0);
})";

const char* lampFragmentShaderSource = R"(#version 460 core
out vec4 FragColor;
uniform vec3 uLightColor;
void main() {
    FragColor = vec4(uLightColor, 1.0);
})";

// ── Camera state ────────────────────────────────────────────────────────────
glm::vec3 cameraPos   = glm::vec3(0.0f, 0.0f,  3.0f);
glm::vec3 cameraFront = glm::vec3(0.0f, 0.0f, -1.0f);
glm::vec3 cameraUp    = glm::vec3(0.0f, 1.0f,  0.0f);
float yaw   = -90.0f;
float pitch =   0.0f;
float fov   =  45.0f;
float lastX = 0.0f, lastY = 0.0f;
bool  firstMouse = true;

// ── Helpers (unchanged since First Shaders and Textures) ────────────────────
GLuint compileShader(GLenum type, const char* src) {
    GLuint s = glCreateShader(type);
    glShaderSource(s, 1, &src, nullptr);
    glCompileShader(s);
    GLint ok = 0;
    glGetShaderiv(s, GL_COMPILE_STATUS, &ok);
    if (!ok) {
        char log[1024];
        glGetShaderInfoLog(s, sizeof log, nullptr, log);
        std::cerr << (type == GL_VERTEX_SHADER ? "Vertex" : "Fragment")
                  << " shader error: " << log << "\n";
    }
    return s;
}

GLuint makeProgram(const char* vsSrc, const char* fsSrc) {
    GLuint vs = compileShader(GL_VERTEX_SHADER, vsSrc);
    GLuint fs = compileShader(GL_FRAGMENT_SHADER, fsSrc);
    GLuint p = glCreateProgram();
    glAttachShader(p, vs);
    glAttachShader(p, fs);
    glLinkProgram(p);
    GLint ok = 0;
    glGetProgramiv(p, GL_LINK_STATUS, &ok);
    if (!ok) {
        char log[1024];
        glGetProgramInfoLog(p, sizeof log, nullptr, log);
        std::cerr << "Program link error: " << log << "\n";
    }
    glDeleteShader(vs);
    glDeleteShader(fs);
    if (!ok) {
        glDeleteProgram(p);
        return 0;                   // 0 = "no program"
    }
    return p;
}

GLuint loadTexture(const char* path) {
    stbi_set_flip_vertically_on_load(true);           // file rows top-down → OpenGL bottom-up
    int width, height, channels;
    unsigned char* data = stbi_load(path, &width, &height, &channels, 0);
    if (!data) {
        std::cerr << "Could not load " << path << ": " << stbi_failure_reason() << "\n";
        return 0;                                      // 0 = "no texture"
    }
    const GLenum format   = channels == 1 ? GL_RED : channels == 2 ? GL_RG
                          : channels == 3 ? GL_RGB : GL_RGBA;
    const GLenum internal = channels == 1 ? GL_R8  : channels == 2 ? GL_RG8
                          : channels == 3 ? GL_RGB8 : GL_RGBA8;

    GLuint tex;
    glGenTextures(1, &tex);
    glBindTexture(GL_TEXTURE_2D, tex);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_S, GL_REPEAT);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_T, GL_REPEAT);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR_MIPMAP_LINEAR);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_LINEAR);
    glPixelStorei(GL_UNPACK_ALIGNMENT, 1);            // stb_image rows are tightly packed
    glTexImage2D(GL_TEXTURE_2D, 0, internal, width, height, 0, format, GL_UNSIGNED_BYTE, data);
    glGenerateMipmap(GL_TEXTURE_2D);
    stbi_image_free(data);                             // the GPU has its own copy now
    return tex;
}

void framebufferSizeCallback(GLFWwindow*, int width, int height) {
    glViewport(0, 0, width, height);
}

// ── Input ───────────────────────────────────────────────────────────────────
void mouseCallback(GLFWwindow*, double xpos, double ypos) {
    if (firstMouse) {
        lastX = (float)xpos;
        lastY = (float)ypos;
        firstMouse = false;
    }
    float dx = (float)xpos - lastX;
    float dy = lastY - (float)ypos;
    lastX = (float)xpos;
    lastY = (float)ypos;

    const float sensitivity = 0.1f;
    yaw   += dx * sensitivity;
    pitch += dy * sensitivity;
    pitch  = glm::clamp(pitch, -89.0f, 89.0f);

    glm::vec3 d;
    d.x = glm::cos(glm::radians(yaw)) * glm::cos(glm::radians(pitch));
    d.y = glm::sin(glm::radians(pitch));
    d.z = glm::sin(glm::radians(yaw)) * glm::cos(glm::radians(pitch));
    cameraFront = glm::normalize(d);
}

void scrollCallback(GLFWwindow*, double, double yoffset) {
    fov -= (float)yoffset;
    fov  = glm::clamp(fov, 1.0f, 45.0f);
}

void processInput(GLFWwindow* window, float dt) {
    glm::vec3 right = glm::normalize(glm::cross(cameraFront, cameraUp));
    glm::vec3 move(0.0f);
    if (glfwGetKey(window, GLFW_KEY_W) == GLFW_PRESS) move += cameraFront;
    if (glfwGetKey(window, GLFW_KEY_S) == GLFW_PRESS) move -= cameraFront;
    if (glfwGetKey(window, GLFW_KEY_D) == GLFW_PRESS) move += right;
    if (glfwGetKey(window, GLFW_KEY_A) == GLFW_PRESS) move -= right;
    if (glm::length(move) > 0.0f)
        cameraPos += glm::normalize(move) * 2.5f * dt;
}

int main() {
    // ── 1–3. Window, GLAD, viewport, input (unchanged) ──────────────────────
    if (!glfwInit()) return 1;
    glfwWindowHint(GLFW_CONTEXT_VERSION_MAJOR, 4);
    glfwWindowHint(GLFW_CONTEXT_VERSION_MINOR, 6);
    glfwWindowHint(GLFW_OPENGL_PROFILE, GLFW_OPENGL_CORE_PROFILE);
    GLFWwindow* window = glfwCreateWindow(1280, 720, "GLApp", nullptr, nullptr);
    if (!window) { glfwTerminate(); return 1; }
    glfwMakeContextCurrent(window);
    glfwSwapInterval(1);
    if (!gladLoadGLLoader((GLADloadproc)glfwGetProcAddress)) return 1;
    int fbw, fbh;
    glfwGetFramebufferSize(window, &fbw, &fbh);
    glViewport(0, 0, fbw, fbh);
    glfwSetFramebufferSizeCallback(window, framebufferSizeCallback);
    glfwSetCursorPosCallback(window, mouseCallback);
    glfwSetScrollCallback(window, scrollCallback);
    glfwSetInputMode(window, GLFW_CURSOR, GLFW_CURSOR_DISABLED);

    // ── 4. One-time setup ────────────────────────────────────────────────────
    // 4a. Shaders → programs
    GLuint shaderProgram = makeProgram(vertexShaderSource, fragmentShaderSource);
    if (shaderProgram == 0) { glfwTerminate(); return 1; }
    GLuint lampProgram = makeProgram(vertexShaderSource, lampFragmentShaderSource);
    if (lampProgram == 0) { glfwTerminate(); return 1; }

    // 4b. Vertex data → VAO + VBO + EBO            >>> NEW: every vertex has a normal
    float vertices[] = {
    //    x      y      z      nx     ny     nz     u     v
        // front (+z)
        -0.5f,  0.5f,  0.5f,   0.0f,  0.0f,  1.0f,  0.0f, 1.0f,
        -0.5f, -0.5f,  0.5f,   0.0f,  0.0f,  1.0f,  0.0f, 0.0f,
         0.5f, -0.5f,  0.5f,   0.0f,  0.0f,  1.0f,  1.0f, 0.0f,
         0.5f,  0.5f,  0.5f,   0.0f,  0.0f,  1.0f,  1.0f, 1.0f,
        // back (−z)
         0.5f,  0.5f, -0.5f,   0.0f,  0.0f, -1.0f,  0.0f, 1.0f,
         0.5f, -0.5f, -0.5f,   0.0f,  0.0f, -1.0f,  0.0f, 0.0f,
        -0.5f, -0.5f, -0.5f,   0.0f,  0.0f, -1.0f,  1.0f, 0.0f,
        -0.5f,  0.5f, -0.5f,   0.0f,  0.0f, -1.0f,  1.0f, 1.0f,
        // right (+x)
         0.5f,  0.5f,  0.5f,   1.0f,  0.0f,  0.0f,  0.0f, 1.0f,
         0.5f, -0.5f,  0.5f,   1.0f,  0.0f,  0.0f,  0.0f, 0.0f,
         0.5f, -0.5f, -0.5f,   1.0f,  0.0f,  0.0f,  1.0f, 0.0f,
         0.5f,  0.5f, -0.5f,   1.0f,  0.0f,  0.0f,  1.0f, 1.0f,
        // left (−x)
        -0.5f,  0.5f, -0.5f,  -1.0f,  0.0f,  0.0f,  0.0f, 1.0f,
        -0.5f, -0.5f, -0.5f,  -1.0f,  0.0f,  0.0f,  0.0f, 0.0f,
        -0.5f, -0.5f,  0.5f,  -1.0f,  0.0f,  0.0f,  1.0f, 0.0f,
        -0.5f,  0.5f,  0.5f,  -1.0f,  0.0f,  0.0f,  1.0f, 1.0f,
        // top (+y)
        -0.5f,  0.5f, -0.5f,   0.0f,  1.0f,  0.0f,  0.0f, 1.0f,
        -0.5f,  0.5f,  0.5f,   0.0f,  1.0f,  0.0f,  0.0f, 0.0f,
         0.5f,  0.5f,  0.5f,   0.0f,  1.0f,  0.0f,  1.0f, 0.0f,
         0.5f,  0.5f, -0.5f,   0.0f,  1.0f,  0.0f,  1.0f, 1.0f,
        // bottom (−y)
        -0.5f, -0.5f,  0.5f,   0.0f, -1.0f,  0.0f,  0.0f, 1.0f,
        -0.5f, -0.5f, -0.5f,   0.0f, -1.0f,  0.0f,  0.0f, 0.0f,
         0.5f, -0.5f, -0.5f,   0.0f, -1.0f,  0.0f,  1.0f, 0.0f,
         0.5f, -0.5f,  0.5f,   0.0f, -1.0f,  0.0f,  1.0f, 1.0f,
    };
    //                                               <<< end of NEW
    GLuint indices[] = {
         0,  1,  2,   0,  2,  3,    // front
         4,  5,  6,   4,  6,  7,    // back
         8,  9, 10,   8, 10, 11,    // right
        12, 13, 14,  12, 14, 15,    // left
        16, 17, 18,  16, 18, 19,    // top
        20, 21, 22,  20, 22, 23,    // bottom
    };
    GLuint vao, vbo, ebo;
    glGenVertexArrays(1, &vao);
    glGenBuffers(1, &vbo);
    glGenBuffers(1, &ebo);

    glBindVertexArray(vao);
    glBindBuffer(GL_ARRAY_BUFFER, vbo);
    glBufferData(GL_ARRAY_BUFFER, sizeof(vertices), vertices, GL_STATIC_DRAW);
    glVertexAttribPointer(0, 3, GL_FLOAT, GL_FALSE, 8 * sizeof(float), (void*)0);                   // NEW: 8 floats
    glEnableVertexAttribArray(0);
    glVertexAttribPointer(1, 3, GL_FLOAT, GL_FALSE, 8 * sizeof(float), (void*)(3 * sizeof(float))); // NEW: the normal
    glEnableVertexAttribArray(1);
    glVertexAttribPointer(2, 2, GL_FLOAT, GL_FALSE, 8 * sizeof(float), (void*)(6 * sizeof(float))); // NEW: u v, now 2
    glEnableVertexAttribArray(2);                                                                   // NEW
    glBindBuffer(GL_ELEMENT_ARRAY_BUFFER, ebo);
    glBufferData(GL_ELEMENT_ARRAY_BUFFER, sizeof(indices), indices, GL_STATIC_DRAW);
    glBindVertexArray(0);

    // 4c. Texture + sampler (unchanged; unused until Lighting Maps)
    GLuint texture = loadTexture(ASSET_DIR "wall.jpg");
    if (texture == 0) { glfwTerminate(); return 1; }
    glUseProgram(shaderProgram);
    glUniform1i(glGetUniformLocation(shaderProgram, "uTexture"), 0);   // location −1 for now: ignored

    // 4d. Matrices, depth, colours and lights
    GLint modelLoc      = glGetUniformLocation(shaderProgram, "uModel");
    GLint viewLoc       = glGetUniformLocation(shaderProgram, "uView");
    GLint projectionLoc = glGetUniformLocation(shaderProgram, "uProjection");
    GLint normalMatrixLoc = glGetUniformLocation(shaderProgram, "uNormalMatrix");  // NEW
    GLint lightPosLoc     = glGetUniformLocation(shaderProgram, "uLightPos");      // NEW
    GLint viewPosLoc      = glGetUniformLocation(shaderProgram, "uViewPos");       // NEW
    glEnable(GL_DEPTH_TEST);
    const float zNear = 0.1f;
    const float zFar  = 100.0f;
    glm::vec3 objectColor(1.0f, 0.5f, 0.31f);
    glm::vec3 lightColor (1.0f, 1.0f, 1.0f);
    glUniform3fv(glGetUniformLocation(shaderProgram, "uObjectColor"), 1, glm::value_ptr(objectColor));
    glUniform3fv(glGetUniformLocation(shaderProgram, "uLightColor"),  1, glm::value_ptr(lightColor));
    glm::vec3 cubePositions[] = {
        glm::vec3( 0.0f,  0.0f,  0.0f),
        glm::vec3( 2.0f,  1.0f, -5.0f),
        glm::vec3(-1.5f, -1.0f, -2.5f),
        glm::vec3(-3.0f,  1.5f, -6.0f),
        glm::vec3( 1.5f, -0.5f, -1.5f),
    };

    glUseProgram(lampProgram);
    GLint lampModelLoc      = glGetUniformLocation(lampProgram, "uModel");
    GLint lampViewLoc       = glGetUniformLocation(lampProgram, "uView");
    GLint lampProjectionLoc = glGetUniformLocation(lampProgram, "uProjection");
    glUniform3fv(glGetUniformLocation(lampProgram, "uLightColor"), 1, glm::value_ptr(lightColor));
    float lastFrame = (float)glfwGetTime();

    // ── 5. The render loop ───────────────────────────────────────────────────
    while (!glfwWindowShouldClose(window)) {
        if (glfwGetKey(window, GLFW_KEY_ESCAPE) == GLFW_PRESS)
            glfwSetWindowShouldClose(window, true);

        float time = (float)glfwGetTime();
        float dt   = time - lastFrame;
        lastFrame  = time;
        processInput(window, dt);

        glClearColor(0.06f, 0.07f, 0.10f, 1.0f);
        glClear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);

        // The lamp circles the first cube: radius 2, one unit up, a lap every 6.3 s
        glm::vec3 lightPos(2.0f * glm::cos(time), 1.0f, 2.0f * glm::sin(time));   // NEW: was fixed

        glm::mat4 view = glm::lookAt(cameraPos, cameraPos + cameraFront, cameraUp);
        int width, height;
        glfwGetFramebufferSize(window, &width, &height);
        float aspect = height > 0 ? (float)width / (float)height : 1.0f;
        glm::mat4 projection = glm::perspective(glm::radians(fov), aspect, zNear, zFar);

        glActiveTexture(GL_TEXTURE0);
        glBindTexture(GL_TEXTURE_2D, texture);
        glUseProgram(shaderProgram);
        glUniformMatrix4fv(viewLoc,       1, GL_FALSE, glm::value_ptr(view));
        glUniformMatrix4fv(projectionLoc, 1, GL_FALSE, glm::value_ptr(projection));
        glUniform3fv(lightPosLoc, 1, glm::value_ptr(lightPos));                   // NEW
        glUniform3fv(viewPosLoc,  1, glm::value_ptr(cameraPos));                  // NEW
        glBindVertexArray(vao);

        for (int i = 0; i < 5; ++i) {
            glm::mat4 model = glm::translate(glm::mat4(1.0f), cubePositions[i]);
            model = glm::rotate(model, time * glm::radians(50.0f) + (float)i,
                                glm::vec3(0.5f, 1.0f, 0.0f));
            glUniformMatrix4fv(modelLoc, 1, GL_FALSE, glm::value_ptr(model));
            glm::mat3 normalMatrix = glm::transpose(glm::inverse(glm::mat3(model)));           // NEW
            glUniformMatrix3fv(normalMatrixLoc, 1, GL_FALSE, glm::value_ptr(normalMatrix));    // NEW
            glDrawElements(GL_TRIANGLES, 36, GL_UNSIGNED_INT, (void*)0);
        }

        // The lamp: the same cube moved to the light and shrunk
        glUseProgram(lampProgram);
        glUniformMatrix4fv(lampViewLoc,       1, GL_FALSE, glm::value_ptr(view));
        glUniformMatrix4fv(lampProjectionLoc, 1, GL_FALSE, glm::value_ptr(projection));
        glm::mat4 lampModel = glm::translate(glm::mat4(1.0f), lightPos);
        lampModel = glm::scale(lampModel, glm::vec3(0.2f));
        glUniformMatrix4fv(lampModelLoc, 1, GL_FALSE, glm::value_ptr(lampModel));
        glDrawElements(GL_TRIANGLES, 36, GL_UNSIGNED_INT, (void*)0);

        glfwSwapBuffers(window);
        glfwPollEvents();
    }

    // ── 6. Clean up ──────────────────────────────────────────────────────────
    glDeleteTextures(1, &texture);
    glDeleteVertexArrays(1, &vao);
    glDeleteBuffers(1, &vbo);
    glDeleteBuffers(1, &ebo);
    glDeleteProgram(lampProgram);
    glDeleteProgram(shaderProgram);
    glfwTerminate();
    return 0;
}
