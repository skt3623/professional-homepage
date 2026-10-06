/* ==========================================================================
   LIGHTWEIGHT WINDOW MANAGER & SYSTEM UTILITIES (SOYUZ-OS)
   ========================================================================== */
let zIndexCounter = 100;

function openWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;

    win.style.display = 'flex';
    bringToFront(winId);
    updateTaskbar();
}

function closeWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;
    win.style.display = 'none';
    updateTaskbar();
}

function minimizeWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;
    win.style.display = 'none';
    updateTaskbar();
}

function maximizeWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;

    if (win.dataset.maximized === "true") {
        win.style.top = win.dataset.oldTop || "10%";
        win.style.left = win.dataset.oldLeft || "10%";
        win.style.width = win.dataset.oldWidth || "80%";
        win.style.height = win.dataset.oldHeight || "500px";
        win.dataset.maximized = "false";
    } else {
        win.dataset.oldTop = win.style.top;
        win.dataset.oldLeft = win.style.left;
        win.dataset.oldWidth = win.style.width;
        win.dataset.oldHeight = win.style.height;

        win.style.top = "40px"; // taskbar offset
        win.style.left = "0px";
        win.style.width = "100vw";
        win.style.height = "calc(100vh - 40px)";
        win.dataset.maximized = "true";
    }
}

function bringToFront(winId) {
    const win = document.getElementById(winId);
    if (!win) return;

    // Remove active style from all
    document.querySelectorAll('.soviet-window').forEach(w => w.classList.remove('active-window'));

    zIndexCounter++;
    win.style.zIndex = zIndexCounter;
    win.classList.add('active-window');
}

// Draggable Headers setup
document.querySelectorAll('.soviet-window').forEach(win => {
    const header = win.querySelector('.window-header');
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    win.addEventListener('mousedown', () => bringToFront(win.id));
    win.addEventListener('touchstart', () => bringToFront(win.id));

    if (header) {
        const startDrag = (e) => {
            if (win.dataset.maximized === "true") return;
            isDragging = true;
            const clientX = e.clientX || (e.touches && e.touches[0].clientX);
            const clientY = e.clientY || (e.touches && e.touches[0].clientY);

            startX = clientX;
            startY = clientY;
            initialLeft = win.offsetLeft;
            initialTop = win.offsetTop;

            document.addEventListener('mousemove', onDrag);
            document.addEventListener('mouseup', stopDrag);
            document.addEventListener('touchmove', onDrag);
            document.addEventListener('touchend', stopDrag);
        };

        const onDrag = (e) => {
            if (!isDragging) return;
            const clientX = e.clientX || (e.touches && e.touches[0].clientX);
            const clientY = e.clientY || (e.touches && e.touches[0].clientY);

            const dx = clientX - startX;
            const dy = clientY - startY;

            win.style.left = `${Math.max(0, initialLeft + dx)}px`;
            win.style.top = `${Math.max(40, initialTop + dy)}px`; // taskbar headroom
        };

        const stopDrag = () => {
            isDragging = false;
            document.removeEventListener('mousemove', onDrag);
            document.removeEventListener('mouseup', stopDrag);
            document.removeEventListener('touchmove', onDrag);
            document.removeEventListener('touchend', stopDrag);
        };

        header.addEventListener('mousedown', startDrag);
        header.addEventListener('touchstart', startDrag);
    }
});

// Resizable Windows Handle
function initResize(e, winId) {
    e.stopPropagation();
    const win = document.getElementById(winId);
    let startW = win.offsetWidth;
    let startH = win.offsetHeight;
    let startX = e.clientX;
    let startY = e.clientY;

    function doResize(e) {
        win.style.width = `${Math.max(280, startW + e.clientX - startX)}px`;
        win.style.height = `${Math.max(250, startH + e.clientY - startY)}px`;
    }

    function stopResize() {
        document.removeEventListener('mousemove', doResize);
        document.removeEventListener('mouseup', stopResize);
    }

    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
}

// Update Taskbar Buttons
function updateTaskbar() {
    const taskbarApps = document.getElementById('taskbarApps');
    if (!taskbarApps) return;
    taskbarApps.innerHTML = '';

    const windows = [
        { id: 'aboutWin', name: 'ABOUT.APP', icon: '☭' },
        { id: 'projectsWin', name: 'PROJECTS.EXE', icon: '⬡' },
        { id: 'terminalWin', name: 'KGB_SHELL', icon: '>_' },
        { id: 'skillsWin', name: 'SKILLS.SYS', icon: '░▒' },
        { id: 'radioWin', name: 'SOYUZ_FM', icon: '📻' },
        { id: 'contactWin', name: 'CONTACT.MSG', icon: '📠' }
    ];

    windows.forEach(w => {
        const winEl = document.getElementById(w.id);
        if (winEl && winEl.style.display !== 'none') {
            const btn = document.createElement('button');
            const isActive = winEl.classList.contains('active-window');

            btn.className = `px-2 py-1 text-xs border flex items-center space-x-1 whitespace-nowrap ${
                isActive ? 'bg-neon-magenta/30 border-neon-magenta text-white font-bold' : 'bg-slate-card border-slate-border text-gray-400 hover:text-white'
            }`;
            btn.innerHTML = `<span>${w.icon}</span> <span>${w.name}</span>`;
            btn.onclick = () => {
                if (isActive) {
                    minimizeWindow(w.id);
                } else {
                    openWindow(w.id);
                }
            };
            taskbarApps.appendChild(btn);
        }
    });
}

// Moscow Clock & Load Gauges
function updateSystemClock() {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const mskDate = new Date(utc + (3600000 * 3)); // MSK is UTC+3

    const hours = String(mskDate.getHours()).padStart(2, '0');
    const mins = String(mskDate.getMinutes()).padStart(2, '0');
    const secs = String(mskDate.getSeconds()).padStart(2, '0');

    const clockEl = document.getElementById('clockMSK');
    if (clockEl) {
        clockEl.innerText = `${hours}:${mins}:${secs} MSK`;
    }

    // Dynamic Simulated Load
    if (Math.random() > 0.7) {
        const cpuEl = document.getElementById('cpuUsage');
        const ramEl = document.getElementById('ramUsage');
        if (cpuEl) cpuEl.innerText = `${Math.floor(10 + Math.random() * 25)}%`;
        if (ramEl) ramEl.innerText = `${Math.floor(250 + Math.random() * 60)}KB`;
    }
}
setInterval(updateSystemClock, 1000);
updateSystemClock();

// Start Menu Toggle
function toggleStartMenu() {
    const menu = document.getElementById('startMenu');
    if (!menu) return;
    menu.classList.toggle('hidden');
    menu.classList.toggle('flex');
}

// Close start menu if clicked outside
document.addEventListener('click', (e) => {
    const menu = document.getElementById('startMenu');
    const btn = document.getElementById('startBtn');
    if (menu && btn && !menu.contains(e.target) && !btn.contains(e.target) && !menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
        menu.classList.remove('flex');
    }
});

// CRT Scanline Toggle
function toggleCRT() {
    const overlay = document.getElementById('crtOverlay');
    isCRTOff = !isCRTOff;
    if (overlay) overlay.style.display = isCRTOff ? 'none' : 'block';
    showSovietNotification(isCRTOff ? "CRT Scanlines Overlay Disabled" : "CRT Scanlines Overlay Enabled");
}

// Performance Mode Toggle
function togglePerfMode() {
    isPerfMode = !isPerfMode;
    document.body.classList.toggle('perf-mode', isPerfMode);

    const perfBtn = document.getElementById('perfBtn');
    if (isPerfMode) {
        if (perfBtn) {
            perfBtn.innerText = '[LOW-RES-MODE]';
            perfBtn.className = 'p-1 text-soviet-gold hover:text-neon-magenta';
        }
        showSovietNotification("Ultra Low Hardware Resource Mode ACTIVE");
    } else {
        if (perfBtn) {
            perfBtn.innerText = '[HIGH-PERF]';
            perfBtn.className = 'p-1 text-crt-green hover:text-neon-magenta';
        }
        drawBackground(); // Restart loop
        showSovietNotification("High Visual Fidelity Graphics Restored");
    }
}

// Contact Form
function handleContactSubmit(e) {
    e.preventDefault();
    showSovietNotification("Dispatch Transmitted via Soviet Teletype Relay!");
    e.target.reset();
}

// PGP Modal
function togglePGPModal() {
    const modal = document.getElementById('pgpModal');
    if (!modal) return;
    modal.classList.toggle('hidden');
    modal.classList.toggle('flex');
}

function copyPGPKey() {
    const keyArea = document.getElementById('pgpKeyText');
    if (!keyArea) return;
    keyArea.select();
    document.execCommand('copy');
    showSovietNotification("🔑 PGP Key copied to clipboard!");
}

// Reboot Simulation
function restartOS() {
    showSovietNotification("⟳ Rebooting SOYUZ-OS Terminal...");
    setTimeout(() => {
        location.reload();
    }, 1200);
}

// Soviet Notification Toast
function showSovietNotification(msg) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'bg-slate-dark border-2 border-neon-magenta text-neon-magenta px-3 py-2 font-tech text-xs shadow-xl flex items-center space-x-2 pointer-events-auto transition-all duration-300 transform translate-y-2';
    toast.innerHTML = `<span class="text-soviet-gold">★</span><span>${msg}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('opacity-0', '-translate-y-2');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Auto-open Welcome Apps on First Launch
window.onload = function() {
    openWindow('aboutWin');
    showSovietNotification("Welcome Comrade! SOYUZ-OS v84.06 Ready.");
};