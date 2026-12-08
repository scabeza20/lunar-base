# Base Lunar Interactiva 3D (Blender + Three.js + Vite)

Aplicación web 3D interactiva desarrollada como proyecto final para el curso de **Sistemas Gráficos** (Universidad Tecnológica de Panamá, Semestre II - 2026). El proyecto integra modelado poligonal optimizado y texturizado PBR en **Blender 5.3.0** con una aplicación web modular en **Three.js** y **Vite**, diseñada para ejecutarse de forma fluida en hardware con gráficos integrados (Intel Core i7-7500U).

---

## Características Principales

- **Escena 3D Optimizada (<100k triángulos):** 104 objetos y 94,196 triángulos (48,218 vértices) con flujo de materiales PBR compatible con glTF (`Base Color`, `Roughness` y `Normal Map` en resoluciones de 512×512 y 1024×1024 px).
- **Iluminación Atmosférica Espacial:** Contraste solar direccional duro con sombras suaves calibradas (`PCFShadowMap`, `bias = -0.0008`, `normalBias = 0.08`), rebote frío terrestre (`HemisphereLight`), iluminación interior cálida en el laboratorio (`PointLight`) y campo de estrellas ligero (`THREE.Points`).
- **Selector de Activos `.glb`:** Carga dinámica con barra de progreso para alternar entre la escena completa (`BaseLunar_Completa.glb`, 4.0 MB) y los vehículos individuales (`Lander.glb`, 511.4 kB; `Rover.glb`, 254.8 kB).
- **Animaciones en Tiempo Real:**
  - Oscilación sinusoidal continua de la antena parabólica (`Antena_Parabolica`).
  - Patrullaje cíclico del rover lunar (`Rover_Root`) sobre el regolito.
  - Apertura y cierre interpolado (`lerp`) de la pared frontal del laboratorio (`Modulo_Lab_Pared_Desmontable`) para inspeccionar su mobiliario interior.
- **Interactividad con Raycasting y Cámara Suave:** Detección de _hover_ y clic izquierdo mediante `THREE.Raycaster` con clasificación jerárquica por zona (Laboratorio, Lander, Rover, Antena y Domos/Paneles), panel inspector en el HUD y transiciones cúbicas _ease-out_ de cámara.

---

## Estructura del Proyecto

```text
proyecto-sg/
├── index.html                  # Estructura HTML, HUD y panel inspector
├── package.json                # Dependencias (three, vite) y scripts npm
├── README.md                   # Documentación técnica del proyecto
├── proyecto.blend              # Archivo fuente maestro en Blender 5.3.0
├── public/
│   └── export_glb/
│       ├── BaseLunar_Completa.glb   # Escena completa optimizada (4.0 MB)
│       ├── Lander.glb               # Módulo de aterrizaje aislado (511.4 kB)
│       └── Rover.glb                # Rover lunar aislado (254.8 kB)
└── src/
    ├── main.js                 # Orquestación, atajos de teclado y bucle principal
    ├── scene.js                # Escena, cámara, renderer, luces, sombras y estrellas
    ├── loader.js               # Carga de modelos GLB y extracción de referencias
    ├── animations.js           # Controlador de animaciones procedurales y corte de lab
    └── interactions.js         # Raycasting bajo demanda y transiciones de cámara
```

---

## Requisitos e Instalación

- **Node.js** (v18 o superior) y **npm**
- Navegador moderno con soporte para **WebGL 2**

1. Clona o descomprime el proyecto e instala las dependencias:

   ```bash
   npm install
   ```

2. Inicia el servidor de desarrollo local con recarga rápida:
   ```bash
   npm run dev
   ```
   Abre en el navegador la dirección indicada en consola (por defecto `http://localhost:5173`).

---

## Compilación para Producción

Para generar el paquete estático optimizado en la carpeta `dist/` y previsualizarlo localmente:

```bash
npm run build
npm run preview
```

---

## Controles e Interacción

| Acción / Tecla                              | Función                                               |
| :------------------------------------------ | :---------------------------------------------------- |
| **Clic izquierdo + arrastrar**              | Rotar cámara orbital (`OrbitControls`)                |
| **Rueda del ratón**                         | Acercar / alejar zoom                                 |
| **Clic derecho + arrastrar**                | Desplazar encuadre (_pan_)                            |
| **Clic izquierdo sobre un módulo/vehículo** | Abrir ficha técnica en el panel inspector             |
| **Botón «Enfocar»**                         | Acercar suavemente la cámara al elemento seleccionado |
| **Botón «Vista General»**                   | Regresar al encuadre panorámico inicial               |
| **Tecla `L` / Botón «Corte Lab»**           | Abrir o cerrar la pared desmontable del laboratorio   |
| **Tecla `Espacio`**                         | Pausar o reanudar las animaciones en tiempo real      |
| **Tecla `Esc`**                             | Cerrar el panel inspector                             |

---

## Decisiones Técnicas de Optimización

1. **Presupuesto de Renderizado WebGL:** Se limitó `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))` y la resolución del mapa de sombras a `1024×1024` con frustum ajustado (`d = 85`) para eliminar artefactos de _shadow acne_ sin penalizar la tasa de cuadros en GPUs integradas.
2. **Raycasting Bajo Demanda:** La evaluación de intersecciones se ejecuta únicamente en eventos `pointermove` (sin arrastre activo) y `pointerup` (filtrando movimientos mayores a `5 px`), evitando cálculos innecesarios dentro de `requestAnimationFrame`.
3. **Aislamiento de Jerarquías glTF:** Durante la carga en `src/loader.js` se identifican nodos específicos (`Antena_Parabolica`, `Rover_Root`, `Modulo_Lab_Pared_Desmontable`) para animar piezas individuales sin alterar sus contenedores padre.

---

## Créditos

- **Autor:** Salvador Cabeza
- **Curso:** Sistemas Gráficos — Prof. Ezequiel Aguilar González
- **Institución:** Universidad Tecnológica de Panamá (2026)
