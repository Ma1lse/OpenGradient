// ===== Storage =====

const Storage = {
    KEY: 'og_tapper_v2',

    getDefault() {
        return {
            points: 0,
            totalTaps: 0,
            powerLevel: 0,
            autoLevel: 0,
            multiLevel: 0,
            // Hyper upgrades (AI)
            geminiLevel: 0,
            gptLevel: 0,
            claudeLevel: 0,
            lastSave: Date.now()
        };
    },

    save(state) {
        try {
            state.lastSave = Date.now();
            localStorage.setItem(this.KEY, JSON.stringify(state));
        } catch (e) {
            console.error('Save failed:', e);
        }
    },

    load() {
        try {
            const data = localStorage.getItem(this.KEY);
            if (data) {
                return { ...this.getDefault(), ...JSON.parse(data) };
            }
        } catch (e) {
            console.error('Load failed:', e);
        }
        return this.getDefault();
    },

    reset() {
        localStorage.removeItem(this.KEY);
        return this.getDefault();
    }
};
