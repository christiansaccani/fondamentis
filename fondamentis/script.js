// CURSOR
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
function animateCursor() {
    cursor.style.left = (mx - 5) + 'px';
    cursor.style.top = (my - 5) + 'px';
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = (rx - 18) + 'px';
    ring.style.top = (ry - 18) + 'px';
    requestAnimationFrame(animateCursor);
}
animateCursor();

// NAV SCROLL
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
});

// WAVE CANVAS
const canvas = document.getElementById('waveCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

let t = 0;
function drawWaves() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const maxR = Math.max(canvas.width, canvas.height) * 0.6;

    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    bg.addColorStop(0, 'rgba(26,26,62,0.4)');
    bg.addColorStop(0.5, 'rgba(13,13,26,0.2)');
    bg.addColorStop(1, 'rgba(8,8,15,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const numRings = 10;
    for (let i = numRings; i >= 1; i--) {
        const pct = i / numRings;
        const r = pct * maxR * (0.85 + 0.08 * Math.sin(t * 0.3 + i * 0.7));
        const alpha = (1 - pct) * 0.25 + 0.04;
        const hue = 250 + i * 5;
        const sat = 40 + i * 3;

        ctx.beginPath();
        // Irregular circles for organic feel
        const pts = 120;
        for (let j = 0; j <= pts; j++) {
            const angle = (j / pts) * Math.PI * 2;
            const noise = 1 + 0.015 * Math.sin(angle * 3 + t * 0.5 + i) + 0.01 * Math.cos(angle * 5 - t * 0.3 + i * 0.5);
            const pr = r * noise;
            const x = cx + Math.cos(angle) * pr;
            const y = cy + Math.sin(angle) * pr;
            j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `hsla(${hue}, ${sat}%, 65%, ${alpha})`;
        ctx.lineWidth = i === 1 ? 2.5 : 1;
        ctx.stroke();
    }

    // Particles
    if (!canvas._particles) {
        canvas._particles = Array.from({ length: 60 }, () => ({
            angle: Math.random() * Math.PI * 2,
            r: (0.1 + Math.random() * 0.7) * maxR * 0.5,
            speed: 0.001 + Math.random() * 0.003,
            size: 0.5 + Math.random() * 1.5,
            alpha: 0.1 + Math.random() * 0.4
        }));
    }
    canvas._particles.forEach(p => {
        p.angle += p.speed;
        const x = cx + Math.cos(p.angle) * p.r * (1 + 0.05 * Math.sin(t + p.r));
        const y = cy + Math.sin(p.angle) * p.r * (1 + 0.05 * Math.cos(t * 0.7 + p.r));
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(176, 157, 212, ${p.alpha})`;
        ctx.fill();
    });

    // Center glow
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.15);
    glow.addColorStop(0, 'rgba(139,106,191,0.12)');
    glow.addColorStop(1, 'rgba(139,106,191,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.15, 0, Math.PI * 2);
    ctx.fill();

    t += 0.008;
    requestAnimationFrame(drawWaves);
}
drawWaves();

// SCROLL REVEAL
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
}, { threshold: 0.1 });
reveals.forEach(el => observer.observe(el));

// FORMS
const toast = document.getElementById('toast');
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}

function handleNewsletter() {
    const email = document.getElementById('nl-email').value;
    if (!email) return showToast('Inserisci la tua email.');
    showToast('Iscrizione effettuata — benvenuto/a!');
    document.getElementById('nl-email').value = '';
    document.getElementById('nl-nome').value = '';
}

function handleContact() {
    const email = document.getElementById('cf-email').value;
    const msg = document.getElementById('cf-messaggio').value;
    if (!email || !msg) return showToast('Compila almeno email e messaggio.');
    showToast('Messaggio inviato — grazie!');
    ['cf-nome', 'cf-cognome', 'cf-email', 'cf-messaggio'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('cf-tipo').value = '';
}

let selectedAmount = '€25';
function selectAmount(btn, amt) {
    selectedAmount = amt;
    document.querySelectorAll('.amount-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function handleDonation() {
    showToast(`Grazie! Verrai reindirizzato al portale di pagamento per ${selectedAmount}.`);
}

// CAROUSEL
function moveCarousel(direction) {
    const track = document.getElementById('carouselTrack');
    const cardWidth = track.querySelector('.organizzatore-card').offsetWidth + 30; // larghezza card + gap
    track.scrollBy({
        left: direction * cardWidth,
        behavior: 'smooth'
    });
}

function scrollGallery(direction) {
    const track = document.getElementById('galleryTrack');
    const item = track.querySelector('.gallery-item');

    const scrollAmount = item.offsetWidth + 24;

    track.scrollBy({
        left: direction * scrollAmount,
        behavior: 'smooth'
    });
}