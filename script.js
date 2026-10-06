/* ==========================================
   BRUTALIST PORTFOLIO INTERACTIVITY
   Features: Synthesized WebAudio sound effects,
   theme switching, project filtering, modal controller,
   form handling, and real-time clock.
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {

    // 1. WEBAUDIO SOUND EFFECT SYNTHESIZER
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    function playSound(type = 'click') {
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;

        if (type === 'click') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
        } else if (type === 'submit') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.setValueAtTime(600, now + 0.08);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
        }
    }

    // Attach beep sounds to all interactive elements
    document.querySelectorAll('.btn, .theme-btn, .filter-btn, a').forEach(el => {
        el.addEventListener('click', () => playSound('click'));
    });

    // 2. THEME SWITCHER ENGINE
    const themeBtns = document.querySelectorAll('[data-set-theme]');

    // Load saved theme or fallback to default
    const savedTheme = localStorage.getItem('user-theme') || 'default';
    setTheme(savedTheme);

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-set-theme');
            setTheme(theme);
        });
    });

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('user-theme', theme);

        themeBtns.forEach(btn => {
            if (btn.getAttribute('data-set-theme') === theme) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // 3. PROJECT FILTERING SYSTEM
    const filterBtns = document.querySelectorAll('[data-filter]');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');

            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // 4. PROJECT MODAL CONTROLLER
    const modal = document.getElementById('project-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalStack = document.getElementById('modal-stack');
    const modalLink = document.getElementById('modal-link');
    const modalClose = document.getElementById('modal-close');

    document.querySelectorAll('.modal-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.project-card');
            modalTitle.textContent = card.getAttribute('data-title');
            modalDesc.textContent = card.getAttribute('data-desc');
            modalStack.textContent = card.getAttribute('data-tags');
            modalLink.setAttribute('href', card.getAttribute('data-link'));

            modal.classList.remove('hidden');
        });
    });

    function closeModal() {
        modal.classList.add('hidden');
    }

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // 5. CONTACT FORM SUBMISSION
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            playSound('submit');

            contactForm.reset();
            formFeedback.classList.remove('hidden');

            setTimeout(() => {
                formFeedback.classList.add('hidden');
            }, 5000);
        });
    }

    // 6. REAL-TIME CLOCK
    const clockEl = document.getElementById('live-clock');

    function updateClock() {
        const now = new Date();
        if (clockEl) {
            clockEl.textContent = now.toLocaleTimeString();
        }
    }

    setInterval(updateClock, 1000);
    updateClock();
});