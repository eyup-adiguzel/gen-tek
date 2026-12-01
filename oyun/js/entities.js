/* ==========================================================================
   entities.js — SİHA Oyuncu Sınıfı (6 Özgün Özel Yetenek + Güçlü Ateş Hissi),
                 Mermiler, Şok Dalgaları, Göktaşları, Dizili Düşmanlar ve Bosslar
   ========================================================================== */

(function () {
    const CFG = window.GAME_CONFIG;
    const PAL = CFG.PALETTE;
    const MAX_PARTICLES = 180; // FPS düşüşünü tamamen engelleyen üst parçacık sınırı

    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    // 1. ARKA PLAN YILDIZ ALANI (Sıfır shadowBlur ile yüksek FPS)
    class Starfield {
        constructor(width, height) {
            this.stars = [];
            this.resize(width, height);
        }

        resize(width, height) {
            this.w = width;
            this.h = height;
            if (this.stars.length === 0) {
                for (let i = 0; i < 65; i++) {
                    const layer = i % 3;
                    this.stars.push({
                        x: Math.random() * width,
                        y: Math.random() * height,
                        size: layer === 2 ? 3 : 2,
                        speed: 22 + layer * 28,
                        cross: i % 12 === 0,
                        color: layer === 0 ? "#22222b" : layer === 1 ? "#3a3a48" : "#5c5c6e"
                    });
                }
            } else {
                for (let i = 0; i < this.stars.length; i++) {
                    this.stars[i].x = Math.random() * width;
                    this.stars[i].y = Math.random() * height;
                }
            }
        }

        update(dt, warpFactor = 1) {
            for (let i = 0; i < this.stars.length; i++) {
                const s = this.stars[i];
                s.y += s.speed * warpFactor * dt;
                if (s.y > this.h + 6) {
                    s.y = -6;
                    s.x = Math.random() * this.w;
                }
            }
        }

        draw(ctx) {
            for (let i = 0; i < this.stars.length; i++) {
                const s = this.stars[i];
                ctx.fillStyle = s.color;
                const x = s.x | 0;
                const y = s.y | 0;
                if (s.cross) {
                    ctx.fillRect(x, y - 2, 2, 2);
                    ctx.fillRect(x, y + 2, 2, 2);
                    ctx.fillRect(x - 2, y, 2, 2);
                    ctx.fillRect(x + 2, y, 2, 2);
                } else {
                    ctx.fillRect(x, y, s.size, s.size);
                }
            }
        }
    }

    // 2. BELİRGİN OYUNCU VE DÜŞMAN MERMİLERİ (+ SOM Seyir Füzesi Alan Patlaması)
    class Projectile {
        constructor(opts) {
            this.x = opts.x;
            this.y = opts.y;
            this.vx = opts.vx || 0;
            this.vy = opts.vy || -620;
            this.damage = opts.damage || 12;
            this.isEnemy = !!opts.isEnemy;
            this.pierce = opts.pierce || 0;
            this.homing = !!opts.homing;
            this.aoeRadius = opts.aoeRadius || 0; // SOM Seyir Füzesi alan hasarı yarıçapı
            this.style = opts.style || "bolt";    // "bolt" | "heavy" | "som" | "rocket"
            this.radius = opts.radius || (this.isEnemy ? 4 : this.style === "som" ? 8 : 5);
            this.dead = false;
            this.hitIds = new Set();
            this.age = 0;
        }

        update(dt, targets) {
            this.age += dt;
            if (this.homing && targets && targets.length > 0) {
                let chosen = null;
                let bestScore = Infinity;
                for (let i = 0; i < targets.length; i++) {
                    const t = targets[i];
                    if (t.dead) continue;
                    const d = Math.hypot(t.x - this.x, t.y - this.y);
                    // MAM-L öncelikli olarak yüksek canlı hedefleri tercih eder
                    const weight = this.style === "maml" ? d - Math.min(180, t.hp * 0.6) : d;
                    if (weight < bestScore) {
                        bestScore = weight;
                        chosen = t;
                    }
                }
                if (chosen) {
                    const desiredAngle = Math.atan2(chosen.y - this.y, chosen.x - this.x);
                    const speed = Math.hypot(this.vx, this.vy) || 520;
                    const curAngle = Math.atan2(this.vy, this.vx);
                    let diff = desiredAngle - curAngle;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    const turnRate = this.style === "maml" ? 9.5 : 7.5;
                    const nextAngle = curAngle + clamp(diff, -turnRate * dt, turnRate * dt);
                    this.vx = Math.cos(nextAngle) * speed;
                    this.vy = Math.sin(nextAngle) * speed;
                }
            }

            this.x += this.vx * dt;
            this.y += this.vy * dt;

            if (
                this.x < -36 ||
                this.x > CFG.WIDTH + 36 ||
                this.y < -48 ||
                this.y > CFG.HEIGHT + 48
            ) {
                this.dead = true;
            }
        }

        draw(ctx, glowCfg) {
            const px = this.x | 0;
            const py = this.y | 0;

            if (this.isEnemy) {
                ctx.strokeStyle = PAL.BULLET_ENEMY;
                ctx.lineWidth = 2;
                ctx.strokeRect(px - 3, py - 3, 6, 6);
                return;
            }

            ctx.save();
            if (glowCfg.bullet > 0) {
                ctx.shadowColor = "#ffffff";
                ctx.shadowBlur = glowCfg.bullet;
            }

            if (this.style === "som") {
                // Ağır SOM Seyir Füzesi (Büyük parlak gövde + kanatçıklar + itki izi)
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(px - 4, py - 10, 8, 18);
                ctx.fillStyle = "#b4b4c6";
                ctx.fillRect(px - 8, py - 2, 16, 4);
                ctx.fillStyle = "#828296";
                ctx.fillRect(px - 2, py + 8, 4, 8);
            } else if (this.homing || this.style === "maml" || this.style === "rocket") {
                // Güdümlü MAM-L / Roket mühimmatı
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(px - 3, py - 7, 6, 12);
                ctx.fillStyle = "#a8a8ba";
                ctx.fillRect(px - 5, py + 1, 10, 3);
                ctx.fillStyle = "#767688";
                ctx.fillRect(px - 2, py + 6, 4, 6);
            } else {
                // Net ve güçlü standart SİHA lazer/top mermisi (Parlak uç + uzun kuyruk izi)
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(px - 3, py - 10, 6, 4);
                ctx.fillRect(px - 2, py - 6, 4, 10);
                ctx.fillStyle = PAL.BULLET_TRAIL;
                ctx.fillRect(px - 2, py + 5, 4, 7);
                ctx.fillStyle = "#525264";
                ctx.fillRect(px - 1, py + 13, 2, 5);
            }
            ctx.restore();
        }
    }

    // 3. ALAN ŞOK DALGASI (Aksungur EMP ve Akıncı SOM Patlama Halkası)
    class ShockwaveRing {
        constructor(x, y, maxRadius, duration = 0.45) {
            this.x = x;
            this.y = y;
            this.maxRadius = maxRadius;
            this.duration = duration;
            this.elapsed = 0;
            this.dead = false;
        }

        update(dt) {
            this.elapsed += dt;
            if (this.elapsed >= this.duration) this.dead = true;
        }

        draw(ctx) {
            const t = clamp(this.elapsed / this.duration, 0, 1);
            const r = this.maxRadius * (1 - Math.pow(1 - t, 2.4));
            ctx.save();
            ctx.globalAlpha = 1 - t;
            ctx.strokeStyle = "#f2f2fa";
            ctx.lineWidth = Math.max(1.5, 4 * (1 - t));
            ctx.beginPath();
            ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }

    // 4. ANA KARAKTER: TÜRK İHA / SİHA OYUNCU GEMİSİ (Bağımsız Seviye & 6 Özgün Özel Yetenek)
    class Player {
        constructor(shipDef, shipState) {
            this.x = CFG.WIDTH / 2;
            const bottomPad = CFG.IS_MOBILE_LAYOUT ? 168 : 82;
            this.y = CFG.HEIGHT - bottomPad;
            this.invulnTimer = 0;
            this.fireCooldown = 0;
            this.specialCooldown = 0;
            this.shotCounter = 0;
            this.shieldTimer = 0;
            this.overdriveTimer = 0;
            this.thrustPhase = 0;

            // Ateş geri bildirimi ve özel yetenek zamanlayıcıları
            this.muzzleFlashTimer = 0;
            this.recoilOffset = 0;
            this.barrageTimer = 0;      // TB3 Seri Roket Yağmuru
            this.barrageSubTimer = 0;
            this.beamTimer = 0;         // Anka-3 Delici Plazma Işını
            this.beamTickTimer = 0;

            this.applyShipAndStats(shipDef, shipState, true);
        }

        applyShipAndStats(shipDef, shipState, resetHp = false) {
            this.shipDef = shipDef;
            this.shipLevel = (shipState && shipState.level) || 1;
            const stats = (shipState && shipState.upgrades) || {};

            // Uçağın kendi seviyesi de temel gücüne %4 katkı sağlar!
            const levelBonus = 1 + (this.shipLevel - 1) * 0.04;

            this.speed = shipDef.speed;
            const prevMax = this.maxHp || shipDef.baseHp;
            this.maxHp = shipDef.baseHp + (stats.hull || 0);
            if (resetHp || this.hp === undefined) {
                this.hp = this.maxHp;
            } else if (this.shipDefId !== shipDef.id) {
                this.hp = Math.min(this.maxHp, Math.max(1, this.hp));
            } else if (this.maxHp > prevMax) {
                this.hp = Math.min(this.maxHp, this.hp + (this.maxHp - prevMax));
            }
            this.shipDefId = shipDef.id;

            this.damage = Math.round(14 * shipDef.damageMult * levelBonus * (1 + (stats.damage || 0) * 0.2));
            const rateScale = shipDef.fireRateMult * (1 + (stats.fireRate || 0) * 0.14);
            this.fireInterval = Math.max(0.072, 0.235 / rateScale);
            this.multiShot = 1 + (stats.multiShot || 0);
            this.magnetRadius = 46 + (stats.magnet || 0) * 44;
            this.wingmanCount = stats.wingman || 0;
            this.specialTier = stats.special || 0;
            this.specialMaxCooldown = Math.max(4.8, (shipDef.specialCooldown || 10.5) - this.specialTier * 0.95);
            this.hitboxRadius = shipDef.hitboxRadius;
        }

        update(dt, input, controlMode, stateRef) {
            this.thrustPhase += dt * 18;
            if (this.invulnTimer > 0) this.invulnTimer -= dt;
            if (this.fireCooldown > 0) this.fireCooldown -= dt;
            if (this.specialCooldown > 0) this.specialCooldown -= dt;
            if (this.shieldTimer > 0) this.shieldTimer -= dt;
            if (this.overdriveTimer > 0) this.overdriveTimer -= dt;
            if (this.muzzleFlashTimer > 0) this.muzzleFlashTimer -= dt;
            if (this.recoilOffset > 0) this.recoilOffset = Math.max(0, this.recoilOffset - dt * 22);

            // TB3 Aktif Özel Yetenek: Kanat Altı Seri Roket Yağmuru
            if (this.barrageTimer > 0 && stateRef) {
                this.barrageTimer -= dt;
                this.barrageSubTimer -= dt;
                if (this.barrageSubTimer <= 0) {
                    this.barrageSubTimer = 0.11;
                    [-18, 18].forEach((ox) => {
                        stateRef.playerProjectiles.push(
                            new Projectile({
                                x: this.x + ox,
                                y: this.y - 8,
                                vx: (Math.random() - 0.5) * 70,
                                vy: -680,
                                damage: Math.round(this.damage * 0.85),
                                style: "rocket"
                            })
                        );
                    });
                    this.muzzleFlashTimer = 0.05;
                }
            }

            // Anka-3 Aktif Özel Yetenek: Delici Plazma Işını Sütunu
            if (this.beamTimer > 0) {
                this.beamTimer -= dt;
            }

            let dx = input.joyX || 0;
            let dy = input.joyY || 0;
            if (input.up) dy -= 1;
            if (input.down) dy += 1;
            if (input.left) dx -= 1;
            if (input.right) dx += 1;

            if (input.touchDeltaX || input.touchDeltaY) {
                // Mobil Dokun & Sürükle: Parmak gemiyi kapatmaz, pürüzsüz göreceli hareket sağlar
                this.x += input.touchDeltaX;
                this.y += input.touchDeltaY;
                input.touchDeltaX = 0;
                input.touchDeltaY = 0;
                input.mouseActive = false;
            } else if (dx !== 0 || dy !== 0) {
                const len = Math.hypot(dx, dy);
                if (len > 1) {
                    dx /= len;
                    dy /= len;
                }
                this.x += dx * this.speed * dt;
                this.y += dy * this.speed * dt;
                input.mouseActive = false;
            } else if (controlMode === "hybrid" && input.mouseActive) {
                const mx = input.mouseX - this.x;
                const my = input.mouseY - this.y;
                const dist = Math.hypot(mx, my);
                if (dist > 3) {
                    const step = Math.min(dist, this.speed * 1.25 * dt);
                    this.x += (mx / dist) * step;
                    this.y += (my / dist) * step;
                }
            }

            const minBottom = CFG.IS_MOBILE_LAYOUT ? 142 : 56;
            this.x = clamp(this.x, 26, CFG.WIDTH - 26);
            this.y = clamp(this.y, 70, CFG.HEIGHT - minBottom);
        }

        tryShoot(projectiles, particles) {
            const fastActive = this.overdriveTimer > 0 || this.barrageTimer > 0;
            const interval = fastActive ? this.fireInterval * 0.55 : this.fireInterval;
            if (this.fireCooldown > 0) return false;
            this.fireCooldown = interval;
            this.shotCounter++;

            // Görsel Ateş Geri Bildirimi: Namlu parlaması + tatlı geri tepme!
            this.muzzleFlashTimer = 0.065;
            this.recoilOffset = 3.2;

            const count = this.multiShot;
            const pierce = this.shipDef.weaponType === "pierce_pulse" ? 1 : 0;
            const spreadStep = 0.082;

            for (let i = 0; i < count; i++) {
                const offsetIdx = i - (count - 1) / 2;
                const angle = -Math.PI / 2 + offsetIdx * spreadStep;
                const spawnX = this.x + offsetIdx * 10;
                const spawnY = this.y - 18;
                projectiles.push(
                    new Projectile({
                        x: spawnX,
                        y: spawnY,
                        vx: Math.cos(angle) * 650,
                        vy: Math.sin(angle) * 650,
                        damage: this.damage,
                        pierce
                    })
                );
            }

            // Hafif namlu ağzı piksel kıvılcımı (FPS koruyucu limitli)
            if (particles && particles.length < MAX_PARTICLES - 10) {
                particles.push(
                    new PixelParticle(this.x - 10, this.y - 20, -45, -120, 3, 0.11, "#ffffff"),
                    new PixelParticle(this.x + 8, this.y - 20, 45, -120, 3, 0.11, "#dcdce8")
                );
            }

            // Akıncı pasif: Her 4 atışta yanlardan açılı roket
            if (this.shipDef.weaponType === "spread_som" && this.shotCounter % 4 === 0) {
                [-0.28, 0.28].forEach((a) => {
                    projectiles.push(
                        new Projectile({
                            x: this.x,
                            y: this.y - 8,
                            vx: Math.sin(a) * 550,
                            vy: -Math.cos(a) * 550,
                            damage: Math.round(this.damage * 0.85),
                            style: "rocket"
                        })
                    );
                });
            }

            // Kızılelma pasif: Her 3 atışta güdümlü mikro füze
            if (this.shipDef.weaponType === "omni_seeker" && this.shotCounter % 3 === 0) {
                projectiles.push(
                    new Projectile({
                        x: this.x + (this.shotCounter % 2 === 0 ? -16 : 16),
                        y: this.y - 6,
                        vx: 0,
                        vy: -500,
                        damage: Math.round(this.damage * 1.15),
                        homing: true,
                        style: "rocket"
                    })
                );
            }

            // Yardımcı Sürü Mini-İHA (Wingman) atışları
            if (this.wingmanCount > 0 && this.shotCounter % 2 === 0) {
                const offsets = this.wingmanCount === 1 ? [-34] : [-34, 34];
                for (const ox of offsets) {
                    projectiles.push(
                        new Projectile({
                            x: this.x + ox,
                            y: this.y - 4,
                            vx: 0,
                            vy: -600,
                            damage: Math.max(6, Math.round(this.damage * 0.45))
                        })
                    );
                }
            }

            window.SFX.shoot();
            return true;
        }

        // HER SİHA'NIN KENDİNE ÖZGÜ [Q] ÖZEL YETENEĞİ!
        tryUniqueSpecial(stateRef, onSpecialEffectCallback) {
            if (this.specialCooldown > 0) return false;
            this.specialCooldown = this.specialMaxCooldown;

            const tier = this.specialTier;
            const sid = this.shipDef.specialId;
            const projs = stateRef.playerProjectiles;

            if (sid === "maml_strike") {
                // 1. BAYRAKTAR TB2: MAM-L Lazer Güdümlü Nokta Atışı
                const count = 4 + tier * 2;
                for (let i = 0; i < count; i++) {
                    const spread = ((i / (count - 1)) - 0.5) * 1.1;
                    projs.push(
                        new Projectile({
                            x: this.x + spread * 22,
                            y: this.y - 10,
                            vx: Math.sin(spread) * 480,
                            vy: -Math.cos(spread) * 480,
                            damage: Math.round(this.damage * (2.6 + tier * 0.3)),
                            homing: true,
                            style: "maml"
                        })
                    );
                }
            } else if (sid === "rapid_barrage") {
                // 2. BAYRAKTAR TB3: Kanat Altı Seri Roket Yağmuru
                this.barrageTimer = 2.4 + tier * 0.45;
                this.barrageSubTimer = 0;
                this.overdriveTimer = Math.max(this.overdriveTimer, this.barrageTimer);
            } else if (sid === "emp_shockwave") {
                // 3. TUSAŞ AKSUNGUR: EMP Şok Dalgası & Zırh Kalkanı
                stateRef.shockwaves.push(new ShockwaveRing(this.x, this.y, 760, 0.55));
                stateRef.enemyProjectiles.length = 0; // Ekrandaki tüm düşman mermilerini imha et!
                this.shieldTimer = Math.max(this.shieldTimer, 4.5 + tier * 1.0);
                if (onSpecialEffectCallback) {
                    onSpecialEffectCallback("emp_blast", Math.round(this.damage * (3.2 + tier * 0.6)));
                }
            } else if (sid === "som_cruise") {
                // 4. BAYRAKTAR AKINCI: SOM Ağır Seyir Füzeleri (Geniş Çaplı Alan Patlaması)
                const somCount = 2 + Math.floor((tier + 1) / 2);
                for (let i = 0; i < somCount; i++) {
                    const off = (i - (somCount - 1) / 2) * 26;
                    projs.push(
                        new Projectile({
                            x: this.x + off,
                            y: this.y - 8,
                            vx: off * 1.8,
                            vy: -430,
                            damage: Math.round(this.damage * (4.2 + tier * 0.6)),
                            aoeRadius: 115 + tier * 16,
                            style: "som"
                        })
                    );
                }
            } else if (sid === "phantom_beam") {
                // 5. TUSAŞ ANKA-3: Hayalet Görünmezlik + Delici Plazma Işını Sütunu
                const dur = 2.0 + tier * 0.35;
                this.beamTimer = dur;
                this.invulnTimer = Math.max(this.invulnTimer, dur + 0.4);
                this.beamTickTimer = 0;
            } else if (sid === "supersonic_swarm") {
                // 6. BAYRAKTAR KIZILELMA: Süpersonik 360° Sürü Füzesi + Hız Aşımı
                const count = 8 + tier * 2;
                for (let i = 0; i < count; i++) {
                    const angle = -Math.PI / 2 + ((i / (count - 1)) - 0.5) * 2.2;
                    projs.push(
                        new Projectile({
                            x: this.x,
                            y: this.y - 6,
                            vx: Math.cos(angle) * 560,
                            vy: Math.sin(angle) * 560,
                            damage: Math.round(this.damage * (2.4 + tier * 0.3)),
                            homing: true,
                            style: "maml"
                        })
                    );
                }
                this.overdriveTimer = Math.max(this.overdriveTimer, 3.2 + tier * 0.4);
                stateRef.shockwaves.push(new ShockwaveRing(this.x, this.y, 220, 0.32));
            }

            this.recoilOffset = 5;
            this.muzzleFlashTimer = 0.14;
            window.SFX.special();
            stateRef.floatingTexts.push(
                new FloatingText(this.x, this.y - 32, `[Q] ${this.shipDef.specialName}!`)
            );
            return true;
        }

        takeDamage() {
            if (this.invulnTimer > 0 || this.beamTimer > 0) return false;
            if (this.shieldTimer > 0) {
                this.shieldTimer = 0;
                this.invulnTimer = 1.0;
                window.SFX.hit();
                return false;
            }
            this.hp -= 1;
            this.invulnTimer = 1.55;
            window.SFX.playerHit();
            return true;
        }

        draw(ctx, glowCfg) {
            if (this.invulnTimer > 0 && this.beamTimer <= 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
                return;
            }

            ctx.save();

            // Anka-3 Delici Plazma Işını Sütunu Çizimi
            if (this.beamTimer > 0) {
                const beamW = 20 + Math.sin(this.thrustPhase * 2) * 4;
                ctx.fillStyle = "rgba(235, 235, 248, 0.25)";
                ctx.fillRect((this.x - beamW) | 0, 0, (beamW * 2) | 0, this.y | 0);
                ctx.fillStyle = "#ffffff";
                ctx.fillRect((this.x - beamW * 0.42) | 0, 0, (beamW * 0.84) | 0, (this.y - 12) | 0);
                ctx.globalAlpha = 0.72; // Hayalet mod yarı saydamlığı
            }

            if (glowCfg.player > 0) {
                ctx.shadowColor = PAL.PLAYER_MAIN;
                ctx.shadowBlur = glowCfg.player;
            }

            const sprite = window.SPRITES.getShipSprite(this.shipDef.id, 3);
            const drawY = this.y + this.recoilOffset;
            const sx = (this.x - sprite.width / 2) | 0;
            const sy = (drawY - sprite.height / 2) | 0;

            // Belirgin Namlu Ağzı Parlaması (Muzzle Flash) — Ateş ettiğimizi net hissettirir!
            if (this.muzzleFlashTimer > 0) {
                const fx = this.x | 0;
                const fy = (sy - 6) | 0;
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(fx - 9, fy, 18, 3);
                ctx.fillRect(fx - 3, fy - 7, 6, 12);
                if (this.multiShot >= 2) {
                    ctx.fillRect(fx - 17, fy + 3, 6, 6);
                    ctx.fillRect(fx + 11, fy + 3, 6, 6);
                }
            }

            // Motor piksel itki alevi
            const flameLen = 5 + ((this.thrustPhase | 0) % 6);
            ctx.fillStyle = PAL.PLAYER_THRUST;
            ctx.fillRect((this.x - 2) | 0, sy + sprite.height - 1, 4, flameLen);

            ctx.drawImage(sprite, sx, sy);

            // Yardımcı Sürü Mini-İHA'lar (Wingmen)
            if (this.wingmanCount > 0) {
                const wSprite = window.SPRITES.getWingmanSprite(2);
                const bob = Math.sin(this.thrustPhase * 0.25) * 3;
                const offsets = this.wingmanCount === 1 ? [-34] : [-34, 34];
                for (const ox of offsets) {
                    ctx.drawImage(
                        wSprite,
                        (this.x + ox - wSprite.width / 2) | 0,
                        (drawY + 4 + bob - wSprite.height / 2) | 0
                    );
                    if (this.muzzleFlashTimer > 0) {
                        ctx.fillStyle = "#ffffff";
                        ctx.fillRect((this.x + ox - 2) | 0, (drawY - 8 + bob) | 0, 4, 5);
                    }
                }
            }

            // Aktif Kalkan Halkası (Göz alıcı buz mavisi enerji kalkanı)
            if (this.shieldTimer > 0) {
                ctx.strokeStyle = PAL.POWER_SHIELD;
                ctx.lineWidth = 2;
                ctx.setLineDash([6, 4]);
                ctx.beginPath();
                ctx.arc(this.x, drawY, 30, this.thrustPhase * 0.15, this.thrustPhase * 0.15 + Math.PI * 2);
                ctx.stroke();
            }

            ctx.restore();
        }
    }

    // 5. GÖKTAŞI
    class Asteroid {
        constructor(x, y, tier = 3, stageScale = 1) {
            this.id = Math.random().toString(36).slice(2);
            this.x = x;
            this.y = y;
            this.tier = tier;
            this.radius = tier === 3 ? 30 : tier === 2 ? 19 : 11;
            this.maxHp = Math.round((tier === 3 ? 42 : tier === 2 ? 22 : 10) * stageScale);
            this.hp = this.maxHp;
            this.vx = (Math.random() - 0.5) * (tier === 1 ? 115 : 75);
            this.vy = (68 + Math.random() * 58 + (3 - tier) * 20) * Math.min(1.8, 0.9 + stageScale * 0.12);
            this.rot = Math.random() * Math.PI * 2;
            this.rotSpeed = (Math.random() - 0.5) * 2.1;
            this.vertices = window.SPRITES.generateAsteroidShape(this.radius, tier === 3 ? 10 : 8);
            this.flashTimer = 0;
            this.dead = false;
            this.coinValue = tier === 3 ? 8 : tier === 2 ? 5 : 3;
            this.xpValue = tier === 3 ? 15 : tier === 2 ? 9 : 5;
            this.scoreValue = tier * 45;
        }

        update(dt) {
            this.x += this.vx * dt;
            this.y += this.vy * dt;
            this.rot += this.rotSpeed * dt;
            if (this.flashTimer > 0) this.flashTimer -= dt;

            if (this.x < this.radius && this.vx < 0) this.vx *= -1;
            if (this.x > CFG.WIDTH - this.radius && this.vx > 0) this.vx *= -1;

            if (this.y > CFG.HEIGHT + 60) {
                this.dead = true;
                this.escaped = true;
            }
        }

        draw(ctx) {
            ctx.save();
            ctx.translate(this.x | 0, this.y | 0);
            ctx.rotate(this.rot);

            ctx.beginPath();
            for (let idx = 0; idx < this.vertices.length; idx++) {
                const v = this.vertices[idx];
                const vx = Math.cos(v.angle) * v.dist;
                const vy = Math.sin(v.angle) * v.dist;
                if (idx === 0) ctx.moveTo(vx, vy);
                else ctx.lineTo(vx, vy);
            }
            ctx.closePath();

            ctx.fillStyle = this.flashTimer > 0 ? "#e4e4f0" : PAL.ASTEROID_FILL;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = this.flashTimer > 0 ? "#ffffff" : PAL.ASTEROID_LIGHT;
            ctx.stroke();

            if (this.tier >= 2) {
                ctx.strokeStyle = PAL.ASTEROID_DARK;
                ctx.lineWidth = 1.5;
                ctx.strokeRect(-this.radius * 0.28, -this.radius * 0.22, this.radius * 0.35, this.radius * 0.35);
            }
            ctx.restore();
        }
    }

    // 6. DİZİLİ ATARİ DÜŞMANLARI
    class FormationEnemy {
        constructor(opts) {
            this.id = Math.random().toString(36).slice(2);
            this.type = opts.type || "invaderA";
            this.gridX = opts.gridX;
            this.gridY = opts.gridY;
            this.x = opts.startX ?? opts.gridX;
            this.y = opts.startY ?? -40;
            this.radius = 16;
            this.maxHp = opts.hp || 24;
            this.hp = this.maxHp;
            this.fireRate = opts.fireRate || 0.25;
            this.fireTimer = 1.2 + Math.random() * 2.8;
            this.state = "entering";
            this.diveVx = 0;
            this.diveVy = 0;
            this.flashTimer = 0;
            this.dead = false;
            this.coinValue = opts.coinValue || 7;
            this.xpValue = opts.xpValue || 13;
            this.scoreValue = opts.scoreValue || 100;
        }

        startDive(playerX, speedScale = 1) {
            if (this.state !== "grid") return;
            this.state = "diving";
            const angle = Math.atan2(CFG.HEIGHT - this.y, playerX - this.x);
            const spd = 195 * speedScale;
            this.diveVx = Math.cos(angle) * spd;
            this.diveVy = Math.max(150, Math.sin(angle) * spd);
        }

        update(dt, offsetX, offsetY, enemyProjectiles, player, stageNum) {
            if (this.flashTimer > 0) this.flashTimer -= dt;

            const targetX = this.gridX + offsetX;
            const targetY = this.gridY + offsetY;

            if (this.state === "entering") {
                this.x += (targetX - this.x) * Math.min(1, dt * 5.5);
                this.y += (targetY - this.y) * Math.min(1, dt * 5.5);
                if (Math.hypot(targetX - this.x, targetY - this.y) < 4) {
                    this.state = "grid";
                }
            } else if (this.state === "grid") {
                this.x = targetX;
                this.y = targetY;
            } else if (this.state === "diving") {
                this.x += this.diveVx * dt;
                this.y += this.diveVy * dt;
                if (this.x < 24 || this.x > CFG.WIDTH - 24) this.diveVx *= -1;
                if (this.y > CFG.HEIGHT + 30) {
                    this.y = -30;
                    this.state = "entering";
                }
            }

            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
                this.fireTimer = Math.max(1.3, (3.8 - stageNum * 0.18) + Math.random() * 2.4);
                if (Math.random() < this.fireRate) {
                    const bulletSpeed = 205 + stageNum * 16;
                    let vx = 0;
                    let vy = bulletSpeed;
                    if (this.type === "invaderC" && player) {
                        const ang = Math.atan2(player.y - this.y, player.x - this.x);
                        vx = Math.cos(ang) * bulletSpeed;
                        vy = Math.sin(ang) * bulletSpeed;
                    }
                    enemyProjectiles.push(
                        new Projectile({
                            x: this.x,
                            y: this.y + 14,
                            vx,
                            vy,
                            isEnemy: true
                        })
                    );
                }
            }
        }

        draw(ctx, animFrame) {
            const sprite = window.SPRITES.getEnemySprite(this.type, animFrame, 3);
            const sx = (this.x - sprite.width / 2) | 0;
            const sy = (this.y - sprite.height / 2) | 0;

            if (this.flashTimer > 0) {
                // pahalı ctx.filter yerine hafif beyaz dikdörtgen bindirmesi (0 FPS kaybı!)
                ctx.drawImage(sprite, sx, sy);
                ctx.globalAlpha = 0.65;
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(sx, sy, sprite.width, sprite.height);
                ctx.globalAlpha = 1;
            } else {
                ctx.drawImage(sprite, sx, sy);
            }

            if (this.hp < this.maxHp) {
                const w = 24;
                ctx.fillStyle = "#2b2b36";
                ctx.fillRect((this.x - w / 2) | 0, sy - 6, w, 3);
                ctx.fillStyle = "#e8e8ee";
                ctx.fillRect((this.x - w / 2) | 0, sy - 6, (w * (this.hp / this.maxHp)) | 0, 3);
            }
        }
    }

    // 7. BÖLÜM SONU BOSS GEMİSİ
    class BossEnemy {
        constructor(stageNum) {
            this.id = "boss_" + stageNum;
            this.stageNum = stageNum;
            const titles = [
                "GÖLGE KRUVAZÖRÜ MK-I",
                "OBSİDYEN ANA GEMİSİ",
                "KARA FIRTINA DRETNOTU",
                "NEON KORSAN KOMUTASI",
                "OMEGA ASTEROİD KALESİ"
            ];
            this.name = titles[(stageNum - 1) % titles.length] + (stageNum > 5 ? ` [S-${stageNum}]` : "");
            this.x = CFG.WIDTH / 2;
            this.y = -90;
            this.targetY = 122;
            this.radius = 52;
            this.maxHp = Math.round(460 * Math.pow(1.42, stageNum - 1));
            this.hp = this.maxHp;
            this.attackCooldown = 1.6;
            this.patternIndex = 0;
            this.moveTime = 0;
            this.flashTimer = 0;
            this.dead = false;
            this.coinValue = 85 + stageNum * 45;
            this.xpValue = 140 + stageNum * 55;
            this.scoreValue = 1500 * stageNum;
        }

        update(dt, enemyProjectiles, player, spawnMinionCallback) {
            if (this.flashTimer > 0) this.flashTimer -= dt;

            if (this.y < this.targetY) {
                this.y += 95 * dt;
                return;
            }

            const enraged = this.hp < this.maxHp * 0.45;
            this.moveTime += dt * (enraged ? 1.55 : 1.05);
            const maxSway = Math.max(55, CFG.WIDTH * 0.5 - 86);
            this.x = CFG.WIDTH / 2 + Math.sin(this.moveTime) * maxSway;

            this.attackCooldown -= dt;
            if (this.attackCooldown <= 0) {
                this.patternIndex = (this.patternIndex + 1) % 3;
                const baseSpeed = 215 + this.stageNum * 15 + (enraged ? 40 : 0);

                if (this.patternIndex === 0) {
                    [-44, 44].forEach((ox) => {
                        const baseAng = Math.atan2(player.y - (this.y + 18), player.x - (this.x + ox));
                        [-0.18, 0, 0.18].forEach((spread) => {
                            enemyProjectiles.push(
                                new Projectile({
                                    x: this.x + ox,
                                    y: this.y + 22,
                                    vx: Math.cos(baseAng + spread) * baseSpeed,
                                    vy: Math.sin(baseAng + spread) * baseSpeed,
                                    isEnemy: true
                                })
                            );
                        });
                    });
                    this.attackCooldown = enraged ? 1.05 : 1.45;
                } else if (this.patternIndex === 1) {
                    const count = Math.min(13, 7 + this.stageNum);
                    for (let i = 0; i < count; i++) {
                        const frac = i / (count - 1);
                        const ang = Math.PI * 0.15 + frac * Math.PI * 0.7;
                        enemyProjectiles.push(
                            new Projectile({
                                x: this.x,
                                y: this.y + 26,
                                vx: Math.cos(ang) * (baseSpeed * 0.88),
                                vy: Math.sin(ang) * (baseSpeed * 0.88),
                                isEnemy: true
                            })
                        );
                    }
                    this.attackCooldown = enraged ? 1.25 : 1.75;
                } else {
                    if (spawnMinionCallback) spawnMinionCallback(this.x, this.y + 30);
                    enemyProjectiles.push(
                        new Projectile({
                            x: this.x,
                            y: this.y + 30,
                            vx: 0,
                            vy: baseSpeed * 1.15,
                            isEnemy: true
                        })
                    );
                    this.attackCooldown = enraged ? 1.15 : 1.6;
                }
            }
        }

        draw(ctx, glowCfg) {
            const sprite = window.SPRITES.getBossSprite(6);
            const sx = (this.x - sprite.width / 2) | 0;
            const sy = (this.y - sprite.height / 2) | 0;

            ctx.save();
            if (glowCfg.boss > 0) {
                ctx.shadowColor = "#e8e8f2";
                ctx.shadowBlur = glowCfg.boss;
            }
            ctx.drawImage(sprite, sx, sy);
            if (this.flashTimer > 0) {
                ctx.globalAlpha = 0.55;
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(sx, sy, sprite.width, sprite.height);
            }
            ctx.restore();
        }
    }

    // 8. ALTIN PARALAR (◈) VE RENKLİ ÖZEL GÜÇ KAPSÜLLERİ
    const POWERUP_VISUALS = {
        shield: {
            color: "#38bdf8",
            bg: "#0a2538",
            sym: "K",
            label: "KALKAN"
        },
        overdrive: {
            color: "#fb923c",
            bg: "#361807",
            sym: "⚡",
            label: "2X ATEŞ"
        },
        repair: {
            color: "#4ade80",
            bg: "#092b18",
            sym: "+",
            label: "+ZIRH"
        }
    };

    class Pickup {
        constructor(x, y, kind = "coin", value = 5) {
            this.x = x;
            this.y = y;
            this.vx = (Math.random() - 0.5) * (kind === "coin" ? 70 : 40);
            this.vy = kind === "coin" ? 68 + Math.random() * 42 : 52;
            this.kind = kind;
            this.value = value;
            this.radius = kind === "coin" ? 10 : 16;
            this.phase = Math.random() * Math.PI * 2;
            this.dead = false;
        }

        update(dt, player) {
            this.phase += dt * 6.5;
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            const dist = Math.hypot(dx, dy);

            const pullRadius = this.kind === "coin" ? player.magnetRadius : Math.max(85, player.magnetRadius * 0.9);
            if (dist < pullRadius && dist > 1) {
                const pullSpeed = 350 + (1 - dist / pullRadius) * 250;
                this.x += (dx / dist) * pullSpeed * dt;
                this.y += (dy / dist) * pullSpeed * dt;
            } else {
                this.vx *= 0.96;
                const sway = this.kind === "coin" ? 0 : Math.sin(this.phase * 0.6) * 22 * dt;
                this.x = clamp(this.x + this.vx * dt + sway, 24, CFG.WIDTH - 24);
                this.y += this.vy * dt;
            }

            if (this.y > CFG.HEIGHT + 36) this.dead = true;
        }

        draw(ctx, glowCfg) {
            ctx.save();
            const px = this.x | 0;
            const py = this.y | 0;

            if (this.kind === "coin") {
                // Altın Sarısı Dönen Piksel Para (◈)
                if (glowCfg.coin > 0) {
                    ctx.shadowColor = PAL.COIN_GLOW;
                    ctx.shadowBlur = glowCfg.coin + 3;
                }

                const spin = Math.abs(Math.cos(this.phase));
                const outerW = Math.max(4, Math.round(12 * spin));
                const innerW = Math.max(2, Math.round(6 * spin));

                // Dış altın çerçeve
                ctx.fillStyle = PAL.COIN_EDGE;
                ctx.fillRect(px - ((outerW / 2) | 0) - 1, py - 7, outerW + 2, 14);

                // Parlak sarı altın yüzey
                ctx.fillStyle = PAL.COIN;
                ctx.fillRect(px - ((outerW / 2) | 0), py - 6, outerW, 12);

                // Merkez ışıltı çizgisi
                ctx.fillStyle = "#fff7cc";
                ctx.fillRect(px - ((innerW / 2) | 0), py - 3, Math.max(1, innerW - 1), 6);
            } else {
                // Düşen Özel Güç Kapsülü: Renkli Dönen Halka + Parlak İkon + Alt Etiket!
                const vis = POWERUP_VISUALS[this.kind] || POWERUP_VISUALS.shield;
                if (glowCfg.coin > 0) {
                    ctx.shadowColor = vis.color;
                    ctx.shadowBlur = glowCfg.coin + 5;
                }

                // Dış nabızlı/dönen enerji çemberi
                const pulseR = 16 + Math.sin(this.phase * 1.3) * 2;
                ctx.strokeStyle = vis.color;
                ctx.lineWidth = 1.8;
                ctx.setLineDash([5, 3]);
                ctx.beginPath();
                ctx.arc(px, py, pulseR, this.phase * 0.4, this.phase * 0.4 + Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);

                // İç kapsül kutusu
                ctx.fillStyle = vis.bg;
                ctx.fillRect(px - 11, py - 11, 22, 22);
                ctx.strokeStyle = vis.color;
                ctx.lineWidth = 2;
                ctx.strokeRect(px - 11, py - 11, 22, 22);

                // Merkez sembolü
                ctx.fillStyle = "#ffffff";
                ctx.font = '12px "AtariArcade", Consolas, monospace';
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(vis.sym, px, py + 1);

                // Kapsül altındaki net okunaklı etiket ("KALKAN", "2X ATEŞ", "+ZIRH")
                ctx.shadowBlur = 0;
                ctx.fillStyle = vis.color;
                ctx.font = '9px "AtariArcade", Consolas, monospace';
                ctx.fillText(vis.label, px, py + 25);
            }
            ctx.restore();
        }
    }

    // 9. PİKSEL PATLAMA PARÇACIKLARI, İSABET KIVILCIMLARI VE UÇAN YAZILAR
    class PixelParticle {
        constructor(x, y, vx, vy, size, life, shade) {
            this.x = x;
            this.y = y;
            this.vx = vx;
            this.vy = vy;
            this.size = size;
            this.maxLife = life;
            this.life = life;
            this.shade = shade;
            this.dead = false;
        }

        update(dt) {
            this.x += this.vx * dt;
            this.y += this.vy * dt;
            this.vx *= 0.95;
            this.vy *= 0.95;
            this.life -= dt;
            if (this.life <= 0) this.dead = true;
        }

        draw(ctx) {
            const alpha = clamp(this.life / this.maxLife, 0, 1);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.shade;
            ctx.fillRect(this.x | 0, this.y | 0, this.size, this.size);
            ctx.globalAlpha = 1;
        }
    }

    class FloatingText {
        constructor(x, y, text, color = "#e8e8f2") {
            this.x = x;
            this.y = y;
            this.text = text;
            this.color = color;
            this.life = 0.92;
            this.maxLife = 0.92;
            this.dead = false;
        }

        update(dt) {
            this.y -= 30 * dt;
            this.life -= dt;
            if (this.life <= 0) this.dead = true;
        }

        draw(ctx) {
            ctx.save();
            ctx.globalAlpha = clamp(this.life / this.maxLife, 0, 1);
            ctx.fillStyle = this.color;
            ctx.font = '11px "AtariArcade", Consolas, monospace';
            ctx.textAlign = "center";
            ctx.fillText(this.text, this.x | 0, this.y | 0);
            ctx.restore();
        }
    }

    function spawnRetroExplosion(particlesArray, x, y, scale = 1) {
        if (particlesArray.length >= MAX_PARTICLES) return;
        const shades = ["#ffffff", "#d8d8e4", "#9898a8", "#5c5c6c"];
        const ringCount = Math.min(20, Math.round(12 * scale));
        for (let i = 0; i < ringCount; i++) {
            if (particlesArray.length >= MAX_PARTICLES) break;
            const angle = (i / ringCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
            const speed = (70 + Math.random() * 105) * scale;
            const pSize = i % 2 === 0 ? 5 : 4;
            particlesArray.push(
                new PixelParticle(
                    x,
                    y,
                    Math.cos(angle) * speed,
                    Math.sin(angle) * speed,
                    pSize,
                    0.32 + Math.random() * 0.25,
                    shades[i % shades.length]
                )
            );
        }
        particlesArray.push(new PixelParticle(x - 4, y - 4, 0, 0, 8, 0.14, "#ffffff"));
    }

    // Mermi isabet ettiğinde çıkan keskin vuruş kıvılcımı
    function spawnImpactSparks(particlesArray, x, y) {
        if (particlesArray.length >= MAX_PARTICLES - 4) return;
        for (let i = 0; i < 4; i++) {
            const ang = Math.PI * 0.25 + (i / 3) * Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;
            const spd = 95 + Math.random() * 75;
            particlesArray.push(
                new PixelParticle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, 3, 0.16, "#ffffff")
            );
        }
    }

    window.ENTITIES = {
        Starfield,
        Projectile,
        ShockwaveRing,
        Player,
        Asteroid,
        FormationEnemy,
        BossEnemy,
        Pickup,
        PixelParticle,
        FloatingText,
        spawnRetroExplosion,
        spawnImpactSparks
    };
})();
