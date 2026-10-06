/* ==========================================================================
   KGB SHELL TERMINAL LOGIC
   ========================================================================== */
const termInput = document.getElementById('termInput');
const termOutput = document.getElementById('terminalOutput');

function appendTerm(html) {
    if (!termOutput) return;
    const div = document.createElement('div');
    div.innerHTML = html;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
}

function handleTermKey(e) {
    if (e.key === 'Enter') {
        const cmd = termInput.value.trim();
        if (cmd) {
            appendTerm(`<div class="text-neon-magenta">kgb@soyuz-os:~$ ${cmd}</div>`);
            processTermCommand(cmd.toLowerCase());
            termInput.value = '';
        }
    }
}

function runTermCommand(cmd) {
    appendTerm(`<div class="text-neon-magenta">kgb@soyuz-os:~$ ${cmd}</div>`);
    processTermCommand(cmd.toLowerCase());
}

function processTermCommand(cmd) {
    switch(cmd) {
        case 'help':
            appendTerm(`
                <div class="text-gray-300">
                    Available KGB Security Commands:<br>
                    <span class="text-neon-cyan">neofetch</span>  - Display system specs & ASCII logo<br>
                    <span class="text-neon-cyan">skills</span>    - Output hardware skills register dump<br>
                    <span class="text-neon-cyan">projects</span>  - List all active engineering projects<br>
                    <span class="text-neon-cyan">passport</span>  - View passport identity badge<br>
                    <span class="text-neon-cyan">matrix</span>    - Toggle digital matrix rain stream<br>
                    <span class="text-neon-cyan">ping</span>      - Check Moscow network signal latency<br>
                    <span class="text-neon-cyan">clear</span>     - Clear terminal buffer
                </div>
            `);
            break;

        case 'neofetch':
            appendTerm(`
                <div class="flex flex-col sm:flex-row gap-4 text-xs font-code my-1">
                    <pre class="text-soviet-gold font-bold">
   ☭ SOYUZ-OS v84.06
  /\\
 /  \\   SYSTEM: RISC-V 32-bit
/  ★ \\  KERNEL: Pravda-RTOS 2.6
\\    /  UPTIME: 1984 hours
 \\  /   SHELL: KGB-Bash 5.2
  \\/    RAM: 288KB / 640KB
                    </pre>
                    <div class="text-gray-300 space-y-0.5">
                        <div><span class="text-neon-magenta font-bold">OS:</span> SOYUZ-OS Vapor-Desktop</div>
                        <div><span class="text-neon-cyan font-bold">Host:</span> CpE Hardware Workstation</div>
                        <div><span class="text-crt-green font-bold">Engineer:</span> Alexei V. Petrov</div>
                        <div><span class="text-soviet-gold font-bold">Toolchain:</span> Vivado, KiCad, GCC-13, GDB</div>
                        <div><span class="text-crt-amber font-bold">Status:</span> All Systems Operational</div>
                    </div>
                </div>
            `);
            break;

        case 'skills':
            appendTerm(`
                <div class="text-crt-green">
                    [HARDWARE DUMP]: C, C++, Rust, Verilog, SystemVerilog, RISC-V Assembly<br>
                    [LAB DUMP]: STM32, ESP32, Vivado FPGA, KiCad PCB, Oscilloscopes<br>
                    [OS DUMP]: Linux Kernel, RTOS, Docker, POSIX
                </div>
            `);
            openWindow('skillsWin');
            break;

        case 'projects':
            appendTerm(`<div class="text-neon-cyan">Launching Projects Catalogue [projects.exe]...</div>`);
            openWindow('projectsWin');
            break;

        case 'passport':
            appendTerm(`<div class="text-soviet-gold">Opening Soviet Technical Passport...</div>`);
            openWindow('aboutWin');
            break;

        case 'ping':
            appendTerm(`<div class="text-gray-300">PING moscow.soyuz.net (192.168.84.6): 56 data bytes<br>64 bytes from 192.168.84.6: icmp_seq=1 ttl=64 time=14.2 ms</div>`);
            break;

        case 'matrix':
            appendTerm(`<div class="text-crt-green font-bold">01000011 01101111 01101101 01110010 01100001 01100100 01110011</div>`);
            showSovietNotification("Matrix mode simulated on terminal output!");
            break;

        case 'clear':
            termOutput.innerHTML = '';
            break;

        default:
            appendTerm(`<div class="text-soviet-red">Command not recognized: '${cmd}'. Type 'help' for options.</div>`);
    }
}