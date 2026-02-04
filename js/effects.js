// ===== Effects - OpenGradient Style =====

const Effects = {
    particles: null,
    floatingNumbers: null,

    // Toned down color palette - teal and white only
    colors: ['#4ecdc4', '#5ce1e6', '#ffffff', 'rgba(78, 205, 196, 0.8)'],

    init() {
        this.particles = document.getElementById('particles');
        this.floatingNumbers = document.getElementById('floating-numbers');
    },

    // Floating +N numbers - more subtle
    showFloatingNumber(x, y, amount) {
        const el = document.createElement('div');
        el.className = 'floating-number';
        el.textContent = '+' + this.formatNumber(amount);
        el.style.left = x + 'px';
        el.style.top = y + 'px';

        // Smaller random offset
        el.style.marginLeft = ((Math.random() - 0.5) * 40) + 'px';

        this.floatingNumbers.appendChild(el);
        setTimeout(() => el.remove(), 800);
    },

    // Particle burst on tap - fewer, more elegant particles
    createTapParticles(x, y) {
        const count = 8; // Reduced from 12

        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            p.className = 'particle';

            const size = 3 + Math.random() * 5; // Smaller particles
            const angle = (i / count) * Math.PI * 2;
            const dist = 40 + Math.random() * 60; // Shorter travel distance
            const tx = Math.cos(angle) * dist;
            const ty = Math.sin(angle) * dist;
            const color = this.colors[Math.floor(Math.random() * this.colors.length)];

            p.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: ${color};
                box-shadow: 0 0 ${size}px ${color};
                --tx: ${tx}px;
                --ty: ${ty}px;
            `;

            this.particles.appendChild(p);
            setTimeout(() => p.remove(), 800);
        }
    },

    // Format large numbers (supports up to Nonillions)
    formatNumber(n) {
        if (n >= 1e30) return (n / 1e30).toFixed(1) + 'N';   // Nonillion
        if (n >= 1e27) return (n / 1e27).toFixed(1) + 'Oc';  // Octillion
        if (n >= 1e24) return (n / 1e24).toFixed(1) + 'Sp';  // Septillion
        if (n >= 1e21) return (n / 1e21).toFixed(1) + 'Sx';  // Sextillion
        if (n >= 1e18) return (n / 1e18).toFixed(1) + 'Qi';  // Quintillion
        if (n >= 1e15) return (n / 1e15).toFixed(1) + 'Q';   // Quadrillion
        if (n >= 1e12) return (n / 1e12).toFixed(1) + 'T';   // Trillion
        if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';     // Billion
        if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';     // Million
        if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';     // Thousand
        return Math.floor(n).toString();
    },

    // Animate score counter - smoother
    animateScore(el, from, to, duration = 200) {
        const start = performance.now();
        const diff = to - from;

        const tick = (now) => {
            const t = Math.min((now - start) / duration, 1);
            // Smoother easing
            const ease = t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2;
            el.textContent = this.formatNumber(from + diff * ease);

            if (t < 1) {
                requestAnimationFrame(tick);
            } else {
                el.textContent = this.formatNumber(to);
            }
        };

        requestAnimationFrame(tick);
    }
};
