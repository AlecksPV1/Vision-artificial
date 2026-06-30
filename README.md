# Visión IA - Detector de Objetos en Tiempo Real

Visión IA es una aplicación web moderna y elegante que utiliza Inteligencia Artificial para detectar múltiples objetos en tiempo real directamente desde tu navegador utilizando la cámara web.

## Características

- **Detección en Tiempo Real**: Impulsado por [TensorFlow.js](https://www.tensorflow.org/js) y el modelo preentrenado [COCO-SSD](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd), capaz de identificar 80 clases diferentes de objetos de manera veloz.
- **UI/UX de Alta Calidad**: Interfaz construida con [Tailwind CSS](https://tailwindcss.com/) enfocada en principios de "Design Engineering" (easings personalizados, microinteracciones, y transiciones de estado fluidas).
- **Animaciones y Partículas**: Fondo interactivo generado y animado a través de [Anime.js](https://animejs.com/), creando una experiencia inmersiva inspirada en interfaces neuronales y de ciencia ficción.
- **Historial de Detecciones**: Un feed en tiempo real que registra objetos detectados con sus niveles de confianza y tiempos exactos mediante un sistema de tarjetas animadas.
- **Privacidad 100% (Client-Side)**: El modelo se ejecuta completamente en tu navegador (Edge computing). Ninguna imagen o video de tu cámara es enviada a servidores externos.

## Tecnologías Utilizadas

- HTML5 / CSS3 / JavaScript Vainilla
- Tailwind CSS (vía CDN para portabilidad)
- TensorFlow.js (`@tensorflow/tfjs`)
- COCO-SSD (`@tensorflow-models/coco-ssd`)
- Anime.js (`anime.min.js`)

## Cómo Ejecutarlo Localmente

Dado que esta aplicación accede a la cámara web, por políticas de seguridad de los navegadores (CORS), es **necesario** correr el proyecto bajo un servidor local y no simplemente abriendo el archivo `index.html` directamente (en la mayoría de los navegadores basados en Chromium/Firefox).

### Opción 1: Python (Recomendado si tienes Python instalado)
1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta:
   ```bash
   python -m http.server 8080
   ```
3. Visita `http://localhost:8080/` en tu navegador.

### Opción 2: Node.js (Si tienes Node/NPM)
1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta:
   ```bash
   npx http-server -p 8080
   ```
3. Visita `http://localhost:8080/` en tu navegador.

### Opción 3: VS Code (Live Server extension)
1. Abre la carpeta del proyecto en Visual Studio Code.
2. Haz clic derecho sobre el archivo `index.html` y selecciona **"Open with Live Server"**.

## Estructura del Proyecto

```
/
├── index.html    # Maquetación de la app y estructura DOM
├── styles.css    # Definición de animaciones CSS, easings y personalización del scroll
├── app.js        # Lógica central: Manejo de webcam, TensorFlow.js y animaciones Anime.js
└── README.md     # Este archivo
```

## Contribuciones
¡Las contribuciones, problemas (issues) y solicitudes de extracción (pull requests) son bienvenidas! Sientete libre de realizar un fork del repositorio para experimentar.

## Licencia
Este proyecto es de código abierto y está disponible bajo la [Licencia MIT](LICENSE).
