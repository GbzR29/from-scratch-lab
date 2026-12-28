"use client";

// OpenGL track — "Basic Lighting (Phong)", last part: the lesson's shaders in the
// code-along main.cpp that "Light & Color" left with flat cubes. What changes:
// normals in the vertex data, three attributes, the new uniforms, a lamp that
// circles; the whole file; what you see and why; the project to download
// (projects/opengl-lighting, same code: a test compares them).

import { CodeBlock, Callout, H2, H3, IC, LessonTable } from "@/components/lesson/LessonComponents";
import { BuildCommands, ProjectDownload } from "@/components/lesson/ProjectDownload";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";

export function PhongProgram({ t }: { t: TrackTranslations }) {
  return (
    <>
      <H2>{tx(t, "oglPhP_title", "Phong in your main.cpp")}</H2>
      <p>
        {tx(t, "oglPhP_intro",
          "Light & Color left five flat coral cubes and a lamp that lights nothing. Three changes give the cubes their shape back: every vertex gets a normal, the two shaders become the ones above, and the loop sends them the new values. The code below adds a u to the uniform names, as main.cpp has done so far: model is uModel, viewPos is uViewPos.")}
      </p>

      <H3>{tx(t, "oglPhP_nTitle", "A normal in every vertex")}</H3>
      <p>
        {tx(t, "oglPhP_n1",
          "The four corners of a face share one normal, because a flat face points one way: (0, 0, 1) for the front, (1, 0, 0) for the right, and so on. A corner of the cube belongs to three faces, so it needs three different normals. The cube already stores it three times, once per face, because of the texture coordinates: the same 24 vertices serve.")}
      </p>
      <p>
        {tx(t, "oglPhP_n2",
          "Each vertex now has 8 floats: 3 of position, 3 of normal and 2 of texture coordinates. A float takes 4 bytes, so the stride, the distance from one vertex to the next, is 8 × 4 = 32 bytes. The normal starts after 3 floats (byte 12) and the texture coordinates after 6 (byte 24):")}
      </p>
      <CodeBlock lang="cpp" filename="src/main.cpp (step 4b, the attributes)" t={t}>{`glVertexAttribPointer(0, 3, GL_FLOAT, GL_FALSE, 8 * sizeof(float), (void*)0);                   // aPos
glVertexAttribPointer(1, 3, GL_FLOAT, GL_FALSE, 8 * sizeof(float), (void*)(3 * sizeof(float))); // aNormal
glVertexAttribPointer(2, 2, GL_FLOAT, GL_FALSE, 8 * sizeof(float), (void*)(6 * sizeof(float))); // u v
glEnableVertexAttribArray(2);   // 0 and 1 are already enabled`}</CodeBlock>
      <p>
        {tx(t, "oglPhP_n3",
          "The normal takes location 1, and the texture coordinates move to location 2. No shader reads them yet: they come back in Lighting Maps, which uses this same layout.")}
      </p>

      <H3>{tx(t, "oglPhP_uTitle", "What the loop sends")}</H3>
      <LessonTable
        headers={[tx(t, "oglPhP_tUniform", "Uniform"), tx(t, "oglPhP_tWhen", "Sent"), tx(t, "oglPhP_tValue", "Value")]}
        rows={[
          [<IC key="1">{"uLightPos"}</IC>, tx(t, "oglPhP_frame", "every frame"), tx(t, "oglPhP_u1", "where the lamp is, in the world. It moves now: (2 cos t, 1, 2 sin t) is a point on a circle of radius 2 around the first cube, one unit up, with t in seconds. One lap takes 2π ≈ 6.3 s. Delete the fixed lightPos of step 4d.")],
          [<IC key="2">{"uViewPos"}</IC>, tx(t, "oglPhP_frame", "every frame"), tx(t, "oglPhP_u2", "cameraPos: the highlight depends on where you look from, so it slides over the faces as you walk.")],
          [<IC key="3">{"uNormalMatrix"}</IC>, tx(t, "oglPhP_cube", "for every cube"), tx(t, "oglPhP_u3", "the inverse transpose of the cube's own model matrix, its 3×3 part. These cubes only rotate and move, so mat3(model) would give the same; the full formula keeps working if you stretch one.")],
        ]}
      />
      <p>
        {tx(t, "oglPhP_uBody",
          "glUniformMatrix3fv is glUniformMatrix4fv for a 3×3 matrix. The lamp keeps its own shader, so nothing lights it. It reuses the new vertex shader without setting uNormalMatrix: the normal comes out as zero, and its fragment shader never reads it.")}
      </p>

      <H2>{tx(t, "oglPhP_fileTitle", "Your main.cpp so far")}</H2>
      <p>
        {tx(t, "oglPhP_fileBody",
          "The whole file, compared with the end of Light & Color. The changes are marked NEW. What did not change is shortened: the helpers, the input functions and the 36 indices.")}
      </p>
      <CodeBlock lang="cpp" filename="src/main.cpp" t={t}>{`#include <glad/glad.h>      // MUST come before glfw3.h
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
GLuint compileShader(GLenum type, const char* src) { /* ... */ }
GLuint makeProgram(const char* vsSrc, const char* fsSrc) { /* ... */ }
GLuint loadTexture(const char* path) { /* ... */ }

void framebufferSizeCallback(GLFWwindow*, int width, int height) {
    glViewport(0, 0, width, height);
}

// ── Input ───────────────────────────────────────────────────────────────────
void mouseCallback(GLFWwindow*, double xpos, double ypos) { /* ... unchanged ... */ }
void scrollCallback(GLFWwindow*, double, double yoffset) { /* ... unchanged ... */ }
void processInput(GLFWwindow* window, float dt) { /* ... unchanged ... */ }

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
    GLuint indices[] = { /* ... as in Drawing a Cube ... */ };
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
}`}</CodeBlock>
      <p>
        {tx(t, "oglPhP_run",
          "Run it: five coral cubes with a bright side and a dark side, and a white lamp circling the first one. On the near half of its lap the lamp passes above the view; walk back with S to see the whole circle. Follow a single face: it brightens as it turns towards the lamp and falls to the ambient tenth when it turns away. The highlight is the brighter spot that crosses a face when the lamp, the face and you line up like in a mirror.")}
      </p>
      <LessonTable
        headers={[tx(t, "oglPhP_tSee", "What you see"), tx(t, "oglPhP_tCause", "Likely cause")]}
        rows={[
          [tx(t, "oglPhP_r1", "the cubes are black, or almost"), tx(t, "oglPhP_r1b", "the normals arrive as zero: uNormalMatrix was never sent, or attribute 1 is not enabled.")],
          [tx(t, "oglPhP_r2", "the colours look like a patchwork, with faces cut by odd triangles"), tx(t, "oglPhP_r2b", "the stride or an offset still has the old value: 8 floats per vertex, the normal at 3, the texture coordinates at 6.")],
          [tx(t, "oglPhP_r3", "the bright side turns together with the cube"), tx(t, "oglPhP_r3b", "the normal is not transformed: Normal = aNormal instead of uNormalMatrix * aNormal.")],
          [tx(t, "oglPhP_r4", "the side facing the lamp is the dark one"), tx(t, "oglPhP_r4b", "the light direction is reversed: it must be uLightPos − FragPos, from the surface to the lamp.")],
          [tx(t, "oglPhP_r5", "the highlight stays put when you walk"), tx(t, "oglPhP_r5b", "uViewPos is sent once, before the loop, or not at all. Send cameraPos every frame.")],
          [tx(t, "oglPhP_r6", "the lamp moves but the light does not"), tx(t, "oglPhP_r6b", "uLightPos was sent while lampProgram was in use. Send it after glUseProgram(shaderProgram).")],
        ]}
      />
      <Callout type="tip" t={t}>
        {tx(t, "oglPhP_try",
          "Try it: change the exponent 32.0 to 8.0 and then to 256.0, and watch the highlight grow and shrink. Multiply diffuse by 0.0 to see the specular term alone. Then stretch the cubes: add model = glm::scale(model, glm::vec3(1.0f, 3.0f, 1.0f)) between the translate and the rotate, so that they turn first and are stretched after, and compare uNormalMatrix with plain mat3(model).")}
      </Callout>

      <H3>{tx(t, "oglPhP_dlTitle", "The whole project, ready to build")}</H3>
      <p>
        {tx(t, "oglPhP_dlBody",
          "Download this program as a complete project, with the file above written out in full, the CMake file, GLAD, stb_image.h and the brick image that Lighting Maps will use. Unzip it, open a terminal in the opengl-lighting folder and run:")}
      </p>
      <ProjectDownload name="opengl-lighting" exe t={t} />
      <BuildCommands t={t} />
      <p>
        {tx(t, "oglPhP_dlNotes",
          "The second button downloads only the program, already built for 64-bit Windows with an OpenGL 4.6 driver. Fly with W A S D and the mouse, zoom with the scroll wheel and press Esc to close it. The file is not digitally signed, so Windows may show a warning the first time. The Drawing the Triangle chapter explains that warning, and the options for MinGW and Linux.")}
      </p>
    </>
  );
}
