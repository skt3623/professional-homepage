/* ==========================================================================
   PROJECTS DATA & MODAL PREVIEW SYSTEM
   ========================================================================== */
const projectsData = [
    {
        id: 'proj1',
        title: 'SPUTNIK-RV // RISC-V 32-bit Soft Core CPU',
        category: 'FPGA',
        tags: ['FPGA', 'Verilog', 'RISC-V', 'Vivado'],
        desc: 'A custom 5-stage pipelined RV32I ISA RISC-V soft processor core designed in SystemVerilog. Synthesized and verified on Xilinx Artix-7 FPGA with hardware UART, SPI master, and PWM peripheral bus.',
        specs: [
            'ISA: RV32I Base Integer Instruction Set',
            'Pipeline: 5-Stage (IF, ID, EX, MEM, WB) with hazard detection unit',
            'Clock Speed: 50 MHz synthesized on Basys3 / Artix-7 board',
            'Peripherals: Memory-mapped GPIO, Timer, UART, SPI flash controller'
        ],
        code: `// Sputnik-RV Instruction Fetch Stage Snippet
module fetch_stage #(parameter RESET_ADDR = 32'h0000_0000) (
    input  logic        clk,
    input  logic        rst_n,
    input  logic        pc_write_enable,
    input  logic [31:0] branch_target_pc,
    input  logic        branch_take,
    output logic [31:0] current_pc
);
    always_ff @(posedge clk or negedge rst_n) begin
        if (!rst_n) current_pc <= RESET_ADDR;
        else if (branch_take) current_pc <= branch_target_pc;
        else if (pc_write_enable) current_pc <= current_pc + 4;
    end
endmodule`
    },
    {
        id: 'proj2',
        title: 'KGB-SNIFFER // STM32 Logic Analyzer & Bus Sniffer',
        category: 'EMBEDDED',
        tags: ['EMBEDDED', 'C++', 'STM32', 'DMA', 'Logic Analyzer'],
        desc: 'High-speed hardware bus sniffer built using STM32H7 MCU with Direct Memory Access (DMA) capturing 8-channel logic signals at 50 MSPS. Transmits packet traces over USB CDC VCP to PC visualizer.',
        specs: [
            'Sampling Rate: 50 MSPS across 8 digital channels',
            'Buffers: Double-buffered DMA ring memory (64KB SRAM)',
            'Protocols: Auto-decodes I2C, SPI, UART, and CAN 2.0B frames in real-time',
            'Firmware: Bare-metal C++20 with CMSIS registers'
        ],
        code: `// STM32 GPIO DMA Trigger Setup
void init_bus_sniffer_dma() {
    RCC->AHB1ENR |= RCC_AHB1ENR_DMA1EN;
    DMA1_Stream0->CR &= ~DMA_SxCR_EN;
    DMA1_Stream0->PAR  = (uint32_t)&(GPIOA->IDR);
    DMA1_Stream0->M0AR = (uint32_t)g_sniffer_buffer;
    DMA1_Stream0->NDTR = BUFFER_SIZE;
    DMA1_Stream0->CR   = DMA_SxCR_MINC | DMA_SxCR_CIRC | DMA_SxCR_TCIE;
    DMA1_Stream0->CR  |= DMA_SxCR_EN; // Start High Speed Captures
}`
    },
    {
        id: 'proj3',
        title: 'PRAVDA OS // ARM Cortex-M RTOS Microkernel',
        category: 'SYSTEMS',
        tags: ['SYSTEMS', 'C', 'RTOS', 'ARM Cortex', 'Kernel'],
        desc: 'A ultra-lightweight real-time operating system microkernel written in C for ARM Cortex-M4. Implements priority-based preemptive scheduling, mutexes, semaphores, and inter-task message queues.',
        specs: [
            'Kernel Overhead: Less than 3.2 KB Flash, 1.1 KB RAM footprint',
            'Scheduler: Priority-based Preemptive Round-Robin with SysTick handler',
            'Context Switch: Written in Assembly utilizing PendSV interrupt',
            'IPC: Thread-safe Lock-free Ring Buffer & Mutexes with priority inheritance'
        ],
        code: `/* Pravda OS PendSV Context Switching Handler */
__attribute__((naked)) void PendSV_Handler(void) {
    __asm volatile (
        "MRS     R0, PSP              \\n"
        "STMDB   R0!, {R4-R11}        \\n" // Save core registers
        "LDR     R1, =current_tcb     \\n"
        "LDR     R1, [R1]             \\n"
        "STR     R0, [R1]             \\n" // Save Stack Pointer
        "BL      pravda_scheduler_next\\n" // Select next thread
        "LDR     R1, =current_tcb     \\n"
        "LDR     R1, [R1]             \\n"
        "LDR     R0, [R1]             \\n" // Restore Stack Pointer
        "LDMIA   R0!, {R4-R11}        \\n"
        "MSR     PSP, R0              \\n"
        "BX      LR                   \\n"
    );
}`
    },
    {
        id: 'proj4',
        title: 'SYNTHWAVE-DSP // Hardware WebAudio Synth Engine',
        category: 'C++',
        tags: ['C++', 'DSP', 'WebAudio', 'WebAssembly'],
        desc: 'A C++20 Digital Signal Processing (DSP) subtractive audio synthesis engine compiled to WebAssembly. Features dual bandlimited band-saw/pulse oscillators, resonant lowpass ladder filter, and chorus FX.',
        specs: [
            'DSP Core: C++ SIMD vector optimizations compiled via Emscripten',
            'Oscillators: PolyBLEP anti-aliased waveform generators',
            'Filters: 24dB/oct Moog ladder filter simulation',
            'Latency: < 5ms audio callback buffer processing'
        ],
        code: `// PolyBLEP Oscillator Sample Computation
float PolyBLEP_Oscillator::process_sample() {
    float t = phase_ / TWO_PI;
    float value = (2.0f * t) - 1.0f; // Naive Sawtooth
    value -= poly_blep(t);          // Subtract alias discontinuities
    phase_ += phase_increment_;
    if (phase_ >= TWO_PI) phase_ -= TWO_PI;
    return value;
}`
    }
];

function renderProjects(filter = 'ALL') {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const filtered = filter === 'ALL' ? projectsData : projectsData.filter(p => p.category === filter || p.tags.includes(filter));

    filtered.forEach(p => {
        const card = document.createElement('div');
        card.className = 'border border-slate-border bg-slate-card/80 p-3 hover:border-neon-cyan transition-colors flex flex-col justify-between';
        card.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-2">
                    <h4 class="font-russo text-neon-cyan text-sm">${p.title}</h4>
                    <span class="px-1.5 py-0.5 bg-slate-dark text-[10px] text-soviet-gold border border-soviet-gold/40">${p.category}</span>
                </div>
                <p class="text-xs text-gray-300 mb-3 leading-snug">${p.desc}</p>
                <div class="flex flex-wrap gap-1 mb-3">
                    ${p.tags.map(t => `<span class="text-[9px] px-1 bg-slate-dark text-neon-magenta border border-neon-magenta/30">${t}</span>`).join('')}
                </div>
            </div>
            <button onclick="openProjectModal('${p.id}')" class="w-full py-1 bg-slate-dark hover:bg-neon-cyan/20 border border-neon-cyan text-neon-cyan text-xs font-russo transition-colors">
                🔍 VIEW SPECS & CODE
            </button>
        `;
        grid.appendChild(card);
    });
}

function filterProjects(tag) {
    document.querySelectorAll('.proj-filter').forEach(btn => {
        btn.classList.remove('border-neon-cyan', 'text-neon-cyan');
        if (btn.innerText === tag) btn.classList.add('border-neon-cyan', 'text-neon-cyan');
    });
    renderProjects(tag);
}

function openProjectModal(projId) {
    const proj = projectsData.find(p => p.id === projId);
    if (!proj) return;

    document.getElementById('modalProjTitle').innerText = proj.title;
    document.getElementById('modalProjTags').innerHTML = proj.tags.map(t => `<span class="px-1.5 py-0.5 bg-slate-card text-neon-cyan border border-neon-cyan">${t}</span>`).join('');
    document.getElementById('modalProjDesc').innerText = proj.desc;
    document.getElementById('modalProjSpecs').innerHTML = proj.specs.map(s => `<li>${s}</li>`).join('');
    document.getElementById('modalProjCode').innerText = proj.code;

    document.getElementById('projectModal').style.display = 'flex';
}

function closeProjectModal() {
    document.getElementById('projectModal').style.display = 'none';
}

// Initial render
renderProjects();