/* ==========================================================================
   ui.js — Bağımsız SİHA Seviyeleri, Akıcı Geçişler, Animasyonlu Kartlar & Kaydırma Çubuğu
   ========================================================================== */

(function () {
    const CFG = window.GAME_CONFIG;

    function createDefaultSave() {
        const shipStates = {};
        for (const ship of CFG.SHIPS) {
            shipStates[ship.id] = CFG.createDefaultShipState(ship);
        }
        return {
            coins: 0,
            highScore: 0,
            highestStage: 1,
            selectedShip: "tb2",
            ownedShips: ["tb2"],
            shipStates,
            settings: {
                glow: "balanced",
                layoutMode: "auto", // "auto": Cihazı & ekran boyutunu otomatik algılar (PC Geniş <-> Mobil Dikey)
                control: "wasd",
                sound: true,
                autoFire: false
            }
        };
    }

    class UIManager {
        constructor(callbacks) {
            this.cb = callbacks;
            this.save = this.loadSave();
            this.activeHangarTab = "upgrades";
            this.bannerTimeout = null;
            this.currentScreen = "menu";

            this.cacheDom();
            this.bindEvents();
            this.initCustomScrollbar();
            this.applySettingsToDom();
            this.renderMenuPreview();
            this.updateMenuSummary();
        }

        loadSave() {
            try {
                const def = createDefaultSave();
                let raw = localStorage.getItem(CFG.SAVE_KEY);
                let isLegacy = false;
                if (!raw && CFG.LEGACY_SAVE_KEY) {
                    raw = localStorage.getItem(CFG.LEGACY_SAVE_KEY);
                    isLegacy = !!raw;
                }
                if (!raw) return def;

                const parsed = JSON.parse(raw);
                const merged = {
                    ...def,
                    ...parsed,
                    settings: { ...def.settings, ...(parsed.settings || {}) },
                    shipStates: { ...def.shipStates }
                };

                if (isLegacy) {
                    // Eski kayıttaki ilerlemeyi başlangıç uçağına (veya o an seçili uçağa) aktar, diğer SİHA'ları Sv. 1 bırak!
                    const activeId = parsed.selectedShip || "tb2";
                    merged.shipStates[activeId] = {
                        level: parsed.level || 1,
                        xp: parsed.xp || 0,
                        upgrades: { ...def.shipStates[activeId].upgrades, ...(parsed.upgrades || {}) }
                    };
                } else if (parsed.shipStates) {
                    for (const ship of CFG.SHIPS) {
                        if (parsed.shipStates[ship.id]) {
                            merged.shipStates[ship.id] = {
                                ...def.shipStates[ship.id],
                                ...parsed.shipStates[ship.id],
                                upgrades: {
                                    ...def.shipStates[ship.id].upgrades,
                                    ...(parsed.shipStates[ship.id].upgrades || {})
                                }
                            };
                        }
                    }
                }
                return merged;
            } catch (_) {
                return createDefaultSave();
            }
        }

        persist() {
            try {
                localStorage.setItem(CFG.SAVE_KEY, JSON.stringify(this.save));
            } catch (_) {}
            this.updateMenuSummary();
        }

        resetSave() {
            try {
                localStorage.removeItem(CFG.SAVE_KEY);
                if (CFG.LEGACY_SAVE_KEY) localStorage.removeItem(CFG.LEGACY_SAVE_KEY);
            } catch (_) {}
            this.save = createDefaultSave();
            this.persist();
            this.applySettingsToDom();
            this.renderMenuPreview();
            this.renderHangar(true);
        }

        getSelectedShipDef() {
            return CFG.SHIPS.find((s) => s.id === this.save.selectedShip) || CFG.SHIPS[0];
        }

        getShipState(shipId) {
            if (!this.save.shipStates[shipId]) {
                const def = CFG.SHIPS.find((s) => s.id === shipId) || CFG.SHIPS[0];
                this.save.shipStates[shipId] = CFG.createDefaultShipState(def);
            }
            return this.save.shipStates[shipId];
        }

        getSelectedShipState() {
            return this.getShipState(this.save.selectedShip);
        }

        // Yeni SİHA satın alma kilitlerinde filodaki en yüksek uçak seviyesini baz alır
        getMaxFleetLevel() {
            let maxLvl = 1;
            for (const id of this.save.ownedShips) {
                const st = this.getShipState(id);
                if (st.level > maxLvl) maxLvl = st.level;
            }
            return maxLvl;
        }

        cacheDom() {
            this.el = {
                hudTop: document.getElementById("hud-top"),
                hudBottom: document.getElementById("hud-bottom"),
                hudStage: document.getElementById("hud-stage"),
                hudLevel: document.getElementById("hud-level"),
                hudXpText: document.getElementById("hud-xp-text"),
                hudXpFill: document.getElementById("hud-xp-fill"),
                hudCoins: document.getElementById("hud-coins"),
                hudScore: document.getElementById("hud-score"),
                hudLives: document.getElementById("hud-lives-icons"),
                hudShipName: document.getElementById("hud-ship-name"),
                hudSpecialLabel: document.getElementById("hud-special-label"),
                hudSpecialState: document.getElementById("hud-special-state"),
                hudPcSpecialLabel: document.getElementById("hud-pc-special-label"),
                hudPcSpecialState: document.getElementById("hud-pc-special-state"),
                powerupIndicators: document.getElementById("powerup-indicators"),
                hangarBadge: document.getElementById("hangar-badge"),
                screenWipe: document.getElementById("screen-wipe"),

                bossHud: document.getElementById("boss-hud"),
                bossName: document.getElementById("boss-name"),
                bossHpFill: document.getElementById("boss-hp-fill"),

                banner: document.getElementById("center-banner"),
                bannerSub: document.getElementById("banner-subtitle"),
                bannerMain: document.getElementById("banner-title"),

                menuScreen: document.getElementById("menu-screen"),
                hangarScreen: document.getElementById("hangar-screen"),
                gameoverScreen: document.getElementById("gameover-screen"),

                previewCanvas: document.getElementById("preview-canvas"),
                previewLabel: document.getElementById("preview-ship-label"),
                previewSpecial: document.getElementById("preview-special-label"),
                menuSaveSummary: document.getElementById("menu-save-summary"),

                hangarLevel: document.getElementById("hangar-level"),
                hangarCoins: document.getElementById("hangar-coins"),
                activeShipBanner: document.getElementById("active-ship-banner"),
                upgradesGrid: document.getElementById("upgrades-grid"),
                fleetGrid: document.getElementById("fleet-grid"),
                tabUpgrades: document.getElementById("tab-upgrades"),
                tabFleet: document.getElementById("tab-fleet"),

                scrollViewport: document.getElementById("hangar-scroll-viewport"),
                scrollRail: document.getElementById("custom-scrollbar"),
                scrollTrack: document.getElementById("scroll-track"),
                scrollThumb: document.getElementById("scroll-thumb"),
                scrollArrowUp: document.getElementById("scroll-arrow-up"),
                scrollArrowDown: document.getElementById("scroll-arrow-down"),

                btnToggleAutofire: document.getElementById("btn-toggle-autofire"),
                btnStripAutofire: document.getElementById("btn-strip-autofire"),
                btnTouchSpecial: document.getElementById("btn-touch-special"),
                btnCycleGlow: document.getElementById("btn-cycle-glow"),

                goStage: document.getElementById("go-stage"),
                goScore: document.getElementById("go-score"),
                goCoins: document.getElementById("go-coins"),
                goLevel: document.getElementById("go-level")
            };
        }

        bindEvents() {
            document.getElementById("btn-start-game").addEventListener("click", () => {
                this.cb.onStartGame(this.save.highestStage || 1);
            });

            document.getElementById("btn-menu-hangar").addEventListener("click", () => {
                this.cb.onOpenHangar();
            });

            document.getElementById("btn-open-hangar").addEventListener("click", () => {
                this.cb.onOpenHangar();
            });

            document.getElementById("btn-top-hangar").addEventListener("click", () => {
                this.cb.onOpenHangar();
            });

            document.getElementById("btn-top-pause").addEventListener("click", () => {
                if (this.cb.onTogglePause) this.cb.onTogglePause();
            });

            this.el.btnStripAutofire.addEventListener("click", () => {
                this.toggleAutoFire();
            });

            const pcSpecBtn = document.getElementById("btn-pc-special");
            if (pcSpecBtn) {
                pcSpecBtn.addEventListener("click", () => {
                    this.cb.onSpecialClick();
                });
            }

            document.getElementById("btn-close-hangar").addEventListener("click", () => {
                this.cb.onResumeFromHangar();
            });

            document.getElementById("btn-hangar-menu").addEventListener("click", () => {
                this.cb.onReturnMenu();
            });

            document.getElementById("btn-reset-save").addEventListener("click", () => {
                if (confirm("Tüm bütçe, SİHA seviyeleri ve açılan araçları sıfırlamak istediğinize emin misiniz?")) {
                    this.resetSave();
                }
            });

            // Hangar Sekmeleri (Akıcı geçiş + kart giriş animasyonu)
            document.querySelectorAll(".h-tab").forEach((btn) => {
                btn.addEventListener("click", () => {
                    if (this.activeHangarTab === btn.dataset.tab) return;
                    this.activeHangarTab = btn.dataset.tab;
                    document.querySelectorAll(".h-tab").forEach((b) => b.classList.toggle("active", b === btn));
                    this.el.tabUpgrades.classList.toggle("hidden", this.activeHangarTab !== "upgrades");
                    this.el.tabFleet.classList.toggle("hidden", this.activeHangarTab !== "fleet");
                    this.el.scrollViewport.scrollTop = 0;
                    this.renderHangar(true);
                });
            });

            document.querySelectorAll("#glow-selector .seg-btn").forEach((btn) => {
                btn.addEventListener("click", () => {
                    this.save.settings.glow = btn.dataset.glowVal;
                    this.applySettingsToDom();
                    this.persist();
                });
            });

            document.querySelectorAll("#layout-selector .seg-btn").forEach((btn) => {
                btn.addEventListener("click", () => {
                    this.save.settings.layoutMode = btn.dataset.layoutVal;
                    this.applySettingsToDom();
                    this.persist();
                    if (this.cb.onLayoutChanged) this.cb.onLayoutChanged();
                });
            });

            document.querySelectorAll("#control-selector .seg-btn").forEach((btn) => {
                btn.addEventListener("click", () => {
                    this.save.settings.control = btn.dataset.ctrlVal;
                    this.applySettingsToDom();
                    this.persist();
                });
            });

            document.querySelectorAll("#sound-selector .seg-btn").forEach((btn) => {
                btn.addEventListener("click", () => {
                    this.save.settings.sound = btn.dataset.sndVal === "on";
                    this.applySettingsToDom();
                    this.persist();
                });
            });

            this.el.btnToggleAutofire.addEventListener("click", () => {
                this.toggleAutoFire();
            });

            this.el.btnCycleGlow.addEventListener("click", () => {
                const order = ["off", "low", "balanced"];
                const next = order[(order.indexOf(this.save.settings.glow) + 1) % order.length];
                this.save.settings.glow = next;
                this.applySettingsToDom();
                this.persist();
            });

            document.getElementById("btn-go-hangar").addEventListener("click", () => {
                this.cb.onOpenHangar();
            });
            document.getElementById("btn-restart-stage").addEventListener("click", () => {
                this.cb.onRestartStage(false);
            });
            document.getElementById("btn-restart-beginning").addEventListener("click", () => {
                this.cb.onRestartStage(true);
            });
        }

        // ÖZEL ANİMASYONLU DİKEY İNDİRME ÇUBUĞU (GPU translate3d ile yağ gibi kayar)
        initCustomScrollbar() {
            const vp = this.el.scrollViewport;
            const track = this.el.scrollTrack;
            const thumb = this.el.scrollThumb;
            const rail = this.el.scrollRail;

            const syncThumb = () => {
                const scrollH = vp.scrollHeight;
                const clientH = vp.clientHeight;
                const trackH = track.clientHeight;

                if (scrollH <= clientH + 2 || trackH <= 0) {
                    rail.classList.add("rail-inactive");
                    thumb.style.height = `${trackH}px`;
                    thumb.style.transform = "translate3d(0, 0, 0)";
                    this.el.scrollArrowUp.classList.remove("can-scroll");
                    this.el.scrollArrowDown.classList.remove("can-scroll");
                    return;
                }

                rail.classList.remove("rail-inactive");
                const ratio = clientH / scrollH;
                const thumbH = Math.max(30, Math.round(trackH * ratio));
                const maxScroll = scrollH - clientH;
                const maxTop = trackH - thumbH;
                const progress = Math.min(1, Math.max(0, vp.scrollTop / maxScroll));
                const y = Math.round(progress * maxTop);

                thumb.style.height = `${thumbH}px`;
                thumb.style.transform = `translate3d(0, ${y}px, 0)`;

                this.el.scrollArrowUp.classList.toggle("can-scroll", vp.scrollTop > 4);
                this.el.scrollArrowDown.classList.toggle("can-scroll", vp.scrollTop < maxScroll - 4);
            };

            this.syncScrollbar = syncThumb;
            vp.addEventListener("scroll", syncThumb, { passive: true });
            window.addEventListener("resize", syncThumb, { passive: true });

            this.el.scrollArrowUp.addEventListener("click", () => {
                vp.scrollBy({ top: -150, behavior: "smooth" });
            });
            this.el.scrollArrowDown.addEventListener("click", () => {
                vp.scrollBy({ top: 150, behavior: "smooth" });
            });

            // Ray üzerine tıklama ve sürükleme desteği
            let dragging = false;
            let dragStartY = 0;
            let dragStartScroll = 0;

            thumb.addEventListener("mousedown", (e) => {
                e.preventDefault();
                e.stopPropagation();
                dragging = true;
                dragStartY = e.clientY;
                dragStartScroll = vp.scrollTop;
                rail.classList.add("dragging");
            });

            window.addEventListener("mousemove", (e) => {
                if (!dragging) return;
                const trackH = track.clientHeight;
                const thumbH = thumb.offsetHeight;
                const maxTop = Math.max(1, trackH - thumbH);
                const deltaY = e.clientY - dragStartY;
                const maxScroll = vp.scrollHeight - vp.clientHeight;
                vp.scrollTop = dragStartScroll + (deltaY / maxTop) * maxScroll;
            });

            window.addEventListener("mouseup", () => {
                if (dragging) {
                    dragging = false;
                    rail.classList.remove("dragging");
                }
            });

            track.addEventListener("mousedown", (e) => {
                if (e.target === thumb) return;
                const rect = track.getBoundingClientRect();
                const clickRatio = (e.clientY - rect.top) / rect.height;
                vp.scrollTo({
                    top: clickRatio * (vp.scrollHeight - vp.clientHeight),
                    behavior: "smooth"
                });
            });
        }

        triggerScreenWipe() {
            const w = this.el.screenWipe;
            w.classList.remove("wipe-active");
            void w.offsetWidth;
            w.classList.add("wipe-active");
        }

        toggleAutoFire() {
            this.save.settings.autoFire = !this.save.settings.autoFire;
            this.applySettingsToDom();
            this.persist();
            return this.save.settings.autoFire;
        }

        // Ekran boyutuna ve dokunmatik özelliğine göre PC mi Mobil mi otomatik karar verir
        resolveIsMobileLayout() {
            const pref = this.save.settings.layoutMode || "auto";
            if (pref === "mobile") return true;
            if (pref === "pc") return false;
            const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
            const narrowOrPortrait = window.innerWidth <= 820 || window.innerHeight > window.innerWidth * 1.05;
            return coarse || narrowOrPortrait;
        }

        applySettingsToDom() {
            const s = this.save.settings;
            if (!s.layoutMode) s.layoutMode = "auto";
            const isMob = this.resolveIsMobileLayout();
            document.body.dataset.glow = s.glow;
            document.body.dataset.layout = isMob ? "mobile" : "pc";
            window.GAME_CONFIG.IS_MOBILE_LAYOUT = isMob;
            window.SFX.setEnabled(s.sound);

            document.querySelectorAll("#glow-selector .seg-btn").forEach((b) => {
                b.classList.toggle("active", b.dataset.glowVal === s.glow);
            });
            document.querySelectorAll("#layout-selector .seg-btn").forEach((b) => {
                b.classList.toggle("active", b.dataset.layoutVal === s.layoutMode);
            });
            document.querySelectorAll("#control-selector .seg-btn").forEach((b) => {
                b.classList.toggle("active", b.dataset.ctrlVal === s.control);
            });
            document.querySelectorAll("#sound-selector .seg-btn").forEach((b) => {
                b.classList.toggle("active", (b.dataset.sndVal === "on") === s.sound);
            });

            const autoTxt = `OTO-ATEŞ: ${s.autoFire ? "AÇIK" : "KAPALI"}`;
            this.el.btnToggleAutofire.textContent = autoTxt;
            if (this.el.btnStripAutofire) this.el.btnStripAutofire.textContent = autoTxt;
            const glowInfo = CFG.GLOW_MODES[s.glow] || CFG.GLOW_MODES.balanced;
            this.el.btnCycleGlow.textContent = `IŞIK: ${glowInfo.label}`;
        }

        renderMenuPreview() {
            const ship = this.getSelectedShipDef();
            const st = this.getSelectedShipState();
            const c = this.el.previewCanvas;
            const ctx = c.getContext("2d");
            ctx.clearRect(0, 0, c.width, c.height);

            ctx.strokeStyle = "#191922";
            ctx.lineWidth = 1;
            for (let x = 20; x < c.width; x += 20) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, c.height);
                ctx.stroke();
            }

            const sprite = window.SPRITES.getShipSprite(ship.id, 5);
            ctx.drawImage(
                sprite,
                ((c.width - sprite.width) / 2) | 0,
                ((c.height - sprite.height) / 2) | 0
            );
            this.el.previewLabel.textContent = `AKTİF SİHA: ${ship.name} (UÇAK SV. ${st.level})`;
            this.el.previewSpecial.textContent = `[Q] ÖZEL YETENEK: ${ship.specialName}`;
        }

        updateMenuSummary() {
            const ship = this.getSelectedShipDef();
            const st = this.getSelectedShipState();
            this.el.menuSaveSummary.textContent = `${ship.name}: Sv. ${st.level} | Bütçe: ${this.save.coins} ◈ | Aşama: ${this.save.highestStage}`;
            const startBtn = document.getElementById("btn-start-game");
            if (this.save.highestStage > 1) {
                startBtn.textContent = `▶ GÖREVE BAŞLA (AŞAMA ${this.save.highestStage})`;
            } else {
                startBtn.textContent = "▶ GÖREVE BAŞLA";
            }
        }

        // Yalnızca o an uçulan aktif SİHA XP kazanır ve kendi seviyesini atlar!
        addCoinsAndShipXp(coinsDelta, xpDelta) {
            this.save.coins += coinsDelta;
            const shipState = this.getSelectedShipState();
            shipState.xp += xpDelta;

            let leveledUp = false;
            let needed = CFG.xpForLevel(shipState.level);
            while (shipState.xp >= needed) {
                shipState.xp -= needed;
                shipState.level += 1;
                leveledUp = true;
                needed = CFG.xpForLevel(shipState.level);
            }

            if (leveledUp) {
                window.SFX.levelUp();
            }
            this.persist();
            return leveledUp;
        }

        hasAffordableUpgrade() {
            const st = this.getSelectedShipState();
            for (const u of CFG.UPGRADES) {
                const cur = st.upgrades[u.id] || 0;
                if (cur < u.maxTier) {
                    const req = CFG.getUpgradeRequirements(u, cur);
                    if (st.level >= req.reqLevel && this.save.coins >= req.cost) {
                        return true;
                    }
                }
            }
            const maxFleetLvl = this.getMaxFleetLevel();
            for (const s of CFG.SHIPS) {
                if (!this.save.ownedShips.includes(s.id)) {
                    if (maxFleetLvl >= s.reqFleetLevel && this.save.coins >= s.cost) {
                        return true;
                    }
                }
            }
            return false;
        }

        updateHud(player, stage, wave, score, boss) {
            const st = this.getSelectedShipState();
            this.el.hudStage.textContent = `${stage} - ${wave}`;
            this.el.hudLevel.textContent = `SV. ${st.level}`;
            const needed = CFG.xpForLevel(st.level);
            this.el.hudXpText.textContent = `${st.xp}/${needed}`;
            this.el.hudXpFill.style.transform = `scaleX(${Math.min(1, st.xp / needed).toFixed(3)})`;

            this.el.hudCoins.textContent = `${this.save.coins}`;
            this.el.hudScore.textContent = String(score).padStart(6, "0");
            this.el.hudShipName.textContent = `${player.shipDef.name} • SV.${st.level}`;
            const shortSpec = player.shipDef.specialName.split(" ")[0];
            this.el.hudSpecialLabel.textContent = `[Q] ${shortSpec}`;
            if (this.el.hudPcSpecialLabel) {
                this.el.hudPcSpecialLabel.textContent = `[Q] ${shortSpec}:`;
            }

            let livesHtml = "";
            for (let i = 0; i < player.maxHp; i++) {
                const lostClass = i >= player.hp ? "lost" : "";
                livesHtml += `<span class="life-pip ${lostClass}"></span>`;
            }
            if (this.el.hudLives.innerHTML !== livesHtml) {
                this.el.hudLives.innerHTML = livesHtml;
            }

            if (player.specialCooldown <= 0) {
                this.el.hudSpecialState.textContent = "HAZIR";
                if (this.el.hudPcSpecialState) this.el.hudPcSpecialState.textContent = "HAZIR";
                if (this.el.btnTouchSpecial) this.el.btnTouchSpecial.classList.add("ready-glow");
            } else {
                const cdTxt = `${player.specialCooldown.toFixed(1)}s`;
                this.el.hudSpecialState.textContent = cdTxt;
                if (this.el.hudPcSpecialState) this.el.hudPcSpecialState.textContent = cdTxt;
                if (this.el.btnTouchSpecial) this.el.btnTouchSpecial.classList.remove("ready-glow");
            }

            const pills = [];
            if (this.save.settings.autoFire) pills.push(`<span class="power-pill">OTO-ATEŞ</span>`);
            if (player.barrageTimer > 0) pills.push(`<span class="power-pill pill-overdrive">ROKET YAĞMURU ${Math.ceil(player.barrageTimer)}s</span>`);
            if (player.beamTimer > 0) pills.push(`<span class="power-pill pill-shield">HAYALET IŞIN ${Math.ceil(player.beamTimer)}s</span>`);
            if (player.shieldTimer > 0) pills.push(`<span class="power-pill pill-shield">KALKAN ${Math.ceil(player.shieldTimer)}s</span>`);
            if (player.overdriveTimer > 0 && player.barrageTimer <= 0) pills.push(`<span class="power-pill pill-overdrive">2X HIZ ${Math.ceil(player.overdriveTimer)}s</span>`);
            const pillsHtml = pills.join("");
            if (this.el.powerupIndicators.innerHTML !== pillsHtml) {
                this.el.powerupIndicators.innerHTML = pillsHtml;
            }

            this.el.hangarBadge.classList.toggle("hidden", !this.hasAffordableUpgrade());

            if (boss && !boss.dead) {
                this.el.bossHud.classList.remove("hidden");
                this.el.bossName.textContent = boss.name;
                this.el.bossHpFill.style.transform = `scaleX(${Math.max(0, boss.hp / boss.maxHp).toFixed(3)})`;
            } else {
                this.el.bossHud.classList.add("hidden");
            }
        }

        showBanner(subtitle, title, durationMs = 2100) {
            this.el.bannerSub.textContent = subtitle;
            this.el.bannerMain.textContent = title;
            this.el.banner.classList.add("banner-visible");
            if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
            this.bannerTimeout = setTimeout(() => {
                this.el.banner.classList.remove("banner-visible");
            }, durationMs);
        }

        hideBanner() {
            if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
            this.el.banner.classList.remove("banner-visible");
        }

        showScreen(screenName) {
            if (this.currentScreen !== screenName) {
                this.triggerScreenWipe();
            }
            this.currentScreen = screenName;

            this.el.menuScreen.classList.toggle("is-visible", screenName === "menu");
            this.el.hangarScreen.classList.toggle("is-visible", screenName === "hangar");
            this.el.gameoverScreen.classList.toggle("is-visible", screenName === "gameover");

            this.el.hudTop.classList.toggle("hud-hidden", screenName === "menu");
            this.el.hudBottom.classList.toggle("hud-hidden", screenName !== "playing");

            if (screenName !== "playing") {
                this.hideBanner();
            }

            if (screenName === "menu") {
                this.renderMenuPreview();
                this.updateMenuSummary();
            } else if (screenName === "hangar") {
                this.renderHangar(true);
            }
        }

        renderHangar(animateCards = false, pulsedKey = null) {
            const activeShip = this.getSelectedShipDef();
            const activeState = this.getSelectedShipState();
            const prevScroll = this.el.scrollViewport.scrollTop;

            this.el.hangarLevel.textContent = activeState.level;
            this.el.hangarCoins.textContent = this.save.coins;

            // Seçili SİHA Özel Bilgi & Yetenek Kutusu
            const neededXp = CFG.xpForLevel(activeState.level);
            const xpPct = Math.min(1, activeState.xp / neededXp).toFixed(3);
            this.el.activeShipBanner.innerHTML = `
                <div class="asb-left">
                    <canvas id="asb-canvas" class="ship-mini-canvas" width="64" height="52"></canvas>
                    <div class="asb-info">
                        <span class="asb-title">${activeShip.name} • BAĞIMSIZ UÇAK SV. ${activeState.level}</span>
                        <span class="asb-special">${activeShip.specialDesc}</span>
                    </div>
                </div>
                <div class="asb-xp-box">
                    <div class="asb-xp-row">
                        <span>UÇAK TECRÜBESİ</span>
                        <span>${activeState.xp} / ${neededXp} XP</span>
                    </div>
                    <div class="xp-bar-track">
                        <div class="xp-bar-fill" style="transform: scaleX(${xpPct})"></div>
                    </div>
                </div>
            `;
            const asbCanvas = document.getElementById("asb-canvas");
            if (asbCanvas) {
                const actx = asbCanvas.getContext("2d");
                const spr = window.SPRITES.getShipSprite(activeShip.id, 3);
                actx.drawImage(
                    spr,
                    ((asbCanvas.width - spr.width) / 2) | 0,
                    ((asbCanvas.height - spr.height) / 2) | 0
                );
            }

            // 1. Seçili SİHA Modifikasyon Kartları
            this.el.upgradesGrid.innerHTML = "";
            CFG.UPGRADES.forEach((u, idx) => {
                const curTier = activeState.upgrades[u.id] || 0;
                const isMax = curTier >= u.maxTier;
                const req = CFG.getUpgradeRequirements(u, curTier);
                const levelLocked = !isMax && activeState.level < req.reqLevel;
                const canAfford = !isMax && !levelLocked && this.save.coins >= req.cost;

                const card = document.createElement("div");
                const enterCls = animateCards ? "card-enter" : "";
                const pulseCls = pulsedKey === `up_${u.id}` ? "card-pulse" : "";
                card.className = `upgrade-card ${levelLocked ? "locked-card" : ""} ${enterCls} ${pulseCls}`;
                card.style.setProperty("--stagger", idx);

                let pipsHtml = "";
                for (let i = 0; i < u.maxTier; i++) {
                    pipsHtml += `<span class="u-pip ${i < curTier ? "filled" : ""}"></span>`;
                }

                let reqText = "MAKSİMUM SEVİYE";
                let btnLabel = "TAMAMLANDI";
                if (!isMax) {
                    reqText = levelLocked
                        ? `■ KİLİT: ${activeShip.name} Sv. ${req.reqLevel} Gerekli`
                        : `Uçak Sv. ${req.reqLevel} ✓`;
                    btnLabel = `${req.cost} ◈ GÜÇLENDİR`;
                }

                const titleText = u.id === "special" ? `[Q] ${activeShip.specialName}` : u.name;

                card.innerHTML = `
                    <div class="u-top">
                        <span class="u-title">${titleText}</span>
                        <span class="u-tier">Kademe ${curTier}/${u.maxTier}</span>
                    </div>
                    <p class="u-desc">${u.desc}</p>
                    <div class="u-bars">${pipsHtml}</div>
                    <div class="u-bottom">
                        <span class="u-req">${reqText}</span>
                        <button class="retro-btn small-btn ${canAfford ? "primary-btn" : ""}" ${!canAfford ? "disabled" : ""}>
                            ${btnLabel}
                        </button>
                    </div>
                `;

                if (canAfford) {
                    card.querySelector("button").addEventListener("click", () => {
                        this.save.coins -= req.cost;
                        activeState.upgrades[u.id] = curTier + 1;
                        window.SFX.buy();
                        this.persist();
                        this.cb.onShipOrUpgradeChanged();
                        this.renderHangar(false, `up_${u.id}`);
                    });
                }

                this.el.upgradesGrid.appendChild(card);
            });

            // 2. Türk İHA / SİHA Filosu Kartları (Her SİHA kendi seviyesini ve özel yeteneğini gösterir)
            const maxFleetLvl = this.getMaxFleetLevel();
            this.el.fleetGrid.innerHTML = "";
            CFG.SHIPS.forEach((ship, idx) => {
                const owned = this.save.ownedShips.includes(ship.id);
                const selected = this.save.selectedShip === ship.id;
                const sState = this.getShipState(ship.id);
                const levelLocked = !owned && maxFleetLvl < ship.reqFleetLevel;
                const canBuy = !owned && !levelLocked && this.save.coins >= ship.cost;

                const card = document.createElement("div");
                const enterCls = animateCards ? "card-enter" : "";
                const pulseCls = pulsedKey === `ship_${ship.id}` ? "card-pulse" : "";
                card.className = `upgrade-card ${levelLocked ? "locked-card" : ""} ${selected ? "selected-ship" : ""} ${enterCls} ${pulseCls}`;
                card.style.setProperty("--stagger", idx);

                const statusLabel = owned
                    ? selected
                        ? `AKTİF • SV. ${sState.level}`
                        : `UÇAK SV. ${sState.level}`
                    : `KİLİT: SV. ${ship.reqFleetLevel}`;

                const reqInfo = owned
                    ? `Kendi XP: ${sState.xp}/${CFG.xpForLevel(sState.level)}`
                    : levelLocked
                    ? `■ Herhangi Bir SİHA Sv. ${ship.reqFleetLevel} Olmalı`
                    : `Fiyat: ${ship.cost} ◈ | Açık ✓`;

                const btnText = selected
                    ? "✓ SEÇİLİ SİHA"
                    : owned
                    ? "BU SİHA'YI KUŞAN"
                    : `${ship.cost} ◈ SATIN AL`;

                const btnEnabled = owned ? !selected : canBuy;

                card.innerHTML = `
                    <div class="ship-card-header">
                        <canvas class="ship-mini-canvas" width="76" height="60"></canvas>
                        <div style="flex:1">
                            <div class="u-top">
                                <span class="u-title">${ship.name}</span>
                                <span class="u-tier">${statusLabel}</span>
                            </div>
                            <div class="ship-specs" style="margin-top:4px">
                                <span>Zırh: ${ship.baseHp + (sState.upgrades.hull || 0)}</span>
                                <span>Hasar: x${ship.damageMult.toFixed(2)}</span>
                                <span>Hız: ${ship.speed}</span>
                            </div>
                        </div>
                    </div>
                    <p class="u-desc">${ship.desc}</p>
                    <div class="ship-special-line">${ship.specialDesc}</div>
                    <div class="u-bottom">
                        <span class="u-req">${reqInfo}</span>
                        <button class="retro-btn small-btn ${btnEnabled ? "primary-btn" : ""}" ${!btnEnabled ? "disabled" : ""}>
                            ${btnText}
                        </button>
                    </div>
                `;

                const miniCanvas = card.querySelector("canvas");
                const mctx = miniCanvas.getContext("2d");
                const spr = window.SPRITES.getShipSprite(ship.id, 3);
                mctx.drawImage(
                    spr,
                    ((miniCanvas.width - spr.width) / 2) | 0,
                    ((miniCanvas.height - spr.height) / 2) | 0
                );

                if (btnEnabled) {
                    card.querySelector("button").addEventListener("click", () => {
                        if (!owned) {
                            this.save.coins -= ship.cost;
                            this.save.ownedShips.push(ship.id);
                            // Yeni satın alınan SİHA kendi Sv. 1 seviyesinden başlar!
                            this.save.shipStates[ship.id] = CFG.createDefaultShipState(ship);
                        }
                        this.save.selectedShip = ship.id;
                        window.SFX.buy();
                        this.persist();
                        this.cb.onShipOrUpgradeChanged();
                        this.renderHangar(false, `ship_${ship.id}`);
                    });
                }

                this.el.fleetGrid.appendChild(card);
            });

            if (!animateCards) {
                this.el.scrollViewport.scrollTop = prevScroll;
            }
            requestAnimationFrame(() => {
                if (this.syncScrollbar) this.syncScrollbar();
            });
        }

        showGameOver(stage, wave, score, sessionCoins) {
            const ship = this.getSelectedShipDef();
            const st = this.getSelectedShipState();
            this.el.goStage.textContent = `Aşama ${stage} - Dalga ${wave}`;
            this.el.goScore.textContent = score.toLocaleString("tr-TR");
            this.el.goCoins.textContent = `+${sessionCoins} ◈ (Toplam: ${this.save.coins} ◈)`;
            this.el.goLevel.textContent = `${ship.name} • Sv. ${st.level}`;
            this.showScreen("gameover");
        }
    }

    window.UIManager = UIManager;
})();
