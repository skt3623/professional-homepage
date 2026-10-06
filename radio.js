/* ==========================================================================
   PROCEDURAL WEB AUDIO SYNTHESIZER & SCOPE VISUALIZER
   ========================================================================== */
let audioCtx = null;
let isRadioPlaying = false;
let synthOsc = null;
let synthGain = null;
let synthFilter = null;
let arpInterval = null;

const scopeCanvas = document.getElementById('scopeCanvas');
const scopeCtx = scopeCanvas ? scopeCanvas.getContext('2d') : null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function toggleRadioPlay() {
    initAudio();
    const playBtn = document.getElementById('radioPlayBtn');
    const statusText = document.getElementById('radioStatusText');

    if (!isRadioPlaying) {
        audioCtx.resume();
        startSynthArpeggio();
        isRadioPlaying = true;
        playBtn.innerText = '⏸ PAUSE SYNTH';
        statusText.innerText = 'STATUS: BROADCASTING LIVE // 84.06 MHz';
        statusText.className = 'text-xs text-crt-green';
        drawScopeWaveform();
    } else {
        stopSynth();
        isRadioPlaying = false;
        playBtn.innerText = '▶ PLAY SYNTH';
        statusText.innerText = 'STATUS: PAUSED';
        statusText.className = 'text-xs text-neon-cyan';
    }
}

function startSynthArpeggio() {
    if (synthGain) stopSynth();

    synthGain = audioCtx.createGain();
    synthGain.gain.value = parseFloat(document.getElementById('radioVol').value) || 0.2;

    synthFilter = audioCtx.createBiquadFilter();
    synthFilter.type = 'lowpass';
    synthFilter.frequency.value = 800;

    synthGain.connect(synthFilter);
    synthFilter.connect(audioCtx.destination);

    // Chiptune Synthwave Frequencies (A Minor Pentatonic Retro Scale)
    const freqs = [110.00, 130.81, 146.83, 164.81, 196.00, 220.00, 261.63];
    let step = 0;

    arpInterval = setInterval(() => {
        if (!isRadioPlaying) return;
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.value = freqs[step % freqs.length];

        noteGain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

        osc.connect(noteGain);
        noteGain.connect(synthGain);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.26);

        step++;
    }, 180);
}

function stopSynth() {
    if (arpInterval) clearInterval(arpInterval);
    if (synthGain) {
        synthGain.disconnect();
        synthGain = null;
    }
}

function updateRadioVolume(val) {
    if (synthGain) {
        synthGain.gain.value = parseFloat(val);
    }
}

function setRadioPreset(preset) {
    if (preset === 'VAPOR_DRONE' && synthFilter) {
        synthFilter.frequency.value = 400;
        showSovietNotification("Soyuz FM: Switched to Vapor Ambient Drone");
    } else if (preset === 'CYBER_ARPEGGIO' && synthFilter) {
        synthFilter.frequency.value = 1400;
        showSovietNotification("Soyuz FM: Switched to High Voltage Cyber Arpeggio");
    }
}

function drawScopeWaveform() {
    if (!isRadioPlaying || !scopeCtx || !scopeCanvas) {
        if (scopeCtx && scopeCanvas) {
            scopeCtx.clearRect(0, 0, scopeCanvas.width, scopeCanvas.height);
        }
        return;
    }

    scopeCanvas.width = scopeCanvas.parentElement.clientWidth;
    scopeCanvas.height = scopeCanvas.parentElement.clientHeight;

    scopeCtx.clearRect(0, 0, scopeCanvas.width, scopeCanvas.height);
    scopeCtx.strokeStyle = '#00ff66';
    scopeCtx.lineWidth = 2;
    scopeCtx.beginPath();

    const width = scopeCanvas.width;
    const height = scopeCanvas.height;
    const middle = height / 2;

    for (let x = 0; x < width; x += 3) {
        const y = middle + Math.sin((x * 0.05) + (Date.now() * 0.01)) * (height * 0.3);
        if (x === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);
    }
    scopeCtx.stroke();

    requestAnimationFrame(drawScopeWaveform);
}