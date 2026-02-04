// ===== Main Game =====

const Game = {
    state: null,

    // Upgrade configs
    upgrades: {
        power: { baseCost: 10, multiplier: 1.5, perLevel: 1 },
        auto: { baseCost: 50, multiplier: 1.8, perLevel: 1 },
        multi: { baseCost: 200, multiplier: 2.5, perLevel: 2 }
    },

    // Hyper upgrades (AI) - massive costs and returns
    hyperUpgrades: {
        gemini: {
            baseCost: 1e12,      // 1 Trillion
            multiplier: 2.5,
            perLevel: 1e9       // +1 Billion per second per level
        },
        gpt: {
            baseCost: 1e14,     // 100 Trillion
            multiplier: 3,
            perLevel: 1e11      // +100 Billion per second per level
        },
        claude: {
            baseCost: 1e16,     // 10 Quadrillion
            multiplier: 4,
            perLevel: 1e13      // +10 Trillion per second per level
        }
    },

    // Combo system
    combo: {
        count: 0,
        timer: null,
        timeout: 500 // ms between taps to keep combo
    },

    // DOM elements
    el: {},

    init() {
        this.state = Storage.load();
        this.cacheElements();
        Effects.init();
        this.setupEvents();
        this.updateUI();
        this.startAutoTap();
        this.startAutoSave();

        console.log('OpenGradient Tapper started!');
    },

    cacheElements() {
        this.el = {
            score: document.getElementById('score'),
            perTap: document.getElementById('per-tap'),
            perSecond: document.getElementById('per-second'),
            tapButton: document.getElementById('tap-button'),
            comboDisplay: document.getElementById('combo-display'),
            comboCount: document.getElementById('combo-count'),
            // Basic Upgrades
            powerLevel: document.getElementById('power-level'),
            powerCost: document.getElementById('power-cost'),
            powerBtn: document.getElementById('upgrade-power'),
            autoLevel: document.getElementById('auto-level'),
            autoCost: document.getElementById('auto-cost'),
            autoBtn: document.getElementById('upgrade-auto'),
            multiLevel: document.getElementById('multi-level'),
            multiCost: document.getElementById('multi-cost'),
            multiBtn: document.getElementById('upgrade-multi'),
            // Hyper Upgrades (AI)
            geminiLevel: document.getElementById('gemini-level'),
            geminiCost: document.getElementById('gemini-cost'),
            geminiBtn: document.getElementById('hyper-gemini'),
            gptLevel: document.getElementById('gpt-level'),
            gptCost: document.getElementById('gpt-cost'),
            gptBtn: document.getElementById('hyper-gpt'),
            claudeLevel: document.getElementById('claude-level'),
            claudeCost: document.getElementById('claude-cost'),
            claudeBtn: document.getElementById('hyper-claude'),
            // Menu
            menuBtn: document.getElementById('menu-btn'),
            menuDropdown: document.getElementById('menu-dropdown')
        };
    },

    setupEvents() {
        // Menu toggle
        this.el.menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.el.menuDropdown.classList.toggle('open');
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.el.menuBtn.contains(e.target) && !this.el.menuDropdown.contains(e.target)) {
                this.el.menuDropdown.classList.remove('open');
            }
        });

        // Tap button
        this.el.tapButton.addEventListener('click', (e) => this.handleTap(e));
        this.el.tapButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleTap(e.touches[0]);
        }, { passive: false });

        // Basic Upgrades
        this.el.powerBtn.addEventListener('click', () => this.buyUpgrade('power'));
        this.el.autoBtn.addEventListener('click', () => this.buyUpgrade('auto'));
        this.el.multiBtn.addEventListener('click', () => this.buyUpgrade('multi'));

        // Hyper Upgrades (AI)
        this.el.geminiBtn.addEventListener('click', () => this.buyHyperUpgrade('gemini'));
        this.el.gptBtn.addEventListener('click', () => this.buyHyperUpgrade('gpt'));
        this.el.claudeBtn.addEventListener('click', () => this.buyHyperUpgrade('claude'));

        // Save on leave
        window.addEventListener('beforeunload', () => Storage.save(this.state));
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) Storage.save(this.state);
        });
    },

    handleTap(e) {
        const points = this.calculateTapValue();

        // Update score
        const oldScore = this.state.points;
        this.state.points += points;
        this.state.totalTaps++;

        // Update combo
        this.updateCombo();

        // Effects
        const rect = this.el.tapButton.getBoundingClientRect();
        const x = e.clientX || (rect.left + rect.width / 2);
        const y = e.clientY || (rect.top + rect.height / 2);

        Effects.showFloatingNumber(x, y - 40, points);
        Effects.createTapParticles(x, y);

        // Update UI
        Effects.animateScore(this.el.score, oldScore, this.state.points);
        this.updateAllButtons();
    },

    updateCombo() {
        this.combo.count++;
        this.el.comboCount.textContent = this.combo.count;
        this.el.comboDisplay.classList.add('active');

        // Reset timer
        clearTimeout(this.combo.timer);
        this.combo.timer = setTimeout(() => {
            this.combo.count = 0;
            this.el.comboDisplay.classList.remove('active');
        }, this.combo.timeout);
    },

    calculateTapValue() {
        const base = 1;
        const powerBonus = this.state.powerLevel * this.upgrades.power.perLevel;
        const multiplier = Math.pow(this.upgrades.multi.perLevel, this.state.multiLevel);
        const comboBonus = 1 + (this.combo.count * 0.01); // +1% per combo

        return Math.floor((base + powerBonus) * multiplier * comboBonus);
    },

    calculateAutoValue() {
        const autoBonus = this.state.autoLevel * this.upgrades.auto.perLevel;
        const multiplier = Math.pow(this.upgrades.multi.perLevel, this.state.multiLevel);
        return Math.floor(autoBonus * multiplier);
    },

    calculateHyperValue() {
        // AI farming - massive points per second
        const geminiBonus = this.state.geminiLevel * this.hyperUpgrades.gemini.perLevel;
        const gptBonus = this.state.gptLevel * this.hyperUpgrades.gpt.perLevel;
        const claudeBonus = this.state.claudeLevel * this.hyperUpgrades.claude.perLevel;

        // Multiplier affects hyper upgrades too
        const multiplier = Math.pow(this.upgrades.multi.perLevel, this.state.multiLevel);

        return Math.floor((geminiBonus + gptBonus + claudeBonus) * multiplier);
    },

    calculateTotalPerSecond() {
        return this.calculateAutoValue() + this.calculateHyperValue();
    },

    getUpgradeCost(type) {
        const config = this.upgrades[type];
        const level = this.state[type + 'Level'];
        return Math.floor(config.baseCost * Math.pow(config.multiplier, level));
    },

    getHyperCost(type) {
        const config = this.hyperUpgrades[type];
        const level = this.state[type + 'Level'];
        return Math.floor(config.baseCost * Math.pow(config.multiplier, level));
    },

    buyUpgrade(type) {
        const cost = this.getUpgradeCost(type);

        if (this.state.points >= cost) {
            this.state.points -= cost;
            this.state[type + 'Level']++;

            // Visual feedback
            const btn = this.el[type + 'Btn'];
            btn.classList.add('purchased');
            setTimeout(() => btn.classList.remove('purchased'), 300);

            this.updateUI();
            Storage.save(this.state);
        }
    },

    buyHyperUpgrade(type) {
        const cost = this.getHyperCost(type);

        if (this.state.points >= cost) {
            this.state.points -= cost;
            this.state[type + 'Level']++;

            // Visual feedback
            const btn = this.el[type + 'Btn'];
            btn.classList.add('purchased');
            setTimeout(() => btn.classList.remove('purchased'), 300);

            this.updateUI();
            Storage.save(this.state);
        }
    },

    startAutoTap() {
        setInterval(() => {
            const totalPerSecond = this.calculateTotalPerSecond();
            if (totalPerSecond > 0) {
                const oldScore = this.state.points;
                this.state.points += totalPerSecond;
                Effects.animateScore(this.el.score, oldScore, this.state.points);
                this.updateAllButtons();
            }
        }, 1000);
    },

    startAutoSave() {
        setInterval(() => Storage.save(this.state), 30000);
    },

    updateUI() {
        // Score
        this.el.score.textContent = Effects.formatNumber(this.state.points);

        // Stats
        this.el.perTap.textContent = '+' + Effects.formatNumber(this.calculateTapValue());
        this.el.perSecond.textContent = '+' + Effects.formatNumber(this.calculateTotalPerSecond());

        // Basic upgrade levels
        this.el.powerLevel.textContent = this.state.powerLevel;
        this.el.autoLevel.textContent = this.state.autoLevel;
        this.el.multiLevel.textContent = this.state.multiLevel;

        // Basic upgrade costs
        this.el.powerCost.textContent = Effects.formatNumber(this.getUpgradeCost('power'));
        this.el.autoCost.textContent = Effects.formatNumber(this.getUpgradeCost('auto'));
        this.el.multiCost.textContent = Effects.formatNumber(this.getUpgradeCost('multi'));

        // Hyper upgrade levels
        this.el.geminiLevel.textContent = this.state.geminiLevel;
        this.el.gptLevel.textContent = this.state.gptLevel;
        this.el.claudeLevel.textContent = this.state.claudeLevel;

        // Hyper upgrade costs
        this.el.geminiCost.textContent = Effects.formatNumber(this.getHyperCost('gemini'));
        this.el.gptCost.textContent = Effects.formatNumber(this.getHyperCost('gpt'));
        this.el.claudeCost.textContent = Effects.formatNumber(this.getHyperCost('claude'));

        this.updateAllButtons();
    },

    updateAllButtons() {
        this.updateUpgradeButtons();
        this.updateHyperButtons();
    },

    updateUpgradeButtons() {
        const types = ['power', 'auto', 'multi'];

        types.forEach(type => {
            const btn = this.el[type + 'Btn'];
            const cost = this.getUpgradeCost(type);
            const canAfford = this.state.points >= cost;

            btn.classList.toggle('affordable', canAfford);
            btn.classList.toggle('disabled', !canAfford);
        });
    },

    updateHyperButtons() {
        const types = ['gemini', 'gpt', 'claude'];

        types.forEach(type => {
            const btn = this.el[type + 'Btn'];
            const cost = this.getHyperCost(type);
            const canAfford = this.state.points >= cost;

            btn.classList.toggle('affordable', canAfford);
            btn.classList.toggle('disabled', !canAfford);
        });
    }
};

// Start
document.addEventListener('DOMContentLoaded', () => Game.init());
