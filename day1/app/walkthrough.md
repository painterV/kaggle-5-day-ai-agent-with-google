# Walkthrough - Aura Ambient Focus Player

I have successfully designed and built **Aura Ambient**, a premium, high-fidelity ambient soundscape and focus music player. By utilizing the browser's native **Web Audio API**, the application procedurally synthesizes natural environmental sound layers entirely in real-time, requiring zero bandwidth and operating completely offline. 

The application is currently served locally via a Vite development server at [http://localhost:5173/](http://localhost:5173/).

---

## What Was Accomplished

1. **Procedural Soundscape Engine**: Programmed real-time audio generators for six distinct sound layers:
   - **Rainfall**: Cascading low-pass filters processing generated Pink Noise, coupled with scheduled impulse-decay sweeps to simulate realistic water droplets hitting a surface.
   - **Autumn Wind**: Resonant bandpass filtering of Pink Noise swept slowly between 150Hz and 850Hz by a slow sine-wave LFO to simulate organic gusting.
   - **Ocean Swells**: Deep Low-pass filtered Brown Noise modulated in volume and cutoff frequencies by a slow 12-second sinusoidal swell cycle.
   - **Cozy Hearth (Fireplace)**: Deep brown noise low-frequency rumble paired with scheduled high-passed, fast-attack/decay sawtooth impulse bursts to synthesize popping wood logs.
   - **Binaural Focus Beats**: True stereo detuned sine-wave oscillators (Left: 150Hz, Right: 150Hz + focus frequency) creating a 10Hz Alpha Focus beat, 6Hz Theta Meditation beat, or 40Hz Gamma Cognitive beat.
   - **Forest Birds**: Randomized FM-style chirps and pitch-swept whistles scheduled at random intervals.
2. **Infinite "Aura Pad" Synth Channel**: Designed a generative ambient chord synthesizer using major pentatonic chords (Cmaj9, Dm7, Fmaj7, Am7) played slowly by warm triangle-wave oscillators with 4-second attacks and 5-second releases. It includes a feedback-delay line (600ms) for dreamy, evolving spatial echoes.
3. **Curated Classical Streaming Channels**: Integrated high-quality, stable public-domain recordings hosted on the Wikimedia Commons CDN:
   - *Erik Satie* - Gymnopédie No. 1
   - *Frédéric Chopin* - Nocturne in E♭ Major, Op. 9 No. 2
   - *Claude Debussy* - Clair de Lune
   - *J.S. Bach* - Cello Suite Prelude in G (Solo Piano)
   - Features custom **crossfading** (volume ramps down/up smoothly over 550ms) to ensure premium gapless/clickless transitions.
4. **Interactive Liquid Visualizer**: Rendered a circular oscilloscope on an HTML5 Canvas using Web Audio `AnalyserNode`. It deforms dynamically based on active audio frequencies and features glowing trails, a pulsing center bubble, and floating orbit dust particles.
5. **Integrated Pomodoro Timer**: Countdown timer supporting Focus (25m), Short Break (5m), and Long Break (15m) sessions. It utilizes SVG circular stroke animations and triggers a beautiful synthesized Tibetan singing bowl chime upon completion.
6. **Task Manager**: An in-app glassmorphic to-do list with checked-item animation and browser-native `localStorage` persistence.
7. **Zen Meditation Mode**: A fullscreen overlay that minimizes distractions, offering an immersive, slow-pulsing breathing guide (4s inhale, 2s hold, 4s exhale, 2s hold) aligned with visual instructions, a floating mini player, and ambient trackers.
8. **Premium Glassmorphic Themes**: Styled five bespoke themes with glowing shadows, frosted glass panels, and drifting background gradient blobs:
   - 🌧️ **Kyoto Rain** (Deep Indigo / Default)
   - 🌌 **Deep Space** (Stellar Purple & Binaural presets)
   - 🌲 **Nordic Forest** (Moss Green & Bird calls)
   - 🧪 **Cyber Cafe** (Neon Cyan / Cozy chatter)
   - 🔥 **Cozy Hearth** (Warm Amber / Crackling fire)

---

## Project Structure

All files have been written directly to the project subdirectory:

*   **[index.html](file:///Users/wenbaoli/.gemini/antigravity/scratch/aura-ambient/index.html)**: Semantic markup and layouts.
*   **[style.css](file:///Users/wenbaoli/.gemini/antigravity/scratch/aura-ambient/style.css)**: Glassmorphism layout, animations, gradients, and theme rules.
*   **[app.js](file:///Users/wenbaoli/.gemini/antigravity/scratch/aura-ambient/app.js)**: Procedural Web Audio API synthesis engine, classical streaming, Pomodoro logic, Todo manager, and canvas visualizer.

---

## How to Test and Verify

1. **Launch the Interface**:
   Open your browser and navigate to **[http://localhost:5173/](http://localhost:5173/)**.
2. **Initialize Audio Engine**:
   Due to browser security policies, Web Audio requires a user interaction to start. Simply **toggle on any sound layer** (e.g., Rainfall) or **select a music channel** to initialize the context and hear the audio.
3. **Adjust the Mix**:
   Toggle multiple layers (e.g., Rainfall + Autumn Wind + Cozy Hearth) and slide their volumes to verify that the real-time synthesis mixing is perfectly seamless and high-fidelity.
4. **Test the Generators**:
   - Try the **Infinite Aura Pad** channel under "Focus Channel" to hear the procedural, non-repeating synthesizer chords.
   - Toggle **Binaural Beats** and put on headphones; switch frequencies (Alpha, Theta, Gamma) to feel the brain-wave entrainment.
5. **Test Productivity Features**:
   - Add a task in the **Focus Tasks** panel and check it off. Refresh the page to verify it persists.
   - Set the Pomodoro timer to a short duration (e.g., 5-minute break preset) or let it run to hear the singing bowl chime.
6. **Enter Zen Mode**:
   Click **Zen Mode** in the header to enjoy the fullscreen pulsing breathing bubble. Follow the rhythm to center your focus!
7. **Switch Themes**:
   Use the header theme dropdown to switch between *Cozy Hearth*, *Deep Space*, or *Nordic Forest* to see the background gradients and active glowing borders transition smoothly.

---

## Google Cloud Deployment

The application has been deployed to **Google Cloud** via **Firebase Hosting**:
*   **Live URL**: [https://project-0133a357-8eec-4842-98b.web.app](https://project-0133a357-8eec-4842-98b.web.app)
*   **Project Console**: [https://console.firebase.google.com/project/project-0133a357-8eec-4842-98b/overview](https://console.firebase.google.com/project/project-0133a357-8eec-4842-98b/overview)

This serves all assets over an HTTPS-encrypted, ultra-low latency Google CDN with optimal HTTP cache controls for fast repeat loads.
