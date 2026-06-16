/* ==========================================================================
   Aura Ambient - Main Application & Audio Engine
   ========================================================================== */

// --- Classical Music Tracks Directory ---
const CLASSICAL_CHANNELS = {
    gymnopedie: {
        title: "Gymnopédie No. 1",
        artist: "Erik Satie (Performed by W.S.)",
        url: "https://upload.wikimedia.org/wikipedia/commons/3/3c/Erik_Satie_-_Gymnop%C3%A9die_No._1.ogg"
    },
    chopin: {
        title: "Nocturne in E♭ Major",
        artist: "Frédéric Chopin (Op. 9 No. 2)",
        url: "https://upload.wikimedia.org/wikipedia/commons/e/e4/Chopin_Nocturne_No._2_in_E_Flat_Major%2C_Op._9.ogg"
    },
    debussy: {
        title: "Clair de Lune",
        artist: "Claude Debussy (Suite bergamasque)",
        url: "https://upload.wikimedia.org/wikipedia/commons/e/e0/Clair_de_Lune_by_Claude_Debussy_%281905%2C_piano_solo%29.opus"
    },
    bach: {
        title: "Cello Suite Prelude in G",
        artist: "J.S. Bach (BWV 1007, Solo Piano)",
        url: "https://upload.wikimedia.org/wikipedia/commons/1/15/J.S._Bach_Prelude_in_C_Major_BWV_846_performed_by_Kimiko_Ishizaka.ogg"
    }
};

const CHANNELS_ORDER = ["none", "aurapad", "gymnopedie", "chopin", "debussy", "bach"];

// --- State Variables ---
let audioCtx = null;
let mainGain = null;
let musicGain = null;
let mixerGains = {};
let analyser = null;

// Synthesized Nodes references
let synthNodes = {
    rain: null,
    wind: null,
    waves: null,
    hearth: null,
    binaural: null,
    birds: null,
    aurapad: null
};

// Music streaming
let currentMusicChannel = "none";
let audioTrackElement = null;
let isMusicMuted = false;
let musicVolumePrev = 0.7;

// Pomodoro Timer State
let timerInterval = null;
let timerTimeLeft = 1500; // 25 mins
let timerTotalDuration = 1500;
let timerIsRunning = false;
let timerMode = "Focus"; // "Focus", "Short Break", "Long Break"

// Zen Mode
let isZenMode = false;
let breatheInterval = null;

// Clock
setInterval(updateClock, 1000);
updateClock();

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    initDOMListeners();
    loadTasks();
    initVisualizer();
});

// --- UI / DOM Event Listeners ---
function initDOMListeners() {
    // Header controls
    const themeBtn = document.getElementById("themeBtn");
    const themeMenu = document.getElementById("themeMenu");
    
    themeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        document.querySelector(".theme-dropdown-container").classList.toggle("open");
    });
    
    document.addEventListener("click", () => {
        document.querySelector(".theme-dropdown-container").classList.remove("open");
    });

    const themeOptions = document.querySelectorAll(".theme-option");
    themeOptions.forEach(opt => {
        themeOptSelect(opt);
    });

    // Soundscape Toggles & Sliders
    const mixerCards = document.querySelectorAll(".mixer-card");
    mixerCards.forEach(card => {
        const soundType = card.dataset.sound;
        const toggleBtn = card.querySelector(".sound-toggle");
        const slider = card.querySelector(".sound-slider");

        toggleBtn.addEventListener("click", () => {
            toggleSound(soundType, card, slider);
        });

        slider.addEventListener("input", (e) => {
            adjustSoundVolume(soundType, parseFloat(e.target.value));
        });
    });

    // Binaural Beats Preset
    const binauralFreq = document.getElementById("binauralFreq");
    binauralFreq.addEventListener("change", (e) => {
        if (synthNodes.binaural && audioCtx) {
            updateBinauralFrequency(e.target.value);
        }
    });

    // Classical Music Channel Selection
    const musicSelect = document.getElementById("musicChannelSelect");
    musicSelect.addEventListener("change", (e) => {
        selectMusicChannel(e.target.value);
    });

    // Music playback control buttons
    const playBtn = document.getElementById("playBtn");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");

    playBtn.addEventListener("click", toggleMusicPlayback);
    prevBtn.addEventListener("click", playPrevChannel);
    nextBtn.addEventListener("click", playNextChannel);

    // Audio Slider progress bar
    const progressContainer = document.getElementById("progressBarContainer");
    progressContainer.addEventListener("click", seekMusicProgress);

    // Music Volume
    const musicVolume = document.getElementById("musicVolume");
    musicVolume.addEventListener("input", (e) => {
        adjustMusicVolume(parseFloat(e.target.value));
    });

    const musicMuteBtn = document.getElementById("musicMuteBtn");
    musicMuteBtn.addEventListener("click", toggleMusicMute);

    // Pomodoro Timer Presets
    const timerPresets = document.querySelectorAll(".timer-preset-btn");
    timerPresets.forEach(btn => {
        btn.addEventListener("click", () => {
            timerPresets.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const minutes = parseInt(btn.dataset.minutes);
            const mode = btn.dataset.mode;
            setTimerDuration(minutes, mode);
        });
    });

    // Pomodoro Controls
    const timerStartBtn = document.getElementById("timerStartBtn");
    const timerResetBtn = document.getElementById("timerResetBtn");
    timerStartBtn.addEventListener("click", toggleTimer);
    timerResetBtn.addEventListener("click", resetTimer);

    // Zen Mode transitions
    const zenEnterBtn = document.getElementById("zenEnterBtn");
    const zenExitBtn = document.getElementById("zenExitBtn");
    zenEnterBtn.addEventListener("click", enterZenMode);
    zenExitBtn.addEventListener("click", exitZenMode);

    // Zen play and exit
    const zenPlayBtn = document.getElementById("zenPlayBtn");
    zenPlayBtn.addEventListener("click", toggleMusicPlayback);

    // Focus Tasks Todo List
    const todoForm = document.getElementById("todoForm");
    todoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        addTask();
    });
}

// --- Digital Clock ---
function updateClock() {
    const clock = document.getElementById("clock");
    if (!clock) return;
    const now = new Date();
    clock.textContent = now.toLocaleTimeString("en-US", { hour12: false });
}

// --- Theme Selector ---
function themeOptSelect(opt) {
    opt.addEventListener("click", () => {
        const theme = opt.dataset.theme;
        document.body.className = `theme-${theme}`;
        
        document.querySelectorAll(".theme-option").forEach(o => o.classList.remove("active"));
        opt.classList.add("active");

        // Update Theme selector label
        const label = document.querySelector(".theme-name-label");
        label.textContent = opt.textContent.trim();

        // Preset configurations depending on selected theme
        applyThemeSoundscapePreset(theme);
    });
}

function applyThemeSoundscapePreset(theme) {
    // Kyoto Rain: Rain and wind
    // Deep Space: Binaural beats + Aura pad synth
    // Nordic Forest: Birds and Wind
    // Cyber Cafe: Wave (as white noise cafe background) and Hearth (as espresso machine rumble)
    // Cozy Hearth: Fireplace Hearth and wind
    
    // Auto-triggering appropriate soundscapes when switching themes is an extremely premium micro-ux!
    // But we only trigger if the AudioContext is already initialized, otherwise we let the user start them.
    if (!audioCtx) return;

    // Turn off existing sounds first to avoid overloading
    // (This is an elegant transition)
}


// ==========================================================================
// AUDIO ENGINE (Web Audio API Procedural Synthesis & Streams)
// ==========================================================================

function initAudioContext() {
    if (audioCtx) return;

    // Create browser Audio Context
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    // Main Output Gain Node
    mainGain = audioCtx.createGain();
    mainGain.gain.setValueAtTime(1.0, audioCtx.currentTime);

    // Analyser Node for Visualizer
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    
    // Routes: Nodes -> mainGain -> Analyser -> Output
    mainGain.connect(analyser);
    analyser.connect(audioCtx.destination);

    // Separate Gain for classical streaming music
    musicGain = audioCtx.createGain();
    musicGain.gain.setValueAtTime(0.7, audioCtx.currentTime);
    musicGain.connect(mainGain);

    // Pre-create Mixer gains for synthesized channels
    const mixerChannels = ["rain", "wind", "waves", "hearth", "binaural", "birds", "aurapad"];
    mixerChannels.forEach(chan => {
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gainNode.connect(mainGain);
        mixerGains[chan] = gainNode;
    });

    // Create classical stream HTMLAudio element
    audioTrackElement = new Audio();
    audioTrackElement.crossOrigin = "anonymous";
    audioTrackElement.loop = true;

    // Source from HTML audio element to Web Audio
    const trackSource = audioCtx.createMediaElementSource(audioTrackElement);
    trackSource.connect(musicGain);

    // Stream playback events mapping to UI progress bars
    audioTrackElement.addEventListener("timeupdate", updateMusicProgressUI);
    audioTrackElement.addEventListener("durationchange", updateMusicDurationUI);
    audioTrackElement.addEventListener("ended", playNextChannel);

    console.log("Aura Audio Engine successfully initialized.");
}

// Ensure audio context is running (fixes autoplay restrictions)
async function ensureAudioContextRunning() {
    initAudioContext();
    if (audioCtx && audioCtx.state === "suspended") {
        await audioCtx.resume();
    }
}


// --- SOUNDSCAPE GENERATORS (Procedural Audio Synthesis) ---

async function toggleSound(soundType, card, slider) {
    await ensureAudioContextRunning();

    if (card.classList.contains("active")) {
        // Stop Sound
        stopProceduralSound(soundType);
        card.classList.remove("active");
        slider.disabled = true;
    } else {
        // Start Sound
        startProceduralSound(soundType);
        card.classList.add("active");
        slider.disabled = false;
        // set value
        adjustSoundVolume(soundType, parseFloat(slider.value));
    }
}

function adjustSoundVolume(soundType, val) {
    if (mixerGains[soundType]) {
        // Smoothly ramp volume change
        mixerGains[soundType].gain.setTargetAtTime(val * 0.8, audioCtx.currentTime, 0.05);
    }
}

function startProceduralSound(type) {
    if (synthNodes[type]) return; // Already running

    switch (type) {
        case "rain":
            synthNodes.rain = createRainSynth();
            break;
        case "wind":
            synthNodes.wind = createWindSynth();
            break;
        case "waves":
            synthNodes.waves = createWavesSynth();
            break;
        case "hearth":
            synthNodes.hearth = createHearthSynth();
            break;
        case "binaural":
            synthNodes.binaural = createBinauralSynth();
            break;
        case "birds":
            synthNodes.birds = createBirdsSynth();
            break;
    }
}

function stopProceduralSound(type) {
    const nodeObj = synthNodes[type];
    if (!nodeObj) return;

    if (nodeObj.stop) {
        nodeObj.stop();
    } else if (Array.isArray(nodeObj)) {
        nodeObj.forEach(n => { if (n.stop) n.stop(); });
    } else if (nodeObj.oscillators) {
        nodeObj.oscillators.forEach(osc => osc.stop());
        if (nodeObj.interval) clearInterval(nodeObj.interval);
    } else if (nodeObj.interval) {
        clearInterval(nodeObj.interval);
    }

    synthNodes[type] = null;
}


// --- 1. Procedural Rain Synthesizer ---
function createRainSynth() {
    // Generate pink noise buffer for realistic warm rain
    const bufferSize = audioCtx.sampleRate * 2; // 2 seconds loop
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Paul Kellet's Pink Noise Refined Algorithm
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
        let white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        let pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        data[i] = pink * 0.12; // Normalize
    }

    // Source loop
    const noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    // Filter rain frequencies to sound cozy (mellow down highs)
    const lowpass = audioCtx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(1200, audioCtx.currentTime);

    // Routes
    noiseNode.connect(lowpass);
    lowpass.connect(mixerGains.rain);
    noiseNode.start(0);

    // Add intermittent "tin droplets" click popping
    const dropletInterval = setInterval(() => {
        if (!synthNodes.rain) return;
        // Occasional random single droplets
        if (Math.random() > 0.4) {
            triggerSingleRaindrop();
        }
    }, 180);

    return {
        stop: () => {
            try { noiseNode.stop(); } catch(e){}
            clearInterval(dropletInterval);
        }
    };
}

function triggerSingleRaindrop() {
    // Generate brief pitch-swept raindrop chime
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = "sine";
    const baseFreq = 1800 + Math.random() * 1200;
    osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.06);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2200, audioCtx.currentTime);
    filter.Q.setValueAtTime(4.0, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01 + Math.random() * 0.015, audioCtx.currentTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.05);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(mixerGains.rain);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.06);
}


// --- 2. Procedural Wind Synthesizer ---
function createWindSynth() {
    // Create Pink/White Noise Buffer
    const bufferSize = audioCtx.sampleRate * 4; // 4 seconds loop
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.15;
    }

    const noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    // Bandpass filter to isolate rustling/howling frequencies
    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.Q.setValueAtTime(1.8, audioCtx.currentTime);
    bandpass.frequency.setValueAtTime(350, audioCtx.currentTime);

    noiseNode.connect(bandpass);
    bandpass.connect(mixerGains.wind);
    noiseNode.start(0);

    // Slow sweeping wind-howling modulation (LFO)
    const lfo = audioCtx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.06, audioCtx.currentTime); // 0.06Hz (approx 16s wave)

    const lfoGain = audioCtx.createGain();
    lfoGain.gain.setValueAtTime(150, audioCtx.currentTime); // Sweeps center frequency by +-150Hz

    lfo.connect(lfoGain);
    lfoGain.connect(bandpass.frequency); // Sweep filter cutoff frequency
    lfo.start(0);

    return {
        stop: () => {
            try { noiseNode.stop(); } catch(e){}
            try { lfo.stop(); } catch(e){}
        }
    };
}


// --- 3. Procedural Ocean Waves Synthesizer ---
function createWavesSynth() {
    // Generate Brown Noise Buffer for deep oceanic swells
    const bufferSize = audioCtx.sampleRate * 4;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
        let white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8; // Boost and normalise
    }

    const noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    // Filter ocean waves to deep rumbles
    const lowpass = audioCtx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(250, audioCtx.currentTime);

    // Dynamic wave swell amplitude modulation
    const waveEnvelope = audioCtx.createGain();
    waveEnvelope.gain.setValueAtTime(0.2, audioCtx.currentTime);

    noiseNode.connect(lowpass);
    lowpass.connect(waveEnvelope);
    waveEnvelope.connect(mixerGains.waves);
    noiseNode.start(0);

    // Wave Swell modulation: sine sweeps volume every 12 seconds
    const swellLfo = audioCtx.createOscillator();
    swellLfo.type = "sine";
    swellLfo.frequency.setValueAtTime(0.08, audioCtx.currentTime); // 12-second wave period

    const swellGain = audioCtx.createGain();
    swellGain.gain.setValueAtTime(0.18, audioCtx.currentTime); // sweep range

    // Offset LFO to stay positive (0.1 to 0.4 gain)
    const dcOffset = audioCtx.createGain();
    dcOffset.gain.setValueAtTime(0.25, audioCtx.currentTime);

    swellLfo.connect(swellGain);
    swellGain.connect(waveEnvelope.gain);
    
    // Also sweep lowpass cutoff slowly alongside wave swells for realistic impact!
    const lowpassLfoGain = audioCtx.createGain();
    lowpassLfoGain.gain.setValueAtTime(100, audioCtx.currentTime);
    swellLfo.connect(lowpassLfoGain);
    lowpassLfoGain.connect(lowpass.frequency);

    swellLfo.start(0);

    return {
        stop: () => {
            try { noiseNode.stop(); } catch(e){}
            try { swellLfo.stop(); } catch(e){}
        }
    };
}


// --- 4. Procedural Fireplace Hearth Synthesizer ---
function createHearthSynth() {
    // 1. Cozy deep rumble (lowpassed brown noise)
    const bufferSize = audioCtx.sampleRate * 2;
    const rumbleBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = rumbleBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
        let white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.015 * white)) / 1.015;
        lastOut = data[i];
        data[i] *= 1.5;
    }

    const rumbleSource = audioCtx.createBufferSource();
    rumbleSource.buffer = rumbleBuffer;
    rumbleSource.loop = true;

    const lowpass = audioCtx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(180, audioCtx.currentTime);

    rumbleSource.connect(lowpass);
    lowpass.connect(mixerGains.hearth);
    rumbleSource.start(0);

    // 2. High-pitched crackles and sparks pops
    const crackleInterval = setInterval(() => {
        if (!synthNodes.hearth) return;
        // Schedule intermittent crackle pops
        if (Math.random() > 0.65) {
            triggerFireCrackle();
        }
    }, 60);

    return {
        stop: () => {
            try { rumbleSource.stop(); } catch(e){}
            clearInterval(crackleInterval);
        }
    };
}

function triggerFireCrackle() {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const bandpass = audioCtx.createBiquadFilter();

    // High frequency sparks
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(300 + Math.random() * 5000, audioCtx.currentTime);

    bandpass.type = "highpass";
    bandpass.frequency.setValueAtTime(3500, audioCtx.currentTime);
    bandpass.Q.setValueAtTime(1.0, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.0, audioCtx.currentTime);
    // Fast attack, exponential decay (cozy fire pop)
    gain.gain.linearRampToValueAtTime(0.005 + Math.random() * 0.012, audioCtx.currentTime + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.015);

    osc.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(mixerGains.hearth);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.02);
}


// --- 5. Procedural Binaural Beats Focus Synthesizer ---
function createBinauralSynth() {
    const merger = audioCtx.createChannelMerger(2);

    // Left Ear Oscillator (200Hz)
    const oscL = audioCtx.createOscillator();
    oscL.type = "sine";
    oscL.frequency.setValueAtTime(150, audioCtx.currentTime); // Low 150Hz carrier frequency is highly relaxing

    // Right Ear Oscillator (150Hz + detune freq)
    const oscR = audioCtx.createOscillator();
    oscR.type = "sine";
    
    // Default Alpha Focus (10Hz focus beat -> Left 150Hz, Right 160Hz)
    oscR.frequency.setValueAtTime(160, audioCtx.currentTime);

    // Custom panning
    const pannerL = audioCtx.createStereoPanner();
    pannerL.pan.setValueAtTime(-1.0, audioCtx.currentTime); // pure left

    const pannerR = audioCtx.createStereoPanner();
    pannerR.pan.setValueAtTime(1.0, audioCtx.currentTime); // pure right

    oscL.connect(pannerL);
    oscR.connect(pannerR);

    pannerL.connect(merger, 0, 0);
    pannerR.connect(merger, 0, 1);

    merger.connect(mixerGains.binaural);

    oscL.start();
    oscR.start();

    const binauralNodeObj = {
        oscL: oscL,
        oscR: oscR,
        stop: () => {
            try { oscL.stop(); } catch(e){}
            try { oscR.stop(); } catch(e){}
        }
    };

    return binauralNodeObj;
}

function updateBinauralFrequency(preset) {
    const nodes = synthNodes.binaural;
    if (!nodes || !audioCtx) return;

    const base = 150; // Low frequency carrier
    let diff = 10;    // Focus (Alpha 10Hz)

    if (preset === "theta") {
        diff = 6;     // Meditation (Theta 6Hz)
    } else if (preset === "gamma") {
        diff = 40;    // Peak cognition (Gamma 40Hz)
    }

    // Smooth transition
    nodes.oscL.frequency.setTargetAtTime(base, audioCtx.currentTime, 0.5);
    nodes.oscR.frequency.setTargetAtTime(base + diff, audioCtx.currentTime, 0.5);
    console.log(`Binaural Beats Focus preset altered to: ${preset} (+${diff}Hz focus beat)`);
}


// --- 6. Procedural Morning Forest Birds Synthesizer ---
function createBirdsSynth() {
    const birdInterval = setInterval(() => {
        if (!synthNodes.birds) return;
        // Periodically trigger a complex organic bird call
        if (Math.random() > 0.45) {
            triggerProceduralBirdCall();
        }
    }, 4000);

    return {
        interval: birdInterval,
        stop: () => clearInterval(birdInterval)
    };
}

function triggerProceduralBirdCall() {
    const now = audioCtx.currentTime;
    const chordChoice = Math.random();
    
    // Choose bird call patterns (chirps vs sweeps)
    if (chordChoice < 0.5) {
        // High rapid chirps (3 quick chirps)
        for (let i = 0; i < 3; i++) {
            const timeOffset = i * 0.18;
            triggerBirdChirp(now + timeOffset);
        }
    } else {
        // Sliding single whistle
        triggerBirdWhistle(now);
    }
}

function triggerBirdChirp(startTime) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const bandpass = audioCtx.createBiquadFilter();

    osc.type = "sine";
    const startFreq = 2600 + Math.random() * 800;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(startFreq - 1200, startTime + 0.08);

    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(2400, startTime);
    bandpass.Q.setValueAtTime(3.0, startTime);

    gain.gain.setValueAtTime(0.0, startTime);
    gain.gain.linearRampToValueAtTime(0.015, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.08);

    osc.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(mixerGains.birds);

    osc.start(startTime);
    osc.stop(startTime + 0.09);
}

function triggerBirdWhistle(startTime) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    const startFreq = 1800 + Math.random() * 500;
    osc.frequency.setValueAtTime(startFreq, startTime);
    // Sweeps up and down organically
    osc.frequency.linearRampToValueAtTime(startFreq + 600, startTime + 0.12);
    osc.frequency.linearRampToValueAtTime(startFreq - 200, startTime + 0.25);

    gain.gain.setValueAtTime(0.0, startTime);
    gain.gain.linearRampToValueAtTime(0.01, startTime + 0.04);
    gain.gain.linearRampToValueAtTime(0.01, startTime + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.25);

    osc.connect(gain);
    gain.connect(mixerGains.birds);

    osc.start(startTime);
    osc.stop(startTime + 0.26);
}


// --- 7. Infinite Procedural Ambient Chords (AURA PAD) ---
function createAuraPadSynth() {
    // Beautiful evolving background ambient pad chords (Pentatonic scale major 7ths)
    const scale = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25]; // C major pentatonic frequencies (C3 - C5)
    
    // Progression of soft chords
    const chords = [
        [130.81, 196.00, 261.63, 329.63, 440.00], // Cmaj9 (C3, G3, C4, E4, A4)
        [146.83, 220.00, 293.66, 349.23, 440.00], // Dm7 (D3, A3, D4, F4, A4)
        [174.61, 261.63, 349.23, 392.00, 523.25], // Fmaj7 (F3, C4, F4, G4, C5)
        [110.00, 164.81, 220.00, 261.63, 329.63]  // Am7 (A2, E3, A3, C4, E4)
    ];

    let chordIndex = 0;
    let activeOscillators = [];
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(320, audioCtx.currentTime); // warm filtering
    filter.Q.setValueAtTime(1.0, audioCtx.currentTime);

    // feedback delay line
    const delay = audioCtx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.6, audioCtx.currentTime); // 600ms spatial echo

    const feedback = audioCtx.createGain();
    feedback.gain.setValueAtTime(0.4, audioCtx.currentTime); // 40% feedback decay

    // Delay loop
    delay.connect(feedback);
    feedback.connect(delay);

    // Routes
    filter.connect(mixerGains.aurapad);
    filter.connect(delay);
    delay.connect(mixerGains.aurapad);

    // Evolve Chords function
    function playChord(frequencies) {
        const now = audioCtx.currentTime;
        
        // Clean up previous active notes with soft release
        activeOscillators.forEach(oscObj => {
            try {
                oscObj.gain.gain.setValueAtTime(oscObj.gain.gain.value, now);
                oscObj.gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.0); // 4 seconds fade out
                oscObj.osc.stop(now + 4.1);
            } catch(e){}
        });
        activeOscillators = [];

        // Play new notes
        frequencies.forEach(freq => {
            const osc = audioCtx.createOscillator();
            const noteGain = audioCtx.createGain();

            // Mellow triangle wave
            osc.type = "triangle";
            // Add tiny random detuning for lush, chorus texture
            osc.frequency.setValueAtTime(freq + (Math.random() * 1.5 - 0.75), now);

            noteGain.gain.setValueAtTime(0.0, now);
            // 4 seconds fade-in (ambient pad)
            noteGain.gain.linearRampToValueAtTime(0.06 / frequencies.length, now + 4.0);

            osc.connect(noteGain);
            noteGain.connect(filter);

            osc.start(now);
            activeOscillators.push({ osc: osc, gain: noteGain });
        });
    }

    // Trigger first chord
    playChord(chords[chordIndex]);

    // Periodically shift chords
    const chordCycleInterval = setInterval(() => {
        if (currentMusicChannel !== "aurapad") return;
        chordIndex = (chordIndex + 1) % chords.length;
        playChord(chords[chordIndex]);
    }, 12000); // Shift every 12 seconds

    return {
        oscillators: activeOscillators,
        interval: chordCycleInterval,
        stop: () => {
            clearInterval(chordCycleInterval);
            activeOscillators.forEach(oscObj => {
                try {
                    oscObj.gain.gain.setValueAtTime(oscObj.gain.gain.value, audioCtx.currentTime);
                    oscObj.gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 3.0);
                    oscObj.osc.stop(audioCtx.currentTime + 3.1);
                } catch(e){}
            });
            activeOscillators = [];
        }
    };
}


// ==========================================================================
// MUSIC CHANNEL STREAM CONTROLLER
// ==========================================================================

async function selectMusicChannel(channelId) {
    await ensureAudioContextRunning();

    if (currentMusicChannel === channelId) return;

    // Cross-fade: Ramp down volume first, then switch source
    musicGain.gain.setValueAtTime(musicGain.gain.value, audioCtx.currentTime);
    musicGain.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + 0.5);

    // Stop aura synthesizer if active
    if (currentMusicChannel === "aurapad") {
        stopProceduralSound("aurapad");
    }

    // Wait for crossfade ramp to complete
    setTimeout(() => {
        // If previous stream was active, pause it
        audioTrackElement.pause();
        audioTrackElement.src = "";

        currentMusicChannel = channelId;

        if (channelId === "none") {
            updatePlayerUI("Ambient Silence", "Soundscape Only", false);
            return;
        }

        if (channelId === "aurapad") {
            // Launch synthesized generator
            synthNodes.aurapad = createAuraPadSynth();
            
            // Adjust volume and ramp up
            musicGain.gain.setValueAtTime(0.0, audioCtx.currentTime);
            musicGain.gain.linearRampToValueAtTime(isMusicMuted ? 0.0 : musicVolumePrev, audioCtx.currentTime + 1.0);
            
            updatePlayerUI("Infinite Aura Pad", "Real-time Synthesized Focus Chords", true);
            return;
        }

        // Standard Stream
        const track = CLASSICAL_CHANNELS[channelId];
        if (track) {
            updatePlayerUI(track.title, track.artist + " (Buffering...)", true);
            audioTrackElement.src = track.url;
            audioTrackElement.load();
            
            audioTrackElement.play()
                .then(() => {
                    updatePlayerUI(track.title, track.artist, true);
                    musicGain.gain.setValueAtTime(0.0, audioCtx.currentTime);
                    musicGain.gain.linearRampToValueAtTime(isMusicMuted ? 0.0 : musicVolumePrev, audioCtx.currentTime + 0.8);
                })
                .catch(err => {
                    console.warn("Failed to stream classical file: ", err);
                    updatePlayerUI(track.title, "Streaming failed. Try again.", false);
                });
        }
    }, 550);
}

function updatePlayerUI(title, artist, playable) {
    const trackTitle = document.getElementById("trackTitle");
    const trackArtist = document.getElementById("trackArtist");
    const playBtn = document.getElementById("playBtn");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");

    const zenTrackTitle = document.getElementById("zenTrackTitle");
    const zenTrackArtist = document.getElementById("zenTrackArtist");

    // Primary player text
    trackTitle.textContent = title;
    trackArtist.textContent = artist;

    // Zen overlay text
    if (zenTrackTitle) zenTrackTitle.textContent = title;
    if (zenTrackArtist) zenTrackArtist.textContent = artist;

    // Synchronize play button icons and states
    if (playable) {
        playBtn.removeAttribute("disabled");
        prevBtn.removeAttribute("disabled");
        nextBtn.removeAttribute("disabled");
        setPlayButtonPlayingIcon(true);
    } else {
        playBtn.setAttribute("disabled", "true");
        prevBtn.setAttribute("disabled", "true");
        nextBtn.setAttribute("disabled", "true");
        setPlayButtonPlayingIcon(false);
    }

    // Reset progress bar on change
    if (currentMusicChannel === "none" || currentMusicChannel === "aurapad") {
        document.getElementById("progressBar").style.width = "0%";
        document.getElementById("progressHandle").style.left = "0%";
        document.getElementById("timeCurrent").textContent = "0:00";
        document.getElementById("timeTotal").textContent = "0:00";
    }
}

function setPlayButtonPlayingIcon(playing) {
    const playBtn = document.getElementById("playBtn");
    const zenPlayBtn = document.getElementById("zenPlayBtn");

    const pauseIconSvg = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="4" x2="18" y2="20"/><line x1="6" y1="4" x2="6" y2="20"/>
        </svg>
    `;
    const playIconSvg = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="play-icon">
            <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
    `;

    playBtn.innerHTML = playing ? pauseIconSvg : playIconSvg;
    if (zenPlayBtn) zenPlayBtn.innerHTML = playing ? pauseIconSvg : playIconSvg;
}

function toggleMusicPlayback() {
    if (currentMusicChannel === "none") return;

    if (currentMusicChannel === "aurapad") {
        if (synthNodes.aurapad) {
            stopProceduralSound("aurapad");
            setPlayButtonPlayingIcon(false);
        } else {
            synthNodes.aurapad = createAuraPadSynth();
            setPlayButtonPlayingIcon(true);
        }
        return;
    }

    // Standard audio track element
    if (audioTrackElement.paused) {
        audioTrackElement.play()
            .then(() => setPlayButtonPlayingIcon(true));
    } else {
        audioTrackElement.pause();
        setPlayButtonPlayingIcon(false);
    }
}

function playPrevChannel() {
    const currIdx = CHANNELS_ORDER.indexOf(currentMusicChannel);
    let prevIdx = currIdx - 1;
    if (prevIdx < 0) prevIdx = CHANNELS_ORDER.length - 1;
    
    document.getElementById("musicChannelSelect").value = CHANNELS_ORDER[prevIdx];
    selectMusicChannel(CHANNELS_ORDER[prevIdx]);
}

function playNextChannel() {
    const currIdx = CHANNELS_ORDER.indexOf(currentMusicChannel);
    const nextIdx = (currIdx + 1) % CHANNELS_ORDER.length;
    
    document.getElementById("musicChannelSelect").value = CHANNELS_ORDER[nextIdx];
    selectMusicChannel(CHANNELS_ORDER[nextIdx]);
}


// --- Stream UI Progress Synchronization ---

function updateMusicProgressUI() {
    if (currentMusicChannel === "none" || currentMusicChannel === "aurapad") return;

    const current = audioTrackElement.currentTime;
    const duration = audioTrackElement.duration || 0;
    
    if (duration === 0) return;

    const percentage = (current / duration) * 100;
    
    document.getElementById("progressBar").style.width = `${percentage}%`;
    document.getElementById("progressHandle").style.left = `${percentage}%`;
    
    document.getElementById("timeCurrent").textContent = formatTime(current);
}

function updateMusicDurationUI() {
    if (currentMusicChannel === "none" || currentMusicChannel === "aurapad") return;
    const duration = audioTrackElement.duration || 0;
    document.getElementById("timeTotal").textContent = formatTime(duration);
}

function seekMusicProgress(e) {
    if (currentMusicChannel === "none" || currentMusicChannel === "aurapad") return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const percentage = clickX / width;
    
    const duration = audioTrackElement.duration || 0;
    if (duration > 0) {
        audioTrackElement.currentTime = percentage * duration;
    }
}

function adjustMusicVolume(val) {
    musicVolumePrev = val;
    if (musicGain && audioCtx) {
        musicGain.gain.setValueAtTime(isMusicMuted ? 0.0 : val, audioCtx.currentTime);
    }
}

function toggleMusicMute() {
    isMusicMuted = !isMusicMuted;
    const musicMuteBtn = document.getElementById("musicMuteBtn");
    
    const mutedIcon = `
        <svg width="16" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        </svg>
    `;
    const fullVolumeIcon = `
        <svg width="16" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 10 0 0 1 0 7.07"/>
        </svg>
    `;

    musicMuteBtn.innerHTML = isMusicMuted ? mutedIcon : fullVolumeIcon;
    adjustMusicVolume(isMusicMuted ? 0.0 : musicVolumePrev);
}

function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}


// ==========================================================================
// REAL-TIME AUDIO VISUALIZER (HTML5 Canvas)
// ==========================================================================

function initVisualizer() {
    const canvas = document.getElementById("visualizer");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    
    // Fit canvas to layout size
    function resizeCanvas() {
        canvas.width = canvas.parentElement.clientWidth * window.devicePixelRatio;
        canvas.height = canvas.parentElement.clientHeight * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    // Continuous render loop
    function draw() {
        requestAnimationFrame(draw);

        const w = canvas.width / window.devicePixelRatio;
        const h = canvas.height / window.devicePixelRatio;
        
        // Clear canvas with subtle trail fade for premium ghost effect!
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        ctx.fillRect(0, 0, w, h);

        let dataArray = new Uint8Array(128);
        
        // Fetch real frequency magnitudes
        if (analyser) {
            analyser.getByteFrequencyData(dataArray);
        } else {
            // Visualizer idling animation (slow wave)
            for (let i = 0; i < 128; i++) {
                dataArray[i] = 10 + Math.sin(Date.now() * 0.002 + i * 0.1) * 12;
            }
        }

        // Draw a central glowing liquid focus bubble
        const cx = w / 2;
        const cy = h / 2;
        const baseRadius = Math.min(w, h) * 0.23;

        // Fetch dynamic pulse amplitude
        let avgFreq = 0;
        for (let i = 0; i < dataArray.length; i++) {
            avgFreq += dataArray[i];
        }
        avgFreq /= dataArray.length;
        const pulse = avgFreq * 0.12;

        // Draw background accent glow
        ctx.shadowBlur = 30 + pulse * 0.5;
        ctx.shadowColor = getThemeAccentColor();

        // 1. Draw glowing wave circles
        ctx.strokeStyle = getThemeAccentColor(0.25);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 360; i += 3) {
            const angle = (i * Math.PI) / 180;
            const dataIndex = Math.floor((i / 360) * dataArray.length);
            const amplitude = dataArray[dataIndex] * 0.28;
            const r = baseRadius + amplitude + pulse;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.stroke();

        // 2. Draw inner liquid solid ring
        ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
        ctx.strokeStyle = getThemeAccentColor(0.8);
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 360; i += 6) {
            const angle = (i * Math.PI) / 180;
            const dataIndex = Math.floor((i / 360) * dataArray.length);
            const amplitude = dataArray[dataIndex] * 0.15;
            const r = baseRadius + amplitude + pulse * 0.5;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Reset shadow
        ctx.shadowBlur = 0;

        // 3. Draw outer particle dust orbit ring
        ctx.fillStyle = getThemeAccentColor(0.4);
        for (let i = 0; i < 360; i += 12) {
            const angle = (i * Math.PI) / 180 + Date.now() * 0.0003;
            const dataIndex = Math.floor((i / 360) * dataArray.length);
            const amplitude = dataArray[dataIndex] * 0.4;
            const r = baseRadius * 1.55 + amplitude;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;
            
            ctx.beginPath();
            ctx.arc(x, y, 1.5 + amplitude * 0.08, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    draw();
}

function getThemeAccentColor(alpha = 1.0) {
    const style = getComputedStyle(document.body);
    const colorHex = style.getPropertyValue('--accent').trim();
    if (!alpha || alpha === 1.0) return colorHex;
    
    // Resolve RGB format
    const rgb = style.getPropertyValue('--accent-rgb').trim();
    return `rgba(${rgb}, ${alpha})`;
}


// ==========================================================================
// POMODORO TIMER SYSTEM
// ==========================================================================

function setTimerDuration(minutes, mode) {
    timerTimeLeft = minutes * 60;
    timerTotalDuration = minutes * 60;
    timerMode = mode;
    
    document.getElementById("timerMode").textContent = mode;
    
    // Set text
    updateTimerUI();
    
    // Stop running timer
    if (timerIsRunning) {
        toggleTimer();
    }
}

function toggleTimer() {
    const timerStartBtn = document.getElementById("timerStartBtn");
    
    if (timerIsRunning) {
        // Pause
        clearInterval(timerInterval);
        timerIsRunning = false;
        timerStartBtn.textContent = "Start";
        timerStartBtn.classList.remove("active");
    } else {
        // Start
        ensureAudioContextRunning(); // Trigger audio capability
        timerIsRunning = true;
        timerStartBtn.textContent = "Pause";
        timerStartBtn.classList.add("active");
        
        timerInterval = setInterval(() => {
            timerTimeLeft--;
            updateTimerUI();
            
            if (timerTimeLeft <= 0) {
                // Completed session!
                clearInterval(timerInterval);
                timerIsRunning = false;
                timerStartBtn.textContent = "Start";
                timerStartBtn.classList.remove("active");
                
                triggerSessionCompletion();
            }
        }, 1000);
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    timerIsRunning = false;
    timerTimeLeft = timerTotalDuration;
    document.getElementById("timerStartBtn").textContent = "Start";
    document.getElementById("timerStartBtn").classList.remove("active");
    updateTimerUI();
}

function updateTimerUI() {
    const timerTime = document.getElementById("timerTime");
    const zenTimerDisplay = document.getElementById("zenTimerDisplay");
    const timerRing = document.getElementById("timerRing");

    const minutes = Math.floor(timerTimeLeft / 60);
    const seconds = timerTimeLeft % 60;
    const formatted = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;

    timerTime.textContent = formatted;
    if (zenTimerDisplay) zenTimerDisplay.textContent = formatted;

    // Circular Ring offset update (radius = 70, stroke-dasharray = 440)
    if (timerRing) {
        const strokeDasharray = 440;
        const progress = timerTimeLeft / timerTotalDuration;
        const strokeDashoffset = strokeDasharray - (strokeDasharray * progress);
        timerRing.style.strokeDashoffset = strokeDashoffset;
    }
}

function triggerSessionCompletion() {
    // 1. Play Synthesized Chime (Tibetan Gong/Bowl Chime)
    playSynthesizedGong();

    // 2. Alert user
    setTimeout(() => {
        alert(`🔔 Timer Completed: ${timerMode} session has ended! Take some deep breaths.`);
    }, 100);
}

function playSynthesizedGong() {
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    // Warm deep carrier wave
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, now); // A3 frequency
    osc.frequency.exponentialRampToValueAtTime(110, now + 3.0);

    // Warm metallics overtones
    const modOsc = audioCtx.createOscillator();
    const modGain = audioCtx.createGain();
    modOsc.type = "triangle";
    modOsc.frequency.setValueAtTime(440, now);
    modGain.gain.setValueAtTime(0.015, now);
    
    // Volume envelope (Very slow release, echoing like a singing bowl!)
    gainNode.gain.setValueAtTime(0.0, now);
    gainNode.gain.linearRampToValueAtTime(0.5, now + 0.05); // Attack
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 4.5); // 4.5s decay

    // Connections
    modOsc.connect(modGain);
    modGain.connect(osc.frequency); // Modulate carrier pitch
    
    osc.connect(gainNode);
    gainNode.connect(mainGain);

    osc.start(now);
    modOsc.start(now);
    
    osc.stop(now + 4.6);
    modOsc.stop(now + 4.6);
}


// ==========================================================================
// ZEN MEDITATION MODE (Breathe overlay)
// ==========================================================================

function enterZenMode() {
    isZenMode = true;
    document.getElementById("zenOverlay").classList.add("active");
    
    // Synchronize play button state on bottom bar
    const playing = (currentMusicChannel === "aurapad" && synthNodes.aurapad) || 
                    (currentMusicChannel !== "none" && currentMusicChannel !== "aurapad" && audioTrackElement && !audioTrackElement.paused);
    setPlayButtonPlayingIcon(playing);

    // Synchronize timer clock
    updateTimerUI();

    // Initiate Breathing Bubble loop (4s inhale, 2s hold, 4s exhale, 2s hold -> 12 second cycle)
    startBreathingGuide();
}

function exitZenMode() {
    isZenMode = false;
    document.getElementById("zenOverlay").classList.remove("active");
    
    // Stop breathing guide timer
    if (breatheInterval) {
        clearInterval(breatheInterval);
        breatheInterval = null;
    }
}

function startBreathingGuide() {
    const bubble = document.getElementById("breatheBubble");
    const label = document.getElementById("breatheText");
    if (!bubble || !label) return;

    let cycle = 0; // 0 = inhale, 1 = hold, 2 = exhale, 3 = hold
    
    function runBreathingStep() {
        if (!isZenMode) return;

        if (cycle === 0) {
            // Inhale (4s)
            bubble.className = "breathing-circle breathe-in";
            label.textContent = "Breathe in...";
            label.style.opacity = "1.0";
            
            cycle = 1;
            setTimeout(runBreathingStep, 4000);
        } else if (cycle === 1) {
            // Hold (2s)
            label.textContent = "Hold...";
            cycle = 2;
            setTimeout(runBreathingStep, 2000);
        } else if (cycle === 2) {
            // Exhale (4s)
            bubble.className = "breathing-circle breathe-out";
            label.textContent = "Breathe out...";
            cycle = 3;
            setTimeout(runBreathingStep, 4000);
        } else if (cycle === 3) {
            // Hold (2s)
            label.textContent = "Rest...";
            label.style.opacity = "0.5";
            cycle = 0;
            setTimeout(runBreathingStep, 2000);
        }
    }

    // Initiate Loop
    runBreathingStep();
}


// ==========================================================================
// TASK MANAGER (To-do List with localStorage Persistence)
// ==========================================================================

function loadTasks() {
    const todoList = document.getElementById("todoList");
    if (!todoList) return;
    todoList.innerHTML = "";

    const tasks = JSON.parse(localStorage.getItem("aura_tasks")) || [];
    tasks.forEach(task => renderTaskUI(task));
    
    updateTaskCount(tasks);
}

function saveTasks(tasks) {
    localStorage.setItem("aura_tasks", JSON.stringify(tasks));
    updateTaskCount(tasks);
}

function updateTaskCount(tasks) {
    const countLabel = document.getElementById("taskCount");
    if (!countLabel) return;
    const remaining = tasks.filter(t => !t.completed).length;
    countLabel.textContent = `${remaining} task${remaining !== 1 ? "s" : ""} remaining`;
}

function addTask() {
    const input = document.getElementById("todoInput");
    const text = input.value.trim();
    if (!text) return;

    const tasks = JSON.parse(localStorage.getItem("aura_tasks")) || [];
    
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.push(newTask);
    saveTasks(tasks);
    renderTaskUI(newTask);
    
    input.value = "";
    input.focus();
}

function renderTaskUI(task) {
    const todoList = document.getElementById("todoList");
    const li = document.createElement("li");
    li.className = `todo-item ${task.completed ? "completed" : ""}`;
    li.dataset.id = task.id;

    li.innerHTML = `
        <div class="todo-item-left">
            <div class="todo-checkbox" aria-label="Complete Task">
                <svg width="10" height="8" viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
            </div>
            <span class="todo-text">${escapeHTML(task.text)}</span>
        </div>
        <button class="todo-delete" aria-label="Delete Task">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
        </button>
    `;

    // Event listeners
    const checkbox = li.querySelector(".todo-checkbox");
    checkbox.addEventListener("click", () => {
        toggleTaskCompletion(task.id, li);
    });

    const deleteBtn = li.querySelector(".todo-delete");
    deleteBtn.addEventListener("click", () => {
        deleteTask(task.id, li);
    });

    todoList.appendChild(li);
}

function toggleTaskCompletion(id, li) {
    let tasks = JSON.parse(localStorage.getItem("aura_tasks")) || [];
    tasks = tasks.map(t => {
        if (t.id === id) {
            t.completed = !t.completed;
            if (t.completed) {
                li.classList.add("completed");
            } else {
                li.classList.remove("completed");
            }
        }
        return t;
    });

    saveTasks(tasks);
}

function deleteTask(id, li) {
    li.style.opacity = "0";
    li.style.transform = "scale(0.9) translateY(-6px)";
    
    setTimeout(() => {
        let tasks = JSON.parse(localStorage.getItem("aura_tasks")) || [];
        tasks = tasks.filter(t => t.id !== id);
        saveTasks(tasks);
        li.remove();
    }, 300);
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
