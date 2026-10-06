// --- System State & Globals ---
const state = {
    audioCtx: null,
    audioPlaying: false,
    activeTheme: 'default',
    scanlinesEnabled: true,
    flickerEnabled: true,
    useMoscowTime: true,
    activeWindowId: null,
    zIndexCounter: 100
};

// --- Custom Element: <sov-desktop-icon> ---
class SovDesktopIcon extends HTMLElement {
    connectedCallback() {
        const appId = this.getAttribute('app-id');
        const label = this.getAttribute('label');
        const icon = this.getAttribute('icon');

        this.setAttribute('tabindex', '0');
        this.setAttribute('role', 'button');

        const iconSVGs = {
            cpu: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3"/></svg>`,
            folder: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
            terminal: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
            radio: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-12.73 0a6 6 0 0 1 0-8.49m17.68-3.53a11 11 0 0 1 0 15.56m-22.63 0a11 11 0 0 1 0-15.56"/></svg>`,
            mail: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
            gear: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
        };

        this.innerHTML = `
            <div class="icon-svg text-soviet-cyan">${iconSVGs[icon] || iconSVGs.folder}</div>
            <div class="icon-label">${label}</div>
        `;

        this.addEventListener('dblclick', () => windowManager.openApp(appId));
        this.addEventListener('click', () => windowManager.openApp(appId));
        this.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                windowManager.openApp(appId);
            }
        });
    }
}
customElements.define('sov-desktop-icon', SovDesktopIcon);

// --- Custom Element: <sov-window> ---
class SovWindow extends HTMLElement {
    connectedCallback() {
        this.appId = this.getAttribute('app-id');
        this.windowTitle = this.getAttribute('title') || 'SOV-APPLICATION';

        const defaultX = Math.min(window.innerWidth - 360, 40 + (Math.random() * 60));
        const defaultY = Math.min(window.innerHeight - 300, 40 + (Math.random() * 60));

        this.style.left = `${defaultX}px`;
        this.style.top = `${defaultY}px`;
        this.style.width = this.getAttribute('width') || '560px';
        this.style.height = this.getAttribute('height') || '420px';

        this.render();
        this.setupDragging();
        this.setupFocus();

        // Auto-maximize on small mobile devices
        if (window.innerWidth < 768) {
            this.classList.add('maximized');
        }
    }

    render() {
        const contentHTML = this.getAttribute('content-html') || '';
        this.innerHTML = `
            <div class="window-header">
                <div class="window-title">
                    <span class="text-soviet-crimson font-bold">☭</span>
                    <span>${this.windowTitle}</span>
                </div>
                <div class="window-controls">
                    <button class="win-btn win-min" title="Minimize">_</button>
                    <button class="win-btn win-max" title="Maximize">口</button>
                    <button class="win-btn win-close" title="Close">X</button>
                </div>
            </div>
            <div class="window-body">
                ${contentHTML}
            </div>
        `;

        this.querySelector('.win-close').addEventListener('click', () => windowManager.closeApp(this.appId));
        this.querySelector('.win-min').addEventListener('click', () => windowManager.minimizeApp(this.appId));
        this.querySelector('.win-max').addEventListener('click', () => this.classList.toggle('maximized'));
    }

    setupFocus() {
        this.addEventListener('pointerdown', () => {
            state.zIndexCounter++;
            this.style.zIndex = state.zIndexCounter;
            state.activeWindowId = this.appId;
            windowManager.updateTaskTabs();
        });
    }

    setupDragging() {
        const header = this.querySelector('.window-header');
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        const onPointerDown = (e) => {
            if (e.target.classList.contains('win-btn') || this.classList.contains('maximized')) return;
            isDragging = true;
            header.setPointerCapture(e.pointerId);

            startX = e.clientX;
            startY = e.clientY;
            initialLeft = this.offsetLeft;
            initialTop = this.offsetTop;

            state.zIndexCounter++;
            this.style.zIndex = state.zIndexCounter;
        };

        const onPointerMove = (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            let newLeft = initialLeft + dx;
            let newTop = initialTop + dy;

            newLeft = Math.max(0, Math.min(window.innerWidth - this.offsetWidth, newLeft));
            newTop = Math.max(0, Math.min(window.innerHeight - 80, newTop));

            this.style.left = `${newLeft}px`;
            this.style.top = `${newTop}px`;
        };

        const onPointerUp = (e) => {
            if (isDragging) {
                isDragging = false;
                header.releasePointerCapture(e.pointerId);
            }
        };

        header.addEventListener('pointerdown', onPointerDown);
        header.addEventListener('pointermove', onPointerMove);
        header.addEventListener('pointerup', onPointerUp);
    }
}
customElements.define('sov-window', SovWindow);

// --- Window Manager Controller ---
const windowManager = {
    openApps: new Set(),

    appTemplates: {
        about: {
            title: 'about.exe - Comrade Profile',
            width: '640px',
            height: '480px',
            getContent: () => `
                <div class="flex flex-col md:flex-row gap-4 h-full">
                    <div class="w-full md:w-1/3 flex flex-col items-center bg-black/40 p-3 sov-border">
                        <div class="w-24 h-24 bg-soviet-panel border-2 border-soviet-crimson rounded-full flex items-center justify-center relative overflow-hidden mb-2">
                            <svg class="w-16 h-16 text-soviet-cyan" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                <circle cx="12" cy="7" r="4"/>
                            </svg>
                        </div>
                        <div class="text-sm font-bold text-soviet-amber tracking-wider text-center">ALEXEI ROSTOV</div>
                        <div class="text-xs text-soviet-cyan text-center mb-2">Computer Engineer</div>
                        <div class="w-full text-[11px] font-mono space-y-1 border-t border-soviet-border pt-2">
                            <div><span class="text-gray-400">STATUS:</span> <span class="text-soviet-green">ACTIVE</span></div>
                            <div><span class="text-gray-400">SPEC:</span> Embedded Hardware</div>
                            <div><span class="text-gray-400">CLASS:</span> BS Computer Eng</div>
                            <div><span class="text-gray-400">LOC:</span> Moscow / Remote</div>
                        </div>
                    </div>
                    <div class="w-full md:w-2/3 flex flex-col justify-between">
                        <div>
                            <h3 class="text-lg font-orbitron text-soviet-cyan glow-text mb-2 border-b border-soviet-border pb-1">BIOGRAPHY & SPECS</h3>
                            <p class="text-xs text-gray-300 leading-relaxed mb-3">
                                Computer Engineering student passionate about low-level hardware design, embedded systems, logic synthesis, and retro computing. Specialized in building custom CPU architectures on FPGAs, RTOS drivers, and modern Web Components.
                            </p>

                            <h4 class="text-xs font-orbitron text-soviet-amber mb-2">HARDWARE & SOFTWARE SKILLS MATRIX:</h4>
                            <div class="flex flex-wrap gap-1.5 mb-3">
                                <span class="px-2 py-0.5 text-[11px] bg-soviet-crimson/20 border border-soviet-crimson text-white">C / C++</span>
                                <span class="px-2 py-0.5 text-[11px] bg-soviet-cyan/20 border border-soviet-cyan text-white">Verilog HDL</span>
                                <span class="px-2 py-0.5 text-[11px] bg-soviet-amber/20 border border-soviet-amber text-white">FPGA (Xilinx/Altera)</span>
                                <span class="px-2 py-0.5 text-[11px] bg-soviet-green/20 border border-soviet-green text-white">Assembly (x86/RISC-V)</span>
                                <span class="px-2 py-0.5 text-[11px] bg-soviet-purple/20 border border-soviet-purple text-white">KiCAD / PCB Design</span>
                                <span class="px-2 py-0.5 text-[11px] bg-soviet-cyan/20 border border-soviet-cyan text-white">RTOS & Microcontrollers</span>
                                <span class="px-2 py-0.5 text-[11px] bg-soviet-amber/20 border border-soviet-amber text-white">Web Components / JS</span>
                            </div>
                        </div>

                        <!-- Interactive Circuit Diagram Widget -->
                        <div class="bg-black/60 p-2 sov-border">
                            <div class="text-[10px] text-soviet-amber font-mono mb-1 flex justify-between">
                                <span>SYSTEM BUS ARCHITECTURE (INTERACTIVE SCHEMATIC)</span>
                                <span id="circuit-status" class="text-soviet-green">CLK: 50MHz ACTIVE</span>
                            </div>
                            <svg class="w-full h-20 bg-gray-950 border border-soviet-border" viewBox="0 0 300 80">
                                <path d="M 10,40 L 80,40 L 100,20 L 200,20 L 220,40 L 290,40" stroke="#00f0ff" stroke-width="2" fill="none"/>
                                <path d="M 80,40 L 100,60 L 200,60 L 220,40" stroke="#ff0055" stroke-width="1.5" fill="none" stroke-dasharray="4"/>
                                
                                <rect x="20" y="25" width="40" height="30" fill="#120f24" stroke="#00f0ff" stroke-width="1.5"/>
                                <text x="40" y="43" fill="#00f0ff" font-size="8" text-anchor="middle" font-family="monospace">ALU</text>

                                <rect x="130" y="10" width="40" height="20" fill="#120f24" stroke="#ffb000" stroke-width="1.5"/>
                                <text x="150" y="23" fill="#ffb000" font-size="7" text-anchor="middle" font-family="monospace">REG_FILE</text>

                                <rect x="130" y="50" width="40" height="20" fill="#120f24" stroke="#00ff66" stroke-width="1.5"/>
                                <text x="150" y="63" fill="#00ff66" font-size="7" text-anchor="middle" font-family="monospace">RAM_CTRL</text>

                                <circle class="circuit-node" cx="250" cy="40" r="10" fill="#ff0055" onclick="document.getElementById('circuit-status').innerText = 'INTERRUPT: INT_0 TRIGGERED!'" />
                                <text x="250" y="43" fill="#fff" font-size="7" text-anchor="middle" pointer-events="none">INT</text>
                            </svg>
                        </div>
                    </div>
                </div>
            `
        },

        projects: {
            title: 'projects.exe - Engineering Matrix',
            width: '680px',
            height: '520px',
            getContent: () => `
                <div class="h-full flex flex-col">
                    <div class="flex items-center gap-2 mb-3 pb-2 border-b border-soviet-border overflow-x-auto">
                        <span class="text-xs text-soviet-amber font-bold">FILTER:</span>
                        <button class="sov-btn px-2 py-0.5 text-xs active" onclick="windowManager.filterProjects('all')">ALL</button>
                        <button class="sov-btn px-2 py-0.5 text-xs" onclick="windowManager.filterProjects('hardware')">HARDWARE</button>
                        <button class="sov-btn px-2 py-0.5 text-xs" onclick="windowManager.filterProjects('firmware')">FIRMWARE</button>
                        <button class="sov-btn px-2 py-0.5 text-xs" onclick="windowManager.filterProjects('audio')">AUDIO/GRAPHICS</button>
                    </div>

                    <div id="projects-grid" class="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto pr-1">
                        <div class="proj-card bg-black/40 p-3 sov-border flex flex-col justify-between" data-category="hardware">
                            <div>
                                <div class="flex items-center justify-between mb-1">
                                    <h4 class="font-orbitron text-sm text-soviet-cyan font-bold">8-bit Soviet Processor Core</h4>
                                    <span class="text-[9px] px-1 bg-soviet-crimson text-white">FPGA</span>
                                </div>
                                <p class="text-xs text-gray-300 mb-2">Pipelined 8-bit RISC soft-processor core designed in Verilog HDL. Features custom assembly instruction set and UART interface.</p>
                            </div>
                            <div class="flex items-center justify-between text-[11px] border-t border-soviet-border/50 pt-2">
                                <span class="text-soviet-amber">Verilog / Vivado</span>
                                <button class="sov-btn px-2 py-0.5" onclick="alert('8-Bit CPU Core:\\n- 16 Registers\\n- 64KB Addressable Memory\\n- 50 MHz Synthesis on Artix-7')">SPECS</button>
                            </div>
                        </div>

                        <div class="proj-card bg-black/40 p-3 sov-border flex flex-col justify-between" data-category="hardware">
                            <div>
                                <div class="flex items-center justify-between mb-1">
                                    <h4 class="font-orbitron text-sm text-soviet-cyan font-bold">CRT Vector Generator</h4>
                                    <span class="text-[9px] px-1 bg-soviet-amber text-black font-bold">HARDWARE</span>
                                </div>
                                <p class="text-xs text-gray-300 mb-2">Discrete high-voltage deflection amplifier and DAC driver board for rendering XY vector graphics on oscilloscope tubes.</p>
                            </div>
                            <div class="flex items-center justify-between text-[11px] border-t border-soviet-border/50 pt-2">
                                <span class="text-soviet-amber">KiCAD / Analog Circuit Design</span>
                                <button class="sov-btn px-2 py-0.5" onclick="alert('CRT Vector Generator Driver:\\n- Dual 12-Bit DAC Output\\n- 100V Deflection Amplifier\\n- Integrated Z-Axis Blanking')">SPECS</button>
                            </div>
                        </div>

                        <div class="proj-card bg-black/40 p-3 sov-border flex flex-col justify-between" data-category="firmware">
                            <div>
                                <div class="flex items-center justify-between mb-1">
                                    <h4 class="font-orbitron text-sm text-soviet-cyan font-bold">LoRa Telemetry Satellite Mesh</h4>
                                    <span class="text-[9px] px-1 bg-soviet-green text-black font-bold">RTOS</span>
                                </div>
                                <p class="text-xs text-gray-300 mb-2">Encrypted mesh networking system for remote environmental sensors powered by ESP32 FreeRTOS microcontrollers.</p>
                            </div>
                            <div class="flex items-center justify-between text-[11px] border-t border-soviet-border/50 pt-2">
                                <span class="text-soviet-amber">C++ / FreeRTOS / SX1276</span>
                                <button class="sov-btn px-2 py-0.5" onclick="alert('LoRa Mesh Node:\\n- AES-128 Hardware Encryption\\n- Solar Charge Controller Logic\\n- Multi-hop Routing Protocol')">SPECS</button>
                            </div>
                        </div>

                        <div class="proj-card bg-black/40 p-3 sov-border flex flex-col justify-between" data-category="audio">
                            <div>
                                <div class="flex items-center justify-between mb-1">
                                    <h4 class="font-orbitron text-sm text-soviet-cyan font-bold">WebAudio Sovietwave Synth Engine</h4>
                                    <span class="text-[9px] px-1 bg-soviet-purple text-white">WEB API</span>
                                </div>
                                <p class="text-xs text-gray-300 mb-2">Procedural audio synthesizer engine generating dark retro Soviet synthwave drones, sweep filters, and live CRT oscilloscope visualizers.</p>
                            </div>
                            <div class="flex items-center justify-between text-[11px] border-t border-soviet-border/50 pt-2">
                                <span class="text-soviet-amber">JavaScript / Canvas API</span>
                                <button class="sov-btn px-2 py-0.5" onclick="windowManager.openApp('audio')">LAUNCH</button>
                            </div>
                        </div>
                    </div>
                </div>
            `
        },

        terminal: {
            title: 'terminal.exe - Soviet CLI Prompt',
            width: '600px',
            height: '400px',
            getContent: () => `
                <div class="h-full bg-black/90 p-3 font-mono text-xs flex flex-col justify-between border border-soviet-cyan overflow-hidden" onclick="document.getElementById('term-input').focus()">
                    <div id="term-output" class="overflow-y-auto mb-2 space-y-1 text-soviet-cyan pr-1">
                        <div class="text-soviet-amber font-bold">SOV-OS Terminal Subsystem [Version 8.4.1986]</div>
                        <div>Type <span class="text-soviet-crimson font-bold">'help'</span> for list of available Soviet command protocols.</div>
                        <div>--------------------------------------------------</div>
                    </div>
                    <div class="flex items-center gap-2 border-t border-soviet-border pt-2">
                        <span class="text-soviet-crimson font-bold">comrade@sov-os:~$</span>
                        <input type="text" id="term-input" class="bg-transparent border-none outline-none text-soviet-cyan flex-1 font-mono text-xs" autofocus autocomplete="off" spellcheck="false" />
                    </div>
                </div>
            `
        },

        audio: {
            title: 'synth_wave.exe - Procedural Audio Visualizer',
            width: '580px',
            height: '420px',
            getContent: () => `
                <div class="h-full flex flex-col justify-between bg-black/60 p-3 sov-border">
                    <div class="flex items-center justify-between border-b border-soviet-border pb-2">
                        <span class="font-orbitron text-sm text-soviet-cyan font-bold">Sputnik Audio Synthesizer</span>
                        <span id="synth-status-badge" class="text-xs text-soviet-amber">STATUS: STOPPED</span>
                    </div>

                    <div class="relative my-2 bg-black border border-soviet-cyan h-44 overflow-hidden">
                        <canvas id="synth-canvas" class="w-full h-full block"></canvas>
                        <div class="absolute top-2 left-2 text-[10px] text-soviet-cyan/70 font-mono pointer-events-none">
                            FREQ OSCILLOSCOPE / 44.1kHz
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3 bg-soviet-panel p-2 sov-border">
                        <div class="flex flex-col gap-2">
                            <button id="synth-play-btn" class="sov-btn py-2 text-xs font-bold font-orbitron" onclick="synthEngine.togglePlay()">
                                ▶ PLAY SOVIETWAVE AMBIENCE
                            </button>
                            <div class="flex items-center justify-between text-xs text-gray-300">
                                <span>WAVEFORM:</span>
                                <select id="synth-wave-select" class="bg-black border border-soviet-cyan text-soviet-cyan text-xs p-0.5 outline-none" onchange="synthEngine.setWaveform(this.value)">
                                    <option value="sawtooth">Sawtooth</option>
                                    <option value="square">Square</option>
                                    <option value="triangle">Triangle</option>
                                </select>
                            </div>
                        </div>

                        <div class="flex flex-col justify-center gap-1 text-xs">
                            <div class="flex items-center justify-between">
                                <span class="text-gray-300">FILTER CUTOFF:</span>
                                <input type="range" min="100" max="4000" value="800" class="w-24 accent-soviet-cyan" oninput="synthEngine.setCutoff(this.value)"/>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-gray-300">TEMPO LFO:</span>
                                <input type="range" min="1" max="10" value="3" class="w-24 accent-soviet-crimson" oninput="synthEngine.setLFO(this.value)"/>
                            </div>
                        </div>
                    </div>
                </div>
            `
        },

        contact: {
            title: 'comms.exe - Soviet State Dispatch Teletype',
            width: '540px',
            height: '420px',
            getContent: () => `
                <div class="h-full flex flex-col justify-between bg-black/40 p-3 sov-border">
                    <div>
                        <h3 class="font-orbitron text-sm text-soviet-amber font-bold mb-1 border-b border-soviet-border pb-1">STATE TELETYPE DISPATCH UNIT</h3>
                        <p class="text-xs text-gray-300 mb-3">Send an encrypted dispatch to Comrade Rostov's workstation.</p>

                        <form id="contact-form" class="space-y-2 text-xs" onsubmit="windowManager.submitContact(event)">
                            <div>
                                <label class="block text-soviet-cyan mb-1">TRANSMITTER CODENAME / NAME:</label>
                                <input type="text" required class="w-full bg-black/80 border border-soviet-border p-1.5 text-soviet-cyan font-mono outline-none focus:border-soviet-cyan" placeholder="Comrade Engineer" />
                            </div>
                            <div>
                                <label class="block text-soviet-cyan mb-1">RETURN DISPATCH ADDRESS (EMAIL):</label>
                                <input type="email" required class="w-full bg-black/80 border border-soviet-border p-1.5 text-soviet-cyan font-mono outline-none focus:border-soviet-cyan" placeholder="comrade@institution.edu" />
                            </div>
                            <div>
                                <label class="block text-soviet-cyan mb-1">ENCRYPTED MESSAGE CONTENT:</label>
                                <textarea rows="3" required class="w-full bg-black/80 border border-soviet-border p-1.5 text-soviet-cyan font-mono outline-none focus:border-soviet-cyan" placeholder="State your inquiry or collaboration request..."></textarea>
                            </div>
                            <button type="submit" class="sov-btn w-full py-2 font-orbitron font-bold text-xs tracking-wider">
                                TRANSMIT TELETYPE MESSAGE ✉
                            </button>
                        </form>
                    </div>

                    <div class="border-t border-soviet-border pt-2 flex items-center justify-between text-xs">
                        <div class="flex gap-2">
                            <a href="https://github.com" target="_blank" class="text-soviet-cyan hover:underline">GitHub</a>
                            <span class="text-gray-600">|</span>
                            <a href="https://linkedin.com" target="_blank" class="text-soviet-cyan hover:underline">LinkedIn</a>
                        </div>
                        <button class="sov-btn px-2 py-0.5 text-[10px]" onclick="navigator.clipboard.writeText('4A8F-90BC-1122-SOVIET-KEY-2026'); alert('PGP Public Key copied to clipboard!')">
                            COPY PGP KEY 🔑
                        </button>
                    </div>
                </div>
            `
        },

        settings: {
            title: 'settings.sys - Display & System Config',
            width: '480px',
            height: '380px',
            getContent: () => `
                <div class="h-full flex flex-col justify-between bg-black/50 p-3 sov-border text-xs">
                    <div class="space-y-4">
                        <h3 class="font-orbitron text-sm text-soviet-cyan font-bold border-b border-soviet-border pb-1">CRT DISPLAY ADJUSTMENTS</h3>

                        <div class="space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="text-gray-300">COLOR THEME TINT:</span>
                                <select class="bg-black border border-soviet-cyan text-soviet-cyan p-1 outline-none" onchange="windowManager.setTheme(this.value)">
                                    <option value="default">Neon Soviet Cyan & Crimson</option>
                                    <option value="amber">Amber Soviet Radar</option>
                                    <option value="crimson">Red Banner USSR</option>
                                    <option value="cybergreen">KGB Terminal Green</option>
                                </select>
                            </div>

                            <div class="flex items-center justify-between">
                                <span class="text-gray-300">SCANLINE DENSITY:</span>
                                <input type="range" min="0" max="80" value="25" class="accent-soviet-cyan" oninput="document.getElementById('scanlines-layer').style.opacity = this.value / 100" />
                            </div>

                            <div class="flex items-center justify-between">
                                <span class="text-gray-300">CRT FLICKER EFFECT:</span>
                                <button class="sov-btn px-3 py-1 text-xs" onclick="document.body.classList.toggle('crt-flicker')">TOGGLE FLICKER</button>
                            </div>
                        </div>
                    </div>

                    <div class="border-t border-soviet-border pt-2 text-center text-gray-500 text-[10px]">
                        SOV-OS CRT TERMINAL SYSTEM v8.4.1986 // ALL RIGHTS RESERVED
                    </div>
                </div>
            `
        }
    },

    openApp(appId) {
        if (this.openApps.has(appId)) {
            const existingWin = document.querySelector(`sov-window[app-id="${appId}"]`);
            if (existingWin) {
                existingWin.classList.remove('minimized');
                state.zIndexCounter++;
                existingWin.style.zIndex = state.zIndexCounter;
                state.activeWindowId = appId;
                this.updateTaskTabs();

                // Resume oscilloscope frame loop if unminimized
                if (appId === 'audio' && !synthEngine.animFrame) {
                    synthEngine.startCanvasLoop();
                }
            }
            return;
        }

        const config = this.appTemplates[appId];
        if (!config) return;

        const host = document.getElementById('window-host');
        const winEl = document.createElement('sov-window');
        winEl.setAttribute('app-id', appId);
        winEl.setAttribute('title', config.title);
        winEl.setAttribute('width', config.width);
        winEl.setAttribute('height', config.height);
        winEl.setAttribute('content-html', config.getContent());

        host.appendChild(winEl);
        this.openApps.add(appId);
        state.activeWindowId = appId;
        this.updateTaskTabs();

        if (appId === 'terminal') this.initTerminal();
        if (appId === 'audio') synthEngine.initCanvas();
    },

    closeApp(appId) {
        const winEl = document.querySelector(`sov-window[app-id="${appId}"]`);
        if (winEl) winEl.remove();

        if (appId === 'audio') {
            synthEngine.stop();
            synthEngine.stopCanvasLoop();
        }

        this.openApps.delete(appId);
        this.updateTaskTabs();
    },

    minimizeApp(appId) {
        const winEl = document.querySelector(`sov-window[app-id="${appId}"]`);
        if (winEl) winEl.classList.add('minimized');

        if (appId === 'audio') {
            synthEngine.stopCanvasLoop();
        }

        this.updateTaskTabs();
    },

    updateTaskTabs() {
        const container = document.getElementById('task-tabs');
        container.innerHTML = '';

        this.openApps.forEach(appId => {
            const btn = document.createElement('button');
            const isActive = state.activeWindowId === appId;
            btn.className = `sov-btn px-2 py-1 text-[11px] font-mono flex items-center gap-1 ${isActive ? 'bg-soviet-cyan text-black font-bold' : ''}`;
            btn.innerText = `[ ${appId} ]`;
            btn.onclick = () => this.openApp(appId);
            container.appendChild(btn);
        });
    },

    filterProjects(category) {
        const cards = document.querySelectorAll('.proj-card');
        cards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    },

    setTheme(themeName) {
        document.body.className = `crt-flicker theme-${themeName}`;
    },

    submitContact(e) {
        e.preventDefault();
        alert('ГОСПОЧТА TRANSMISSION SUCCESSFUL! Comrade Rostov will process your dispatch shortly.');
        this.closeApp('contact');
    },

    initTerminal() {
        setTimeout(() => {
            const input = document.getElementById('term-input');
            const output = document.getElementById('term-output');
            if (!input || !output) return;

            let commandHistory = [];
            let historyIndex = -1;

            input.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowUp') {
                    if (commandHistory.length > 0 && historyIndex < commandHistory.length - 1) {
                        historyIndex++;
                        input.value = commandHistory[commandHistory.length - 1 - historyIndex];
                    }
                    e.preventDefault();
                } else if (e.key === 'ArrowDown') {
                    if (historyIndex > 0) {
                        historyIndex--;
                        input.value = commandHistory[commandHistory.length - 1 - historyIndex];
                    } else if (historyIndex === 0) {
                        historyIndex = -1;
                        input.value = '';
                    }
                    e.preventDefault();
                } else if (e.key === 'Enter') {
                    const cmd = input.value.trim().toLowerCase();
                    if (cmd) {
                        commandHistory.push(cmd);
                        historyIndex = -1;
                    }
                    input.value = '';

                    output.innerHTML += `<div><span class="text-soviet-crimson">comrade@sov-os:~$</span> ${cmd}</div>`;

                    if (cmd === 'help') {
                        output.innerHTML += `
                            <div class="text-soviet-amber">Available Protocols:</div>
                            <div> - <span class="text-white">bio</span>: View Engineer Credentials</div>
                            <div> - <span class="text-white">skills</span>: Print Hardware/Software Skills</div>
                            <div> - <span class="text-white">projects</span>: Launch Projects Matrix</div>
                            <div> - <span class="text-white">matrix</span>: Initiate Cyrillic Data Stream</div>
                            <div> - <span class="text-white">sputnik</span>: Render Orbital Telemetry Art</div>
                            <div> - <span class="text-white">clear</span>: Flush Terminal Output</div>
                        `;
                    } else if (cmd === 'bio') {
                        output.innerHTML += `<div class="text-soviet-cyan">Alexei Rostov - BS Computer Engineering Student. Hardware, FPGA, Embedded Systems & Web Architecture.</div>`;
                    } else if (cmd === 'skills') {
                        output.innerHTML += `<div class="text-soviet-amber">Skills: C, C++, Verilog HDL, Assembly (RISC-V/x86), FPGA Synthesis, RTOS, KiCAD PCB, Web Components.</div>`;
                    } else if (cmd === 'projects') {
                        windowManager.openApp('projects');
                        output.innerHTML += `<div class="text-soviet-green">Launching projects.exe...</div>`;
                    } else if (cmd === 'clear') {
                        output.innerHTML = '';
                    } else if (cmd === 'sputnik') {
                        output.innerHTML += `
                            <pre class="text-soviet-amber text-[8px] leading-none">
 .---.
/     \\     СПУТНИК-1 ORBITAL TELEMETRY
|   o   |    FREQ: 20.005 MHz
\\     /     ORBIT: ACTIVE
 '---'
/  |  \\
/   |   \\
/    |    \\
                            </pre>
                        `;
                    } else if (cmd === 'matrix') {
                        output.innerHTML += `<div class="text-soviet-green">CYRILLIC MATRIX PROTOCOL INITIATED... Check background canvas!</div>`;
                        bgCanvas.startMatrixEffect();
                    } else if (cmd !== '') {
                        output.innerHTML += `<div class="text-soviet-crimson">Command not recognized: '${cmd}'. Type 'help'.</div>`;
                    }

                    output.scrollTop = output.scrollHeight;
                }
            });
        }, 100);
    }
};

// --- Web Audio Sovietwave Procedural Synthesizer ---
const synthEngine = {
    ctx: null,
    osc1: null,
    osc2: null,
    filter: null,
    isPlaying: false,
    animFrame: null,

    initCtx() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },

    togglePlay() {
        this.initCtx();
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        if (this.isPlaying) {
            this.stop();
        } else {
            this.start();
        }
    },

    start() {
        if (this.isPlaying) return;

        this.osc1 = this.ctx.createOscillator();
        this.osc2 = this.ctx.createOscillator();
        this.filter = this.ctx.createBiquadFilter();

        this.osc1.type = 'sawtooth';
        this.osc2.type = 'triangle';

        this.osc1.frequency.setValueAtTime(110, this.ctx.currentTime);
        this.osc2.frequency.setValueAtTime(164.81, this.ctx.currentTime);

        this.filter.type = 'lowpass';
        this.filter.frequency.setValueAtTime(800, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);

        this.osc1.connect(this.filter);
        this.osc2.connect(this.filter);
        this.filter.connect(gain);
        gain.connect(this.ctx.destination);

        this.osc1.start();
        this.osc2.start();
        this.isPlaying = true;

        const btn = document.getElementById('synth-play-btn');
        const badge = document.getElementById('synth-status-badge');
        if (btn) btn.innerText = '⏸ STOP SYNTH ENGINE';
        if (badge) {
            badge.innerText = 'STATUS: AUDIO RUNNING';
            badge.className = 'text-xs text-soviet-green font-bold';
        }
    },

    stop() {
        if (!this.isPlaying) return;
        if (this.osc1) { this.osc1.stop(); this.osc1 = null; }
        if (this.osc2) { this.osc2.stop(); this.osc2 = null; }
        this.isPlaying = false;

        const btn = document.getElementById('synth-play-btn');
        const badge = document.getElementById('synth-status-badge');
        if (btn) btn.innerText = '▶ PLAY SOVIETWAVE AMBIENCE';
        if (badge) {
            badge.innerText = 'STATUS: STOPPED';
            badge.className = 'text-xs text-soviet-amber';
        }
    },

    setWaveform(type) {
        if (this.osc1) this.osc1.type = type;
    },

    setCutoff(val) {
        if (this.filter) this.filter.frequency.setValueAtTime(val, this.ctx.currentTime);
    },

    setLFO(val) {
        if (this.osc2) this.osc2.frequency.setValueAtTime(110 * (1 + val * 0.05), this.ctx.currentTime);
    },

    initCanvas() {
        setTimeout(() => {
            this.startCanvasLoop();
        }, 100);
    },

    startCanvasLoop() {
        const canvas = document.getElementById('synth-canvas');
        if (!canvas) return;
        const ctx2d = canvas.getContext('2d');

        // Fixed resize logic outside RAF loop to prevent layout thrashing
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;

        if (this.animFrame) cancelAnimationFrame(this.animFrame);

        const drawOscilloscope = () => {
            this.animFrame = requestAnimationFrame(drawOscilloscope);

            ctx2d.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx2d.fillRect(0, 0, canvas.width, canvas.height);

            ctx2d.lineWidth = 2;
            ctx2d.strokeStyle = '#00f0ff';
            ctx2d.shadowBlur = 4;
            ctx2d.shadowColor = '#00f0ff';

            ctx2d.beginPath();
            const sliceWidth = canvas.width / 100;
            let x = 0;

            for (let i = 0; i < 100; i++) {
                const time = Date.now() * 0.005;
                const amplitude = this.isPlaying ? 25 : 2;
                const y = (canvas.height / 2) + Math.sin(i * 0.15 + time) * amplitude * Math.cos(i * 0.05);

                if (i === 0) ctx2d.moveTo(x, y);
                else ctx2d.lineTo(x, y);

                x += sliceWidth;
            }

            ctx2d.stroke();
        };

        drawOscilloscope();
    },

    stopCanvasLoop() {
        if (this.animFrame) {
            cancelAnimationFrame(this.animFrame);
            this.animFrame = null;
        }
    }
};

// --- Retro Soviet Vaporwave Background Grid Canvas ---
const bgCanvas = {
    canvas: null,
    ctx: null,
    matrixMode: false,
    drops: [],
    animFrame: null,
    isPaused: false,

    init() {
        this.canvas = document.getElementById('bg-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());

        const columns = Math.floor(window.innerWidth / 16);
        for (let i = 0; i < columns; i++) {
            this.drops[i] = 1;
        }

        this.startLoop();
    },

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    startMatrixEffect() {
        this.matrixMode = true;
        setTimeout(() => this.matrixMode = false, 12000);
    },

    startLoop() {
        if (this.isPaused) return;
        this.animFrame = requestAnimationFrame(() => this.animate());
    },

    stopLoop() {
        if (this.animFrame) {
            cancelAnimationFrame(this.animFrame);
            this.animFrame = null;
        }
    },

    animate() {
        if (this.isPaused) return;

        const w = this.canvas.width;
        const h = this.canvas.height;

        if (this.matrixMode) {
            this.ctx.fillStyle = 'rgba(8, 7, 17, 0.15)';
            this.ctx.fillRect(0, 0, w, h);

            this.ctx.fillStyle = '#00ff66';
            this.ctx.font = '14px monospace';

            const cyrillicChars = 'ЖЗИЙКЛПФЦЧШЩЪЫЬЭЮЯ☭1089';
            for (let i = 0; i < this.drops.length; i++) {
                const char = cyrillicChars[Math.floor(Math.random() * cyrillicChars.length)];
                this.ctx.fillText(char, i * 16, this.drops[i] * 16);

                if (this.drops[i] * 16 > h && Math.random() > 0.975) {
                    this.drops[i] = 0;
                }
                this.drops[i]++;
            }
        } else {
            this.ctx.fillStyle = '#080711';
            this.ctx.fillRect(0, 0, w, h);

            this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
            this.ctx.lineWidth = 1;

            const horizon = h * 0.55;

            for (let x = -w; x < w * 2; x += 60) {
                this.ctx.beginPath();
                this.ctx.moveTo(x, h);
                this.ctx.lineTo(w / 2 + (x - w / 2) * 0.1, horizon);
                this.ctx.stroke();
            }

            const speed = (Date.now() * 0.03) % 30;
            for (let y = horizon; y < h; y += speed) {
                const sy = horizon + Math.pow((y - horizon) / (h - horizon), 2) * (h - horizon);
                this.ctx.beginPath();
                this.ctx.moveTo(0, sy);
                this.ctx.lineTo(w, sy);
                this.ctx.stroke();
            }

            const grad = this.ctx.createLinearGradient(w / 2, horizon - 100, w / 2, horizon);
            grad.addColorStop(0, '#ff0055');
            grad.addColorStop(1, '#ffb000');

            this.ctx.fillStyle = grad;
            this.ctx.beginPath();
            this.ctx.arc(w / 2, horizon, 70, Math.PI, 0, false);
            this.ctx.fill();
        }

        this.startLoop();
    }
};

// --- Page Visibility Listener (Pause Canvas Loops when Tab Inactive) ---
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        bgCanvas.isPaused = true;
        bgCanvas.stopLoop();
        synthEngine.stopCanvasLoop();
    } else {
        bgCanvas.isPaused = false;
        bgCanvas.startLoop();
        if (windowManager.openApps.has('audio')) {
            synthEngine.startCanvasLoop();
        }
    }
});

// --- System Telemetry & Clock Controller ---
function initSystemTray() {
    setInterval(() => {
        const now = new Date();
        const clockEl = document.getElementById('clock-display');
        if (state.useMoscowTime) {
            const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
            const mskTime = new Date(utc + (3600000 * 3));
            clockEl.innerText = mskTime.toTimeString().split(' ')[0] + ' MSK';
        } else {
            clockEl.innerText = now.toTimeString().split(' ')[0] + ' LOCAL';
        }
    }, 1000);

    document.getElementById('clock-display').addEventListener('click', () => {
        state.useMoscowTime = !state.useMoscowTime;
    });

    setInterval(() => {
        const cpuLoad = Math.floor(10 + Math.random() * 25);
        document.getElementById('cpu-load').innerText = `${cpuLoad}%`;
        document.getElementById('cpu-bar').style.width = `${cpuLoad}%`;
    }, 2000);

    const startBtn = document.getElementById('start-btn');
    const startMenu = document.getElementById('start-menu');
    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startMenu.classList.toggle('open');
    });

    document.addEventListener('click', () => {
        startMenu.classList.remove('open');
    });

    document.getElementById('scanline-toggle').addEventListener('click', () => {
        state.scanlinesEnabled = !state.scanlinesEnabled;
        document.getElementById('scanlines-layer').style.display = state.scanlinesEnabled ? 'block' : 'none';
        document.getElementById('scanline-toggle').innerText = `CRT: ${state.scanlinesEnabled ? 'ON' : 'OFF'}`;
    });

    document.getElementById('audio-toggle').addEventListener('click', () => {
        synthEngine.togglePlay();
    });
}

// --- Application Bootstrap ---
window.addEventListener('DOMContentLoaded', () => {
    bgCanvas.init();
    initSystemTray();
    windowManager.openApp('about');
});