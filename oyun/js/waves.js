/* ==========================================================================
   waves.js — Aşama (Stage) ve 5'li Dalga Yöneticisi (Space Shooter + Atari Akışı)
   ========================================================================== */

(function () {
    const CFG = window.GAME_CONFIG;
    const ENT = window.ENTITIES;

    class WaveManager {
        constructor(callbacks) {
            this.cb = callbacks; // { onBanner, onBossSpawn, onStageClear }
            this.reset(1);
        }

        reset(startStage = 1) {
            this.stage = startStage;
            this.wave = 1;
            this.transitionTimer = 1.6;
            this.inTransition = true;
            this.pendingAsteroids = 0;
            this.asteroidSpawnTimer = 0;
            this.ambientAsteroidTimer = 3.5;

            // Dizili düşman formasyonu hareket değişkenleri
            this.gridOffsetX = 0;
            this.gridOffsetY = 0;
            this.gridDir = 1;
            this.diveTimer = 2.8;
            this.animTimer = 0;
            this.animFrame = 0;

            this.announceCurrentWave();
        }

        // Pencere veya cihaz boyutu değiştiğinde (PC <-> Mobil) sahadaki düşman dizilimini anında ortalar!
        recenterFormation(state, oldWidth, newWidth) {
            if (!state.enemies || state.enemies.length === 0 || oldWidth === newWidth) return;
            const ratio = newWidth / Math.max(1, oldWidth);
            for (let i = 0; i < state.enemies.length; i++) {
                const en = state.enemies[i];
                const relFromCenter = en.gridX - oldWidth / 2;
                en.gridX = newWidth / 2 + relFromCenter * Math.min(1.25, Math.max(0.55, ratio));
                en.gridX = Math.max(36, Math.min(newWidth - 36, en.gridX));
                en.x = Math.max(28, Math.min(newWidth - 28, en.x * ratio));
            }
            for (let i = 0; i < state.asteroids.length; i++) {
                const ast = state.asteroids[i];
                ast.x = Math.max(ast.radius, Math.min(newWidth - ast.radius, ast.x * ratio));
            }
            this.gridOffsetX = 0;
        }

        getDifficultyScale() {
            return Math.pow(1.26, this.stage - 1) * (1 + (this.wave - 1) * 0.06);
        }

        announceCurrentWave() {
            if (this.wave === 5) {
                this.cb.onBanner(`AŞAMA ${this.stage} • FİNAL`, "⚠ BOSS SAVAŞI BAŞLIYOR");
            } else {
                const titles = {
                    1: "DİZİLİ İSTİLA FİLOSU",
                    2: "GÖKTAŞI FIRTINASI",
                    3: "KARMA UZAY TAARRUZU",
                    4: "ELİT MUHAFIZ HATTI"
                };
                this.cb.onBanner(titles[this.wave] || "YENİ DALGA", `AŞAMA ${this.stage} - DALGA ${this.wave}`);
            }
        }

        spawnWaveEntities(state) {
            const scale = this.getDifficultyScale();
            const rewardScale = 1 + (this.stage - 1) * 0.25;

            if (this.wave === 1) {
                // Referans Atari görselindeki ikonik 3 sıralı simetrik dizilim (5 - 7 - 5)
                this.spawnFormationRow(state, 5, 115, "invaderC", 30 * scale, rewardScale);
                this.spawnFormationRow(state, 7, 168, "invaderA", 20 * scale, rewardScale);
                this.spawnFormationRow(state, 5, 220, "invaderB", 22 * scale, rewardScale);
                this.pendingAsteroids = 3 + this.stage;
                this.asteroidSpawnTimer = 1.8;
            } else if (this.wave === 2) {
                // Yoğun Göktaşı Kuşağı + Yan Avcılar
                this.pendingAsteroids = 12 + this.stage * 3;
                this.asteroidSpawnTimer = 0.35;
                this.spawnFormationRow(state, 4, 120, "invaderB", 24 * scale, rewardScale);
            } else if (this.wave === 3) {
                // V-Formasyonu Dizili Düşmanlar + Orta Göktaşı Yağmuru
                const cols = 7;
                const spacing = Math.min(72, Math.floor((CFG.WIDTH - 120) / (cols - 1)));
                const startX = CFG.WIDTH / 2 - ((cols - 1) * spacing) / 2;
                for (let c = 0; c < cols; c++) {
                    const vOffset = Math.abs(c - 3) * 24;
                    state.enemies.push(
                        new ENT.FormationEnemy({
                            type: c === 3 ? "invaderC" : c % 2 === 0 ? "invaderB" : "invaderA",
                            gridX: startX + c * spacing,
                            gridY: 115 + vOffset,
                            startX: startX + c * spacing,
                            startY: -40 - vOffset,
                            hp: Math.round(25 * scale),
                            fireRate: Math.min(0.65, 0.28 + this.stage * 0.04),
                            coinValue: Math.round(8 * rewardScale),
                            xpValue: Math.round(14 * rewardScale),
                            scoreValue: 120 * this.stage
                        })
                    );
                }
                this.spawnFormationRow(state, 6, 225, "invaderA", 22 * scale, rewardScale);
                this.pendingAsteroids = 6 + this.stage * 2;
                this.asteroidSpawnTimer = 1.1;
            } else if (this.wave === 4) {
                // Boss Öncesi Ağır Elit Filo (3 Tam Sıra)
                const maxCols = CFG.WIDTH < 640 ? 7 : 8;
                const cols = Math.min(maxCols, 6 + Math.floor(this.stage / 2));
                this.spawnFormationRow(state, cols, 108, "invaderC", 36 * scale, rewardScale);
                this.spawnFormationRow(state, cols, 158, "invaderB", 28 * scale, rewardScale);
                this.spawnFormationRow(state, cols - 1, 208, "invaderA", 24 * scale, rewardScale);
                this.pendingAsteroids = 5 + this.stage;
                this.asteroidSpawnTimer = 1.5;
            } else if (this.wave === 5) {
                // BOSS SAVAŞI
                const boss = new ENT.BossEnemy(this.stage);
                state.boss = boss;
                if (this.cb.onBossSpawn) this.cb.onBossSpawn(boss);
                this.pendingAsteroids = 0;
            }
        }

        spawnFormationRow(state, count, rowY, type, hp, rewardScale) {
            const spacing = Math.min(72, Math.floor((CFG.WIDTH - 120) / Math.max(1, count - 1)));
            const startX = CFG.WIDTH / 2 - ((count - 1) * spacing) / 2;
            for (let i = 0; i < count; i++) {
                state.enemies.push(
                    new ENT.FormationEnemy({
                        type,
                        gridX: startX + i * spacing,
                        gridY: rowY,
                        startX: i % 2 === 0 ? -40 - i * 25 : CFG.WIDTH + 40 + i * 25,
                        startY: rowY - 50,
                        hp: Math.round(hp),
                        fireRate: Math.min(0.68, 0.24 + this.stage * 0.04),
                        coinValue: Math.round((type === "invaderC" ? 10 : 7) * rewardScale),
                        xpValue: Math.round((type === "invaderC" ? 16 : 12) * rewardScale),
                        scoreValue: (type === "invaderC" ? 150 : 100) * this.stage
                    })
                );
            }
        }

        spawnRandomAsteroid(state, forcedTier = null) {
            const scale = this.getDifficultyScale();
            const r = Math.random();
            const tier = forcedTier || (r < 0.38 ? 3 : r < 0.78 ? 2 : 1);
            const x = 55 + Math.random() * (CFG.WIDTH - 110);
            state.asteroids.push(new ENT.Asteroid(x, -42, tier, scale));
        }

        update(dt, state) {
            // Atari düşmanlarının 2-kare kanat/bacak animasyonu
            this.animTimer += dt;
            if (this.animTimer >= 0.42) {
                this.animTimer = 0;
                this.animFrame = (this.animFrame + 1) % 2;
            }

            if (this.inTransition) {
                this.transitionTimer -= dt;
                if (this.transitionTimer <= 0) {
                    this.inTransition = false;
                    this.gridOffsetX = 0;
                    this.gridOffsetY = 0;
                    this.spawnWaveEntities(state);
                }
                return;
            }

            // Bekleyen göktaşlarını kademeli olarak sahneye bırak
            if (this.pendingAsteroids > 0) {
                this.asteroidSpawnTimer -= dt;
                if (this.asteroidSpawnTimer <= 0) {
                    this.pendingAsteroids--;
                    this.spawnRandomAsteroid(state);
                    const baseDelay = this.wave === 2 ? 0.58 : 1.55;
                    this.asteroidSpawnTimer = Math.max(0.28, baseDelay - this.stage * 0.04);
                }
            } else if (state.boss) {
                // Boss savaşında seyrek ortam göktaşları
                this.ambientAsteroidTimer -= dt;
                if (this.ambientAsteroidTimer <= 0) {
                    this.ambientAsteroidTimer = Math.max(2.6, 5.2 - this.stage * 0.25);
                    this.spawnRandomAsteroid(state, 2);
                }
            }

            // Dizili düşman formasyonu sağ-sol salınımı ve kamikaze dalışı (Dikey/Yatay sahneye göre dinamik sınır)
            if (state.enemies.length > 0) {
                let minGridX = Infinity;
                let maxGridX = -Infinity;
                for (let i = 0; i < state.enemies.length; i++) {
                    const gx = state.enemies[i].gridX;
                    if (gx < minGridX) minGridX = gx;
                    if (gx > maxGridX) maxGridX = gx;
                }
                const maxRight = Math.max(24, Math.min(95, (CFG.WIDTH - 28) - maxGridX));
                const maxLeft = Math.min(-24, Math.max(-95, 28 - minGridX));

                const marchSpeed = 36 + this.stage * 5;
                this.gridOffsetX += this.gridDir * marchSpeed * dt;
                if (this.gridOffsetX > maxRight) {
                    this.gridOffsetX = maxRight;
                    this.gridDir = -1;
                } else if (this.gridOffsetX < maxLeft) {
                    this.gridOffsetX = maxLeft;
                    this.gridDir = 1;
                }
                this.gridOffsetY = Math.sin(performance.now() * 0.002) * 8;

                this.diveTimer -= dt;
                if (this.diveTimer <= 0) {
                    this.diveTimer = Math.max(1.6, 4.2 - this.stage * 0.25);
                    const gridReady = state.enemies.filter((e) => e.state === "grid");
                    if (gridReady.length > 0) {
                        const diver = gridReady[Math.floor(Math.random() * gridReady.length)];
                        diver.startDive(state.player.x, 1 + this.stage * 0.06);
                    }
                }
            }

            // Dalga bitiş kontrolü
            const waveCleared =
                this.pendingAsteroids <= 0 &&
                state.enemies.length === 0 &&
                state.asteroids.length === 0 &&
                !state.boss;

            if (waveCleared) {
                if (this.wave < 5) {
                    this.wave++;
                    this.inTransition = true;
                    this.transitionTimer = 1.75;
                    this.announceCurrentWave();
                } else {
                    // Aşama (Stage) tamamlandı -> Bir sonraki daha zor aşamaya geç!
                    const finishedStage = this.stage;
                    this.stage++;
                    this.wave = 1;
                    this.inTransition = true;
                    this.transitionTimer = 2.6;
                    if (this.cb.onStageClear) this.cb.onStageClear(finishedStage, this.stage);
                }
            }
        }
    }

    window.WaveManager = WaveManager;
})();
