// Referencias a elementos del DOM
const video = document.getElementById('webcam');
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');
const statusContainer = document.getElementById('status-container');
const startBtn = document.getElementById('start-btn');
const logList = document.getElementById('log-list');
const emptyState = document.getElementById('empty-state');
const videoPlaceholder = document.getElementById('video-placeholder');

let model = null;
let isDetecting = false;
let animationId = null;

// Memoria Volátil para control de duplicados (se pierde al recargar)
const detectedObjects = new Map();

// Configuraciones principales
const COOLDOWN_MS = 8000;
const CONFIDENCE_THRESHOLD = 0.65;

// Paleta de colores para la IA (Canvas)
const BOX_COLOR = '#22d3ee'; // brand Cyan-400
const TEXT_BG_COLOR = 'rgba(8, 145, 178, 0.85)'; // brand-dark with opacity
const TEXT_COLOR = '#f4f4f5'; // zinc-100

// Iniciar nodos de fondo con anime.js
function initBackground() {
  const bg = document.getElementById('ambient-bg');
  if(!bg) return;
  const numNodes = 15;
  for(let i=0; i<numNodes; i++) {
    const node = document.createElement('div');
    node.className = 'bg-node';
    const size = Math.random() * 150 + 50;
    node.style.width = size + 'px';
    node.style.height = size + 'px';
    node.style.left = (Math.random() * 100) + 'vw';
    node.style.top = (Math.random() * 100) + 'vh';
    bg.appendChild(node);
  }

  anime({
    targets: '.bg-node',
    translateX: function() { return anime.random(-50, 50) + 'vw'; },
    translateY: function() { return anime.random(-50, 50) + 'vh'; },
    scale: function() { return anime.random(0.5, 1.5); },
    easing: 'easeInOutSine',
    duration: function() { return anime.random(10000, 20000); },
    direction: 'alternate',
    loop: true
  });
}

/**
 * Inicializa la aplicación cargando el modelo preentrenado COCO-SSD
 */
async function init() {
    initBackground();
    try {
        model = await cocoSsd.load();
        
        // Actualizar interfaz
        statusContainer.classList.remove('bg-zinc-900', 'border-zinc-800', 'text-zinc-300');
        statusContainer.classList.add('bg-zinc-800/80', 'border-brand/40', 'text-brand');
        statusContainer.innerHTML = `
            <svg class="w-5 h-5 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
            <span class="text-sm font-semibold tracking-wide">Red neuronal lista</span>
        `;
        
        setTimeout(() => {
            statusContainer.style.display = 'none'; // ocultar
            startBtn.classList.remove('hidden');
            // Animar la entrada del botón
            anime({
              targets: startBtn,
              opacity: [0, 1],
              scale: [0.9, 1],
              duration: 400,
              easing: 'easeOutCubic'
            });
        }, 1500);

    } catch (error) {
        console.error("Error al cargar el modelo:", error);
        showError("Fallo al cargar la IA. Verifica tu conexión.");
    }
}

/**
 * Solicita acceso a la cámara web e inicia el flujo de video
 */
startBtn.addEventListener('click', async () => {
    try {
        // En lugar de añadir hidden abruptamente, podemos animar
        anime({
          targets: startBtn,
          opacity: 0,
          scale: 0.9,
          duration: 200,
          easing: 'easeInQuad',
          complete: () => startBtn.classList.add('hidden')
        });
        
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' }, 
            audio: false 
        });
        
        video.srcObject = stream;
        
        anime({
          targets: videoPlaceholder,
          opacity: 0,
          duration: 300,
          easing: 'easeOutQuad',
          complete: () => videoPlaceholder.style.display = 'none'
        });
        
        video.onloadedmetadata = () => {
            video.play();
            video.classList.remove('opacity-0');
            video.classList.add('opacity-100');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            isDetecting = true;
            detectFrame();
        };
    } catch (error) {
        console.error("Error al acceder a la cámara:", error);
        showError("Permiso de cámara denegado o error de hardware.");
        startBtn.classList.remove('hidden');
        startBtn.style.opacity = 1;
        startBtn.style.transform = 'scale(1)';
        videoPlaceholder.style.display = 'flex';
        videoPlaceholder.style.opacity = 1;
    }
});

function showError(msg) {
    statusContainer.style.display = 'flex';
    statusContainer.classList.remove('hidden', 'bg-zinc-800/80', 'border-brand/40', 'text-brand');
    statusContainer.classList.add('bg-red-950/80', 'border-red-900', 'text-red-400');
    statusContainer.innerHTML = `
        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
        </svg>
        <span class="font-medium text-sm">${msg}</span>
    `;
}

/**
 * Función principal que analiza los frames en tiempo real
 */
async function detectFrame() {
    if (!isDetecting) return;

    const predictions = await model.detect(video);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const now = Date.now();

    predictions.forEach(prediction => {
        const [x, y, width, height] = prediction.bbox;
        const confidence = prediction.score;
        const label = prediction.class;

        if (confidence > 0.40) {
            ctx.strokeStyle = BOX_COLOR;
            ctx.lineWidth = 3;
            // Dibujar esquinas en lugar de caja completa para un look más "técnico"
            const cornerSize = Math.min(width, height) * 0.2;
            
            ctx.beginPath();
            // Top Left
            ctx.moveTo(x, y + cornerSize); ctx.lineTo(x, y); ctx.lineTo(x + cornerSize, y);
            // Top Right
            ctx.moveTo(x + width - cornerSize, y); ctx.lineTo(x + width, y); ctx.lineTo(x + width, y + cornerSize);
            // Bottom Right
            ctx.moveTo(x + width, y + height - cornerSize); ctx.lineTo(x + width, y + height); ctx.lineTo(x + width - cornerSize, y + height);
            // Bottom Left
            ctx.moveTo(x + cornerSize, y + height); ctx.lineTo(x, y + height); ctx.lineTo(x, y + height - cornerSize);
            ctx.stroke();
            
            // Etiqueta
            const labelText = `${label} ${(confidence * 100).toFixed(0)}%`;
            ctx.font = '500 16px Inter, sans-serif';
            const textWidth = ctx.measureText(labelText).width;
            
            ctx.fillStyle = TEXT_BG_COLOR;
            ctx.fillRect(x, y - 30, textWidth + 12, 28);
            
            ctx.fillStyle = TEXT_COLOR;
            ctx.fillText(labelText, x + 6, y - 10);
        }

        if (confidence >= CONFIDENCE_THRESHOLD) {
            const lastDetected = detectedObjects.get(label);
            if (!lastDetected || (now - lastDetected) > COOLDOWN_MS) {
                detectedObjects.set(label, now);
                addDetectionToLog(label, confidence, new Date(now));
            }
        }
    });

    animationId = requestAnimationFrame(detectFrame);
}

/**
 * Agrega un objeto detectado a la lista (como tarjeta)
 */
function addDetectionToLog(label, confidence, dateObj) {
    if (emptyState) {
        emptyState.style.display = 'none';
    }

    const li = document.createElement('li');
    li.className = 'bg-zinc-800/60 border border-zinc-700/50 rounded-lg p-3 shadow-md flex items-center justify-between opacity-0 scale-95';
    
    const timeString = dateObj.toLocaleTimeString('es-ES', { 
        hour: '2-digit', minute: '2-digit', second: '2-digit' 
    });
    
    const confValue = (confidence * 100).toFixed(1);
    const capitalizedLabel = label.charAt(0).toUpperCase() + label.slice(1);

    li.innerHTML = `
        <div class="flex items-center gap-3 w-1/2">
            <div class="w-8 h-8 rounded bg-brand/10 border border-brand/30 flex items-center justify-center text-brand font-bold text-sm shrink-0">
                ${capitalizedLabel.charAt(0)}
            </div>
            <div class="flex flex-col truncate">
                <span class="font-semibold text-zinc-100 text-sm truncate">${capitalizedLabel}</span>
                <span class="text-xs text-zinc-500 font-mono">${timeString}</span>
            </div>
        </div>
        <div class="flex flex-col items-end w-5/12 gap-1.5">
            <span class="text-xs font-bold text-brand">${confValue}%</span>
            <div class="w-full bg-zinc-900 rounded-full h-1.5 border border-zinc-800 overflow-hidden">
                <div class="bg-brand h-1.5 rounded-full" style="width: ${confValue}%"></div>
            </div>
        </div>
    `;

    logList.insertBefore(li, logList.firstChild);

    // Animación de entrada con Anime.js
    anime({
      targets: li,
      opacity: [0, 1],
      scale: [0.95, 1],
      translateY: [-10, 0],
      duration: 400,
      easing: 'easeOutCubic'
    });
    
    // Limitar historial a 50 items
    if (logList.children.length > 51) {
        logList.removeChild(logList.lastChild);
    }
}

// Iniciar proceso
init();
