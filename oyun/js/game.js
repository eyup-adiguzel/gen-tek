/* ==========================================================================
   game.js — Dikey Mod (Portrait) Sahne Yöneticisi, Çoklu Dokunmatik Mobil Kontroller
             (Sanal Joystick + Dokun & Sürükle + Başparmak Tuşları) ve 60 FPS Döngü
   ========================================================================== */

(function () {
    const CFG = window.GAME_CONFIG;
    const ENT = window.ENTITIES;

    const canvas = document.getElementById("game-canvas");
    const canvasContainer = document.getElementById("canvas-container");
    const ctx = canvas.getContext("2d", { alpha: false });

    // Oyun Durumu: "menu" | "playing" | "hangar" | "paused" | "gameover"
    let mode = "menu";
    let previousModeBeforeHangar = "menu";
    let screenFlashAlpha = 0;
    let waves = null;

    const starfield = new ENT.Starfield(CFG.WIDTH, CFG.HEIGHT);

    const input = {
        up: false,
        down: false,
        left: false,
        right: false,
        shoot: false,
        joyX: 0,
        joyY: 0,
        touchDraggingArena: false,
        touchFireBtn: false,
        touchDeltaX: 0,
        touchDeltaY: 0,
        mouseX: CFG.WIDTH / 2,
        mouseY: CFG.HEIGHT - 140,
        mouseActive: false,
        mouseDown: false
    };

    const state = {
        player: null,
        playerProjectiles: [],
        enemyProjectiles: [],
        shockwaves: [],
        asteroids: [],
        enemies: [],
        boss: null,
        pickups: [],
        particles: [],
        floatingTexts: [],
        score: 0,
        sessionCoins: 0,
        screenShake: 0
    };

    // OTOMATİK PC GENİŞ MOD <-> MOBİL DİKEY MOD SAHNE ÖLÇEKLENDİRİCİ
    function syncArenaDimensions() {
        if (ui) {
            ui.applySettingsToDom();
        }
        const isMob = CFG.IS_MOBILE_LAYOUT;
        const rect = canvasContainer.getBoundingClientRect();
        if (rect.width < 100 || rect.height < 100) return;

        let targetW, targetH;
        if (isMob) {
            // Mobil Dikey Mod: 500 mantıksal genişlik üzerinden ekranın tam dikey yüksekliğine uyum sağlar
            targetW = 500;
            const aspect = rect.height / rect.width;
            targetH = Math.max(680, Math.min(1080, Math.round(targetW * aspect)));
        } else {
            // Bilgisayar (PC) Geniş Mod: 680 mantıksal yükseklik üzerinden geniş masaüstü sahneye uyum sağlar
            targetH = 680;
            const aspect = rect.width / rect.height;
            targetW = Math.max(820, Math.min(1180, Math.round(targetH * aspect)));
        }

        if (canvas.width !== targetW || canvas.height !== targetH) {
            const oldW = CFG.WIDTH;
            CFG.WIDTH = targetW;
            CFG.HEIGHT = targetH;
            canvas.width = targetW;
            canvas.height = targetH;
            starfield.resize(targetW, targetH);

            if (typeof waves !== "undefined" && waves) {
                waves.recenterFormation(state, oldW, targetW);
            }

            if (state.player) {
                const ratioX = targetW / Math.max(1, oldW);
                state.player.x = Math.min(CFG.WIDTH - 30, Math.max(30, state.player.x * ratioX));
                const minB = isMob ? 142 : 56;
                state.player.y = Math.min(CFG.HEIGHT - minB, Math.max(75, state.player.y));
            }
            if (ui && ui.syncScrollbar) {
                requestAnimationFrame(() => ui.syncScrollbar());
            }
        }
    }

    const ui = new window.UIManager({
        onStartGame(startStage) {
            syncArenaDimensions();
            startMatch(startStage || 1);
        },
        onOpenHangar() {
            openHangar();
        },
        onResumeFromHangar() {
            closeHangar();
        },
        onTogglePause() {
            togglePause();
        },
        onReturnMenu() {
            mode = "menu";
            ui.showScreen("menu");
        },
        onShipOrUpgradeChanged() {
            syncArenaDimensions();
            if (state.player) {
                state.player.applyShipAndStats(
                    ui.getSelectedShipDef(),
                    ui.getSelectedShipState(),
                    false
                );
            }
        },
        onLayoutChanged() {
            // CSS geçişinin hemen ardından yeni konteyner boyutuna göre sahneyi yeniden ölçekle
            syncArenaDimensions();
            setTimeout(syncArenaDimensions, 240);
        },
        onRestartStage(fromStageOne) {
            syncArenaDimensions();
            const targetStage = fromStageOne ? 1 : waves.stage;
            startMatch(targetStage);
        },
        onSpecialClick() {
            triggerPlayerSpecial();
        }
    });

    waves = new window.WaveManager({
        onBanner(sub, title) {
            ui.showBanner(sub, title);
        },
        onBossSpawn(boss) {
            ui.showBanner("⚠ KRİTİK TEHDİT TESPİT EDİLDİ", boss.name, 2600);
        },
        onStageClear(clearedStage, nextStage) {
            if (nextStage > ui.save.highestStage) {
                ui.save.highestStage = nextStage;
                ui.persist();
            }
            const stageBonus = 30 * clearedStage;
            state.sessionCoins += stageBonus;
            ui.addCoinsAndShipXp(stageBonus, 40 * clearedStage);
            if (state.player) {
                state.player.applyShipAndStats(ui.getSelectedShipDef(), ui.getSelectedShipState(), false);
                state.player.hp = Math.min(state.player.maxHp, state.player.hp + 1);
            }
            screenFlashAlpha = 0.16;
            ui.showBanner(
                `AŞAMA ${clearedStage} TEMİZLENDİ (+${stageBonus} ◈)`,
                `AŞAMA ${nextStage} BAŞLIYOR • [⚙ HANGAR]`,
                2600
            );
        }
    });

    window.addEventListener("resize", () => {
        syncArenaDimensions();
        setTimeout(syncArenaDimensions, 230);
    }, { passive: true });
    window.addEventListener("orientationchange", () => setTimeout(syncArenaDimensions, 150), { passive: true });
    syncArenaDimensions();

    function startMatch(startStage = 1) {
        CFG.IS_MOBILE_LAYOUT = ui.resolveIsMobileLayout();
        state.player = new ENT.Player(ui.getSelectedShipDef(), ui.getSelectedShipState());
        state.playerProjectiles = [];
        state.enemyProjectiles = [];
        state.shockwaves = [];
        state.asteroids = [];
        state.enemies = [];
        state.boss = null;
        state.pickups = [];
        state.particles = [];
        state.floatingTexts = [];
        state.score = 0;
        state.sessionCoins = 0;
        state.screenShake = 0;
        screenFlashAlpha = 0.22;

        resetMovementInputs();
        waves.reset(startStage);
        mode = "playing";
        ui.showScreen("playing");
    }

    function openHangar() {
        if (mode === "hangar") return;
        previousModeBeforeHangar = mode;
        mode = "hangar";
        resetMovementInputs();
        ui.showScreen("hangar");
    }

    function closeHangar() {
        if (mode !== "hangar") return;
        const target = previousModeBeforeHangar === "paused" ? "playing" : previousModeBeforeHangar;
        mode = target;
        ui.showScreen(target);
    }

    function togglePause() {
        if (mode === "playing") {
            mode = "paused";
            resetMovementInputs();
            ui.showBanner("OYUN DURAKLATILDI", "DEVAM ETMEK İÇİN DOKUNUN VEYA [P]", 60000);
        } else if (mode === "paused") {
            mode = "playing";
            ui.hideBanner();
        }
    }

    function resetMovementInputs() {
        input.up = false;
        input.down = false;
        input.left = false;
        input.right = false;
        input.shoot = false;
        input.joyX = 0;
        input.joyY = 0;
        input.touchDraggingArena = false;
        input.touchFireBtn = false;
        input.touchDeltaX = 0;
        input.touchDeltaY = 0;
        input.mouseDown = false;

        const knob = document.getElementById("joystick-knob");
        if (knob) knob.style.transform = "translate3d(0, 0, 0)";
        const fireBtn = document.getElementById("btn-touch-fire");
        if (fireBtn) fireBtn.classList.remove("pressed");
    }

    function triggerPlayerSpecial() {
        if (mode !== "playing" || !state.player) return;
        const used = state.player.tryUniqueSpecial(state, (effectType, blastDamage) => {
            if (effectType === "emp_blast") {
                screenFlashAlpha = 0.28;
                state.screenShake = 0.26;
                const targets = [...state.asteroids, ...state.enemies];
                if (state.boss && !state.boss.dead) targets.push(state.boss);
                for (let i = 0; i < targets.length; i++) {
                    damageTarget(targets[i], blastDamage);
                }
            }
        });
        if (used) {
            screenFlashAlpha = Math.max(screenFlashAlpha, 0.12);
        }
    }

    // =========================================================================
    // 1. MOBİL ÇOKLU DOKUNMATİK KONTROLLER (Sanal Joystick + Sürükle + Tuşlar)
    // =========================================================================
    (function setupMobileControls() {
        const joyZone = document.getElementById("joystick-zone");
        const joyBase = document.getElementById("joystick-base");
        const joyKnob = document.getElementById("joystick-knob");
        const fireBtn = document.getElementById("btn-touch-fire");
        const specBtn = document.getElementById("btn-touch-special");
        const centerBanner = document.getElementById("center-banner");

        // Duraklatılmış oyunda ekrana/banner'a dokunarak devam edebilme
        centerBanner.addEventListener("pointerdown", () => {
            if (mode === "paused") togglePause();
        });

        // A) Sanal Analog Joystick (Pointer Events ile hem mobil dokunuş hem fare testi destekli!)
        let joyPointerId = null;
        const maxJoyRadius = 32;

        function updateJoystickFromPoint(clientX, clientY) {
            const rect = joyBase.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            let dx = clientX - cx;
            let dy = clientY - cy;
            const dist = Math.hypot(dx, dy);
            if (dist > maxJoyRadius) {
                dx = (dx / dist) * maxJoyRadius;
                dy = (dy / dist) * maxJoyRadius;
            }
            joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            // Hafif ölü bölge (deadzone)
            input.joyX = Math.abs(dx) < 4 ? 0 : dx / maxJoyRadius;
            input.joyY = Math.abs(dy) < 4 ? 0 : dy / maxJoyRadius;
        }

        joyZone.addEventListener("pointerdown", (e) => {
            if (mode === "paused") {
                togglePause();
                return;
            }
            if (mode !== "playing") return;
            e.preventDefault();
            e.stopPropagation();
            joyPointerId = e.pointerId;
            joyZone.setPointerCapture(e.pointerId);
            joyBase.classList.add("active");
            updateJoystickFromPoint(e.clientX, e.clientY);
        });

        joyZone.addEventListener("pointermove", (e) => {
            if (e.pointerId !== joyPointerId) return;
            e.preventDefault();
            updateJoystickFromPoint(e.clientX, e.clientY);
        });

        function releaseJoystick(e) {
            if (e.pointerId !== joyPointerId) return;
            joyPointerId = null;
            input.joyX = 0;
            input.joyY = 0;
            joyBase.classList.remove("active");
            joyKnob.style.transform = "translate3d(0, 0, 0)";
        }

        joyZone.addEventListener("pointerup", releaseJoystick);
        joyZone.addEventListener("pointercancel", releaseJoystick);

        // B) Sağ Başparmak ATEŞ Butonu (Basılı Tutarken Seri Ateş)
        let firePointerId = null;
        fireBtn.addEventListener("pointerdown", (e) => {
            if (mode === "paused") {
                togglePause();
                return;
            }
            if (mode !== "playing") return;
            e.preventDefault();
            e.stopPropagation();
            firePointerId = e.pointerId;
            fireBtn.setPointerCapture(e.pointerId);
            fireBtn.classList.add("pressed");
            input.touchFireBtn = true;
        });

        function releaseFireBtn(e) {
            if (e.pointerId !== firePointerId) return;
            firePointerId = null;
            input.touchFireBtn = false;
            fireBtn.classList.remove("pressed");
        }
        fireBtn.addEventListener("pointerup", releaseFireBtn);
        fireBtn.addEventListener("pointercancel", releaseFireBtn);

        // C) Sağ Başparmak [Q] ÖZEL YETENEK Butonu
        specBtn.addEventListener("pointerdown", (e) => {
            if (mode !== "playing") return;
            e.preventDefault();
            e.stopPropagation();
            specBtn.classList.add("pressed");
            triggerPlayerSpecial();
            setTimeout(() => specBtn.classList.remove("pressed"), 140);
        });

        // D) Doğrudan Oyun Sahnesinde Dokun & Sürükle (Space Shooter Tarzı Tek Parmak Kontrolü!)
        let arenaPointerId = null;
        let lastArenaX = 0;
        let lastArenaY = 0;

        canvas.addEventListener("pointerdown", (e) => {
            if (mode === "paused") {
                togglePause();
                return;
            }
            if (mode !== "playing") return;

            // Masaüstü farede "Sadece WASD" seçiliyse yanlışlıkla tıklama sürüklemesin; dokunmatik (touch) ise her zaman çalışsın!
            if (e.pointerType === "mouse" && ui.save.settings.control !== "hybrid" && ui.save.settings.touchPad === "off") {
                return;
            }

            e.preventDefault();
            arenaPointerId = e.pointerId;
            canvas.setPointerCapture(e.pointerId);
            lastArenaX = e.clientX;
            lastArenaY = e.clientY;
            input.touchDraggingArena = true;
        });

        canvas.addEventListener("pointermove", (e) => {
            if (e.pointerId === arenaPointerId && mode === "playing") {
                e.preventDefault();
                const rect = canvas.getBoundingClientRect();
                const scaleX = CFG.WIDTH / Math.max(1, rect.width);
                const scaleY = CFG.HEIGHT / Math.max(1, rect.height);
                // 1.15x ergonomi çarpanı: Başparmağı az kaydırarak tüm ekrana yetişmeyi kolaylaştırır
                const sens = e.pointerType === "touch" ? 1.18 : 1.0;
                input.touchDeltaX += (e.clientX - lastArenaX) * scaleX * sens;
                input.touchDeltaY += (e.clientY - lastArenaY) * scaleY * sens;
                lastArenaX = e.clientX;
                lastArenaY = e.clientY;
                return;
            }

            if (e.pointerType === "mouse" && ui.save.settings.control === "hybrid") {
                const rect = canvas.getBoundingClientRect();
                input.mouseX = ((e.clientX - rect.left) / rect.width) * CFG.WIDTH;
                input.mouseY = ((e.clientY - rect.top) / rect.height) * CFG.HEIGHT;
                input.mouseActive = true;
            }
        });

        function releaseArenaDrag(e) {
            if (e.pointerId !== arenaPointerId) return;
            arenaPointerId = null;
            input.touchDraggingArena = false;
        }
        canvas.addEventListener("pointerup", releaseArenaDrag);
        canvas.addEventListener("pointercancel", releaseArenaDrag);
    })();

    // =========================================================================
    // 2. KLAVYE KONTROLLERİ (PC: WASD + Space + Tab + Q + E + P)
    // =========================================================================
    window.addEventListener("keydown", (e) => {
        if (e.code === "Tab") {
            e.preventDefault();
            if (mode === "hangar") {
                closeHangar();
            } else if (mode === "playing" || mode === "paused" || mode === "menu" || mode === "gameover") {
                openHangar();
            }
            return;
        }

        if (e.code === "Escape") {
            if (mode === "hangar") {
                closeHangar();
                return;
            }
            if (mode === "playing" || mode === "paused") {
                togglePause();
                return;
            }
        }

        if (e.code === "KeyP") {
            togglePause();
            return;
        }

        if (e.code === "KeyE") {
            const isAuto = ui.toggleAutoFire();
            if (mode === "playing" && state.player) {
                state.floatingTexts.push(
                    new ENT.FloatingText(state.player.x, state.player.y - 28, isAuto ? "OTO-ATEŞ: AÇIK" : "OTO-ATEŞ: KAPALI")
                );
            }
            return;
        }

        if (e.code === "KeyW" || e.code === "ArrowUp") input.up = true;
        if (e.code === "KeyS" || e.code === "ArrowDown") input.down = true;
        if (e.code === "KeyA" || e.code === "ArrowLeft") input.left = true;
        if (e.code === "KeyD" || e.code === "ArrowRight") input.right = true;

        if (e.code === "Space") {
            e.preventDefault();
            input.shoot = true;
        }

        if (e.code === "KeyQ") {
            triggerPlayerSpecial();
        }
    });

    window.addEventListener("keyup", (e) => {
        if (e.code === "KeyW" || e.code === "ArrowUp") input.up = false;
        if (e.code === "KeyS" || e.code === "ArrowDown") input.down = false;
        if (e.code === "KeyA" || e.code === "ArrowLeft") input.left = false;
        if (e.code === "KeyD" || e.code === "ArrowRight") input.right = false;
        if (e.code === "Space") input.shoot = false;
    });

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    function damageTarget(target, dmgAmount) {
        if (target.dead) return;
        target.hp -= dmgAmount;
        target.flashTimer = 0.08;

        if (target.hp <= 0) {
            target.dead = true;
            const isBoss = target === state.boss;

            if (target instanceof ENT.Asteroid && target.tier > 1) {
                const scale = waves.getDifficultyScale();
                for (let s = 0; s < 2; s++) {
                    const child = new ENT.Asteroid(
                        target.x + (s === 0 ? -10 : 10),
                        target.y,
                        target.tier - 1,
                        scale
                    );
                    child.vx = (s === 0 ? -1 : 1) * (55 + Math.random() * 45);
                    state.asteroids.push(child);
                }
            }

            handleTargetDestroyed(target, isBoss);
            if (isBoss) state.boss = null;
        } else {
            window.SFX.hit();
        }
    }

    function handleTargetDestroyed(target, isBoss = false) {
        state.score += target.scoreValue || 100;
        if (state.score > ui.save.highScore) {
            ui.save.highScore = state.score;
        }

        const leveledUp = ui.addCoinsAndShipXp(0, target.xpValue || 10);
        if (leveledUp && state.player) {
            const sState = ui.getSelectedShipState();
            state.player.applyShipAndStats(ui.getSelectedShipDef(), sState, false);
            ui.showBanner(
                `${state.player.shipDef.name} SV. ${sState.level} OLDU!`,
                "YENİ MODİFİKASYON AÇILDI [⚙ HANGAR]",
                2400
            );
        }

        if (isBoss) {
            const pieces = 14;
            const eachVal = Math.max(5, Math.round(target.coinValue / pieces));
            for (let i = 0; i < pieces; i++) {
                state.pickups.push(
                    new ENT.Pickup(
                        target.x + (Math.random() - 0.5) * 90,
                        target.y + (Math.random() - 0.5) * 45,
                        "coin",
                        eachVal
                    )
                );
            }
            ENT.spawnRetroExplosion(state.particles, target.x, target.y, 2.4);
            state.shockwaves.push(new ENT.ShockwaveRing(target.x, target.y, 190, 0.5));
            window.SFX.explosionBig();
            state.screenShake = 0.35;
        } else {
            const coinDrops = target.coinValue >= 10 ? 2 : 1;
            const valEach = Math.max(1, Math.round(target.coinValue / coinDrops));
            for (let i = 0; i < coinDrops; i++) {
                state.pickups.push(new ENT.Pickup(target.x, target.y, "coin", valEach));
            }

            if (Math.random() < 0.10) {
                const roll = Math.random();
                const dropKind = roll < 0.36 ? "shield" : roll < 0.72 ? "overdrive" : "repair";
                state.pickups.push(new ENT.Pickup(target.x, target.y, dropKind, 1));
            }

            ENT.spawnRetroExplosion(state.particles, target.x, target.y, 1.0);
            window.SFX.explosionSmall();
        }
    }

    function damagePlayer() {
        const tookRealDamage = state.player.takeDamage();
        if (tookRealDamage) {
            state.screenShake = 0.24;
            screenFlashAlpha = 0.22;
            ENT.spawnRetroExplosion(state.particles, state.player.x, state.player.y, 1.2);
            if (state.player.hp <= 0) {
                mode = "gameover";
                resetMovementInputs();
                ui.persist();
                ui.showGameOver(waves.stage, waves.wave, state.score, state.sessionCoins);
            }
        }
    }

    function updatePlaying(dt) {
        const p = state.player;
        if (!p) return;

        if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt);

        p.update(dt, input, ui.save.settings.control, state);

        // Mobilde sahnede parmağı sürüklerken veya ATEŞ butonuna basarken otomatik ateş eder!
        const wantsToShoot =
            input.shoot ||
            input.touchFireBtn ||
            input.touchDraggingArena ||
            ui.save.settings.autoFire;

        if (wantsToShoot) {
            p.tryShoot(state.playerProjectiles, state.particles);
        }

        waves.update(dt, state);

        const homingTargets = [...state.enemies, ...state.asteroids];
        if (state.boss && !state.boss.dead) homingTargets.push(state.boss);

        for (let i = 0; i < state.playerProjectiles.length; i++) {
            state.playerProjectiles[i].update(dt, homingTargets);
        }
        for (let i = 0; i < state.enemyProjectiles.length; i++) {
            state.enemyProjectiles[i].update(dt, null);
        }
        for (let i = 0; i < state.shockwaves.length; i++) {
            state.shockwaves[i].update(dt);
        }
        for (let i = 0; i < state.asteroids.length; i++) {
            state.asteroids[i].update(dt);
        }
        for (let i = 0; i < state.enemies.length; i++) {
            state.enemies[i].update(dt, waves.gridOffsetX, waves.gridOffsetY, state.enemyProjectiles, p, waves.stage);
        }

        if (state.boss && !state.boss.dead) {
            state.boss.update(dt, state.enemyProjectiles, p, (bx, by) => {
                if (state.enemies.length < 4) {
                    state.enemies.push(
                        new ENT.FormationEnemy({
                            type: "invaderB",
                            gridX: clampX(bx + (Math.random() - 0.5) * 160),
                            gridY: by + 65,
                            startX: bx,
                            startY: by,
                            hp: 18 + waves.stage * 6,
                            fireRate: 0.35,
                            coinValue: 6,
                            xpValue: 10,
                            scoreValue: 80
                        })
                    );
                }
            });
        }

        for (let i = 0; i < state.pickups.length; i++) state.pickups[i].update(dt, p);
        for (let i = 0; i < state.particles.length; i++) state.particles[i].update(dt);
        for (let i = 0; i < state.floatingTexts.length; i++) state.floatingTexts[i].update(dt);

        const allEnemies = [...state.asteroids, ...state.enemies];
        if (state.boss && !state.boss.dead) allEnemies.push(state.boss);

        if (p.beamTimer > 0) {
            p.beamTickTimer -= dt;
            if (p.beamTickTimer <= 0) {
                p.beamTickTimer = 0.085;
                const beamDmg = Math.max(8, Math.round(p.damage * 0.55));
                for (let i = 0; i < allEnemies.length; i++) {
                    const t = allEnemies[i];
                    if (!t.dead && t.y < p.y && Math.abs(t.x - p.x) <= 26 + t.radius) {
                        ENT.spawnImpactSparks(state.particles, t.x, Math.min(t.y + t.radius, p.y - 20));
                        damageTarget(t, beamDmg);
                    }
                }
            }
        }

        for (let i = 0; i < state.playerProjectiles.length; i++) {
            const proj = state.playerProjectiles[i];
            if (proj.dead) continue;
            for (let j = 0; j < allEnemies.length; j++) {
                const target = allEnemies[j];
                if (target.dead || proj.hitIds.has(target.id)) continue;
                const d = Math.hypot(proj.x - target.x, proj.y - target.y);
                if (d <= proj.radius + target.radius) {
                    proj.hitIds.add(target.id);
                    ENT.spawnImpactSparks(state.particles, proj.x, proj.y);

                    if (proj.aoeRadius > 0) {
                        proj.dead = true;
                        state.shockwaves.push(new ENT.ShockwaveRing(proj.x, proj.y, proj.aoeRadius, 0.4));
                        ENT.spawnRetroExplosion(state.particles, proj.x, proj.y, 1.6);
                        window.SFX.explosionBig();
                        state.screenShake = Math.max(state.screenShake, 0.2);

                        damageTarget(target, proj.damage);
                        const splashDmg = Math.round(proj.damage * 0.72);
                        for (let k = 0; k < allEnemies.length; k++) {
                            const other = allEnemies[k];
                            if (other !== target && !other.dead) {
                                if (Math.hypot(other.x - proj.x, other.y - proj.y) <= proj.aoeRadius + other.radius) {
                                    damageTarget(other, splashDmg);
                                }
                            }
                        }
                        break;
                    } else {
                        if (proj.pierce > 0) {
                            proj.pierce--;
                        } else {
                            proj.dead = true;
                        }
                        damageTarget(target, proj.damage);
                        if (proj.dead) break;
                    }
                }
            }
        }

        for (let i = 0; i < state.enemyProjectiles.length; i++) {
            const eb = state.enemyProjectiles[i];
            if (eb.dead) continue;
            if (Math.hypot(eb.x - p.x, eb.y - p.y) <= eb.radius + p.hitboxRadius) {
                eb.dead = true;
                damagePlayer();
                if (mode !== "playing") return;
            }
        }

        for (let i = 0; i < allEnemies.length; i++) {
            const hazard = allEnemies[i];
            if (hazard.dead) continue;
            if (Math.hypot(hazard.x - p.x, hazard.y - p.y) <= hazard.radius * 0.8 + p.hitboxRadius) {
                if (hazard !== state.boss) {
                    hazard.dead = true;
                    ENT.spawnRetroExplosion(state.particles, hazard.x, hazard.y, 0.9);
                }
                damagePlayer();
                if (mode !== "playing") return;
            }
        }

        for (let i = 0; i < state.pickups.length; i++) {
            const pk = state.pickups[i];
            if (pk.dead) continue;
            if (Math.hypot(pk.x - p.x, pk.y - p.y) <= pk.radius + p.hitboxRadius + 8) {
                pk.dead = true;
                if (pk.kind === "coin") {
                    state.sessionCoins += pk.value;
                    ui.addCoinsAndShipXp(pk.value, 0);
                    window.SFX.coin();
                    state.floatingTexts.push(
                        new ENT.FloatingText(pk.x, pk.y - 8, `+${pk.value} ◈`, CFG.PALETTE.COIN)
                    );
                } else if (pk.kind === "shield") {
                    p.shieldTimer = 9.0;
                    window.SFX.powerup();
                    state.shockwaves.push(new ENT.ShockwaveRing(p.x, p.y, 75, 0.25));
                    state.floatingTexts.push(
                        new ENT.FloatingText(p.x, p.y - 24, "KALKAN AKTİF!", CFG.PALETTE.POWER_SHIELD)
                    );
                } else if (pk.kind === "overdrive") {
                    p.overdriveTimer = 7.5;
                    window.SFX.powerup();
                    state.shockwaves.push(new ENT.ShockwaveRing(p.x, p.y, 75, 0.25));
                    state.floatingTexts.push(
                        new ENT.FloatingText(p.x, p.y - 24, "2X ATIŞ HIZI!", CFG.PALETTE.POWER_OVERDRIVE)
                    );
                } else if (pk.kind === "repair") {
                    p.hp = Math.min(p.maxHp, p.hp + 1);
                    window.SFX.powerup();
                    state.shockwaves.push(new ENT.ShockwaveRing(p.x, p.y, 75, 0.25));
                    state.floatingTexts.push(
                        new ENT.FloatingText(p.x, p.y - 24, "+1 ZIRH TAMİRİ!", CFG.PALETTE.POWER_REPAIR)
                    );
                }
            }
        }

        compactAlive(state.playerProjectiles);
        compactAlive(state.enemyProjectiles);
        compactAlive(state.shockwaves);
        compactAlive(state.asteroids);
        compactAlive(state.enemies);
        compactAlive(state.pickups);
        compactAlive(state.particles);
        compactAlive(state.floatingTexts);

        ui.updateHud(p, waves.stage, waves.wave, state.score, state.boss);
    }

    function compactAlive(arr) {
        let writeIdx = 0;
        for (let i = 0; i < arr.length; i++) {
            if (!arr[i].dead) {
                arr[writeIdx++] = arr[i];
            }
        }
        arr.length = writeIdx;
    }

    function clampX(x) {
        return Math.max(46, Math.min(CFG.WIDTH - 46, x));
    }

    function render() {
        const glowCfg = CFG.GLOW_MODES[ui.save.settings.glow] || CFG.GLOW_MODES.balanced;

        ctx.fillStyle = CFG.PALETTE.BG;
        ctx.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);

        ctx.save();
        if (state.screenShake > 0 && mode === "playing") {
            const mag = state.screenShake * 14;
            ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
        }

        starfield.draw(ctx);

        if (mode !== "menu" && state.player) {
            for (let i = 0; i < state.pickups.length; i++) state.pickups[i].draw(ctx, glowCfg);
            for (let i = 0; i < state.asteroids.length; i++) state.asteroids[i].draw(ctx);
            for (let i = 0; i < state.enemies.length; i++) state.enemies[i].draw(ctx, waves.animFrame);
            if (state.boss && !state.boss.dead) state.boss.draw(ctx, glowCfg);

            for (let i = 0; i < state.shockwaves.length; i++) state.shockwaves[i].draw(ctx);
            for (let i = 0; i < state.playerProjectiles.length; i++) state.playerProjectiles[i].draw(ctx, glowCfg);
            for (let i = 0; i < state.enemyProjectiles.length; i++) state.enemyProjectiles[i].draw(ctx, glowCfg);

            state.player.draw(ctx, glowCfg);

            for (let i = 0; i < state.particles.length; i++) state.particles[i].draw(ctx);
            for (let i = 0; i < state.floatingTexts.length; i++) state.floatingTexts[i].draw(ctx);
        }

        if (screenFlashAlpha > 0.005) {
            ctx.fillStyle = `rgba(235, 235, 245, ${screenFlashAlpha.toFixed(3)})`;
            ctx.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
        }

        ctx.restore();
    }

    let lastTime = performance.now();
    function gameLoop(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (screenFlashAlpha > 0) {
            screenFlashAlpha = Math.max(0, screenFlashAlpha - dt * 1.4);
        }

        starfield.update(dt, mode === "playing" ? 1 : 0.35);

        if (mode === "playing") {
            updatePlaying(dt);
        }

        render();
        requestAnimationFrame(gameLoop);
    }

    ui.showScreen("menu");
    requestAnimationFrame(gameLoop);
})();
