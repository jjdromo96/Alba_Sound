/* --- FUNCIONES DE LA PANTALLA DE INICIO --- */
function enterApp() {
    const landing = document.getElementById('landing-page');
    landing.style.opacity = '0';
    landing.style.pointerEvents = 'none'; // Deshabilita clics durante la transición
    // Esperar a que termine la transición para ocultarlo
    setTimeout(() => {
        landing.style.display = 'none';
        landing.style.visibility = 'hidden';
    }, 500);
}

/* --- LÓGICA JAVASCRIPT: FUNCIONALIDAD INALTERADA --- */
/* Todo el código JS se mantiene EXACTAMENTE IGUAL para no romper lógica */

// Variable para manejar el estado de confirmación de borrado
let deleteConfirmTimeout = null; 

// Función auxiliar para activar el input file oculto
function triggerInput(inputId) {
    document.getElementById(inputId).click();
}

// Manejar la carga de archivos
function handleFiles(input, listId) {
    const files = Array.from(input.files);
    const listContainer = document.getElementById(listId);

    if (files.length === 0) return;

    files.forEach(file => {
        createPlayer(file, listContainer);
    });

    sortList(listContainer);
    input.value = '';
}

// Crear el reproductor individual
function createPlayer(file, container) {
    const fileUrl = URL.createObjectURL(file);
    
    const playerDiv = document.createElement('div');
    playerDiv.classList.add('player-card');
    playerDiv.setAttribute('data-name', file.name.toLowerCase());

    playerDiv.innerHTML = `
        <div class="track-name">${file.name}</div>
        <audio src="${fileUrl}"></audio>
        
        <div class="controls-row">
            <button class="btn-control btn-play">Play</button>
            <input type="range" class="timeline" value="0" min="0" step="0.01"> 
            <span class="time-display">0:00 / 0:00</span>
            
            <div class="volume-wrapper">
                <span class="btn-volume">🔊</span>
                <input type="range" class="volume-slider" min="0" max="1" step="0.1" value="1">
            </div>

            <button class="btn-control btn-delete">Eliminar</button>
        </div>
    `;

    const audio = playerDiv.querySelector('audio');
    const playBtn = playerDiv.querySelector('.btn-play');
    const timeline = playerDiv.querySelector('.timeline');
    const timeDisplay = playerDiv.querySelector('.time-display');
    const volumeSlider = playerDiv.querySelector('.volume-slider');
    const deleteBtn = playerDiv.querySelector('.btn-delete');
    
    function updateTimeDisplay() {
        const current = formatTime(audio.currentTime);
        const total = formatTime(audio.duration || 0);
        timeDisplay.textContent = `${current} / ${total}`;
    }

    audio.onloadedmetadata = () => {
        timeline.max = audio.duration; 
        updateTimeDisplay();
    };

    // AGREGAR/REMOVER CLASE 'is-playing' PARA CSS (Punto 4 de la solicitud)
    audio.onplay = () => {
        playerDiv.classList.add('is-playing');
    };
    audio.onpause = () => {
        playerDiv.classList.remove('is-playing');
    };

    // Lógica de exclusividad (intacta)
    playBtn.onclick = () => {
        if (audio.paused) {
            
            const siblingPlayers = container.querySelectorAll('audio');
            
            siblingPlayers.forEach(otherAudio => {
                if (otherAudio !== audio && !otherAudio.paused) {
                    otherAudio.pause();
                    const otherBtn = otherAudio.parentElement.querySelector('.btn-play');
                    if (otherBtn) {
                        otherBtn.textContent = 'Play';
                    }
                    otherAudio.removeAttribute('data-was-playing-when-paused');
                }
            });

            audio.play();
            playBtn.textContent = 'Pausa';
            audio.removeAttribute('data-was-playing-when-paused'); 
        } else {
            audio.pause();
            playBtn.textContent = 'Play';
            audio.removeAttribute('data-was-playing-when-paused'); 
        }
    };

    audio.ontimeupdate = () => {
        timeline.value = audio.currentTime; 
        updateTimeDisplay();
    };

    timeline.oninput = () => {
        audio.currentTime = timeline.value;
    };

    audio.onended = () => {
        playBtn.textContent = 'Play';
        timeline.value = 0;
        updateTimeDisplay();
        audio.removeAttribute('data-was-playing-when-paused'); 
        playerDiv.classList.remove('is-playing'); 
    };

    volumeSlider.oninput = () => {
        audio.volume = volumeSlider.value;
    };

    deleteBtn.onclick = () => {
        URL.revokeObjectURL(audio.src); 
        playerDiv.remove();
    };

    container.appendChild(playerDiv);
}

// Función de formato de tiempo (h:mm:ss) (intacta)
function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return "0:00";

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    const sFormatted = s < 10 ? '0' + s : s;
    const mFormatted = (h > 0 && m < 10) ? '0' + m : m;

    if (h > 0) {
        return `${h}:${mFormatted}:${sFormatted}`;
    } else {
        return `${m}:${sFormatted}`;
    }
}

// Función para ordenar la lista alfabéticamente (intacta)
function sortList(container) {
    const items = Array.from(container.children);
    items.sort((a, b) => {
        const nameA = a.getAttribute('data-name');
        const nameB = b.getAttribute('data-name');
        return nameA.localeCompare(nameB, undefined, { numeric: true, sensitivity: 'base' });
    });
    items.forEach(item => container.appendChild(item));
}

// CONTROLES GLOBALES DEL FOOTER (Lógica intacta)
function toggleGlobalPlay() {
    const allAudios = document.querySelectorAll('audio');
    const btn = document.getElementById('global-play-btn');

    const tracksToResume = Array.from(allAudios).filter(a => 
        a.getAttribute('data-was-playing-when-paused') === 'true'
    );

    if (tracksToResume.length > 0) {
        // REANUDAR
        tracksToResume.forEach(audio => {
            audio.play();
            audio.removeAttribute('data-was-playing-when-paused');
            const btnInd = audio.parentElement.querySelector('.btn-play');
            if(btnInd) btnInd.textContent = 'Pausa';
        });
        btn.textContent = "Pausar Todo"; 
    } else {
        // PAUSA GLOBAL
        let tracksPausedCount = 0;
        allAudios.forEach(audio => {
            if (!audio.paused) {
                audio.pause();
                audio.setAttribute('data-was-playing-when-paused', 'true'); 
                const btnInd = audio.parentElement.querySelector('.btn-play');
                if(btnInd) btnInd.textContent = 'Play';
                tracksPausedCount++;
            }
        });

        if (tracksPausedCount > 0) {
            btn.textContent = "Reproducir Todo"; 
        } 
    }
}

function deleteAllExecution() {
    const allAudios = document.querySelectorAll('audio');
    allAudios.forEach(audio => URL.revokeObjectURL(audio.src));

    document.getElementById('list-pistas').innerHTML = '';
    document.getElementById('list-fondos').innerHTML = '';
}

function requestDelete() {
    const btn = document.getElementById('global-delete-btn');
    const originalText = 'Borrar Todo';
    const confirmText = 'CONFIRMAR BORRADO?';

    if (btn.textContent === confirmText) {
        deleteAllExecution();
        clearTimeout(deleteConfirmTimeout);
        btn.textContent = originalText;
        btn.style.backgroundColor = ''; 
        // Restaurar estilo normal (borde neón rosa)
        btn.style.borderColor = 'var(--neon-pink)';
        
    } else {
        // Estilo de advertencia
        btn.textContent = confirmText;
        btn.style.backgroundColor = 'var(--neon-pink)'; 
        btn.style.color = 'white';
        
        clearTimeout(deleteConfirmTimeout);
        deleteConfirmTimeout = setTimeout(() => {
            btn.textContent = originalText;
            btn.style.backgroundColor = ''; 
            btn.style.color = 'var(--neon-pink)';
        }, 4000); 
    }
}