// ===== Intro Animation =====

const Intro = {
    overlay: null,
    coin: null,

    // Timing (in ms)
    timing: {
        initialWait: 800,      // Wait before shrink starts
        shrinkDuration: 1200,  // Coin shrink duration
        uiStartDelay: 600,     // When UI starts appearing (during shrink)
        uiStagger: 100,        // Delay between each UI element
    },

    init() {
        this.overlay = document.getElementById('intro-overlay');
        this.coin = document.getElementById('intro-coin');

        // Start intro sequence
        this.startSequence();
    },

    startSequence() {
        // Wait a bit, then start the shrink
        setTimeout(() => {
            this.shrinkCoin();
        }, this.timing.initialWait);
    },

    shrinkCoin() {
        // Start coin shrinking
        this.overlay.classList.add('shrink', 'fade-out');

        // Start revealing UI elements during the shrink
        setTimeout(() => {
            this.revealUI();
        }, this.timing.uiStartDelay);

        // Hide overlay completely after animation
        setTimeout(() => {
            this.overlay.classList.add('hidden');
            document.body.classList.remove('intro-active');

            // Clean up animation classes after intro completes
            setTimeout(() => this.cleanupAnimations(), 500);
        }, this.timing.shrinkDuration + 200);
    },

    cleanupAnimations() {
        // Remove intro animation classes
        document.querySelectorAll('.intro-from-top, .intro-from-bottom, .intro-from-right').forEach(el => {
            el.classList.remove('slide-in');
        });

        document.getElementById('tap-button')?.classList.remove('fade-in');

        // Reset energy rings to normal animation
        document.querySelectorAll('.energy-ring').forEach(el => {
            el.classList.remove('fade-in');
            el.style.opacity = '';
        });
    },

    revealUI() {
        const elements = {
            headers: document.querySelectorAll('.intro-from-top'),
            right: document.querySelectorAll('.intro-from-right'),
            bottom: document.querySelectorAll('.intro-from-bottom'),
            tapButton: document.getElementById('tap-button'),
            rings: document.querySelectorAll('.energy-ring')
        };

        // Slide in headers from top
        elements.headers.forEach((el, i) => {
            setTimeout(() => {
                el.classList.add('slide-in');
            }, i * this.timing.uiStagger);
        });

        // Slide in right panel
        setTimeout(() => {
            elements.right.forEach(el => el.classList.add('slide-in'));
        }, this.timing.uiStagger * 2);

        // Slide in bottom panel
        setTimeout(() => {
            elements.bottom.forEach(el => el.classList.add('slide-in'));
        }, this.timing.uiStagger * 3);

        // Fade in tap button (after coin finishes shrinking)
        setTimeout(() => {
            elements.tapButton.classList.add('fade-in');
        }, this.timing.uiStagger * 4);

        // Fade in energy rings
        setTimeout(() => {
            elements.rings.forEach(el => el.classList.add('fade-in'));
        }, this.timing.uiStagger * 5);
    }
};

// Start intro when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Intro.init();
});
