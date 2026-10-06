/* ==========================================================================
   VAPORWAVE HORIZON CANVAS BACKGROUND ENGINE
   ========================================================================== */
const canvas = document.getElementById('vaporCanvas');
const ctx = canvas.getContext('2d');

let gridOffset = 0;
let animationFrameId = null;
let isPerfMode = false;
let isCRTOff = false;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function drawBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const width = canvas.width;
    const height = canvas.height;
    const horizon = height * 0.55;

    // Gradient Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon);
    skyGrad.addColorStop(0, '#080710');
    skyGrad.addColorStop(0.5, '#1a0b2e');
    skyGrad.addColorStop(1, '#a80d28');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizon);

    // Retro Sun
    const sunRadius = Math.min(width, height) * 0.18;
    const sunX = width * 0.5;
    const sunY = horizon - sunRadius * 0.2;

    const sunGrad = ctx.createLinearGradient(0, sunY - sunRadius, 0, sunY + sunRadius);
    sunGrad.addColorStop(0, '#ffd700');
    sunGrad.addColorStop(0.5, '#ff007f');
    sunGrad.addColorStop(1, '#a80d28');

    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fillStyle = sunGrad;
    ctx.fill();

    // Sun horizontal cut lines
    ctx.fillStyle = '#080710';
    for (let i = 0; i < 6; i++) {
        const lineY = sunY + (i * 12) + 10;
        const lineHeight = 2 + (i * 1.5);
        ctx.fillRect(sunX - sunRadius - 10, lineY, sunRadius * 2 + 20, lineHeight);
    }

    // Soviet Star Silhouette on Sun
    ctx.fillStyle = 'rgba(15, 14, 23, 0.7)';
    ctx.font = `${sunRadius * 0.8}px Russo One`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', sunX, sunY - 10);

    // Grid Ground Gradient
    const groundGrad = ctx.createLinearGradient(0, horizon, 0, height);
    groundGrad.addColorStop(0, '#0f0e17');
    groundGrad.addColorStop(1, '#05040a');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, horizon, width, height - horizon);

    // Animated Wireframe Perspective Grid
    if (!isPerfMode) {
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 4;

        // Perspective Vertical Lines
        const perspectiveLines = 28;
        for (let i = -perspectiveLines; i <= perspectiveLines; i++) {
            const xStart = sunX + (i * (width / perspectiveLines) * 0.05);
            const xEnd = sunX + (i * (width / perspectiveLines) * 2.5);
            ctx.beginPath();
            ctx.moveTo(xStart, horizon);
            ctx.lineTo(xEnd, height);
            ctx.stroke();
        }

        // Horizontal Moving Grid Lines
        gridOffset = (gridOffset + 0.8) % 30;
        ctx.strokeStyle = '#ff007f';
        ctx.shadowColor = '#ff007f';

        for (let y = horizon; y < height; y += 15) {
            const normY = (y - horizon) / (height - horizon);
            const lineY = horizon + Math.pow(normY, 1.8) * (height - horizon) + gridOffset;
            if (lineY <= height) {
                ctx.beginPath();
                ctx.moveTo(0, lineY);
                ctx.lineTo(width, lineY);
                ctx.stroke();
            }
        }
        ctx.shadowBlur = 0; // reset
    }

    if (!isPerfMode) {
        animationFrameId = requestAnimationFrame(drawBackground);
    }
}
drawBackground();