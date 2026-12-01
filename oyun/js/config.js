/* ==========================================================================
   config.js — Renk Paleti, SİHA Filosu (Bağımsız Seviye & Özel Yetenekler) ve Tablolar
   ========================================================================== */

window.GAME_CONFIG = {
    WIDTH: 540,
    HEIGHT: 860,
    IS_MOBILE_LAYOUT: false,
    SAVE_KEY: "goktasi_siha_save_v2",
    LEGACY_SAVE_KEY: "goktasi_siha_save_v1",

    // Göz ağrısı oluşturmayan yumuşatılmış Siyah-Beyaz-Gümüş paleti
    PALETTE: {
        BG: "#0b0b0f",
        STAR_DIM: "#2c2c36",
        STAR_MID: "#4e4e5c",
        ASTEROID_FILL: "#1d1d24",
        ASTEROID_LIGHT: "#9c9caa",
        ASTEROID_DARK: "#52525e",
        ENEMY_MAIN: "#c4c4d0",
        ENEMY_ACCENT: "#70707e",
        ENEMY_CORE: "#ededf4",
        PLAYER_MAIN: "#f0f0f6",
        PLAYER_ACCENT: "#9898a6",
        PLAYER_THRUST: "#dcdce6",
        BULLET_PLAYER: "#ffffff",
        BULLET_TRAIL: "#9494a8",
        BULLET_ENEMY: "#b8b8c6",
        COIN: "#ffd54a",
        COIN_EDGE: "#d99014",
        COIN_GLOW: "rgba(255, 213, 74, 0.85)",
        POWER_SHIELD: "#38bdf8",
        POWER_OVERDRIVE: "#fb923c",
        POWER_REPAIR: "#4ade80",
        SHIELD: "rgba(56, 189, 248, 0.45)"
    },

    // Neon parlama (shadowBlur) limitleri — Hem göz konforu hem sıfır FPS düşüşü için optimize
    GLOW_MODES: {
        off: { bullet: 0, player: 0, coin: 0, boss: 0, explosion: 0, label: "KAPALI" },
        low: { bullet: 3, player: 2, coin: 3, boss: 4, explosion: 2, label: "DÜŞÜK" },
        balanced: { bullet: 6, player: 4, coin: 5, boss: 7, explosion: 4, label: "DENGELİ" }
    },

    // Türkiye'nin İHA / SİHA Filosu
    // Her aracın kendi bağımsız seviyesi (Uçak Sv.), kendi yükseltmeleri ve kendine özgü [Q] özel yeteneği vardır!
    SHIPS: [
        {
            id: "tb2",
            name: "BAYRAKTAR TB2",
            role: "Taktik SİHA",
            reqFleetLevel: 1, // Açmak için filodaki herhangi bir SİHA'da ulaşılan maks seviye
            cost: 0,
            speed: 298,
            baseHp: 3,
            damageMult: 1.0,
            fireRateMult: 1.0,
            hitboxRadius: 14,
            weaponType: "standard",
            specialId: "maml_strike",
            specialName: "MAM-L NOKTA ATIŞI",
            specialCooldown: 9.5,
            specialDesc: "[Q] MAM-L Lazer Güdümlü Nokta Atışı: En güçlü hedeflere kilitlenen hassas füzeler ateşler.",
            desc: "Ters-V kuyruk yapısıyla çevik başlangıç SİHA'sı. Kendi seviyesi arttıkça MAM-L kapasitesi büyür."
        },
        {
            id: "tb3",
            name: "BAYRAKTAR TB3",
            role: "Donanma SİHA",
            reqFleetLevel: 3,
            cost: 220,
            speed: 328,
            baseHp: 4,
            damageMult: 1.16,
            fireRateMult: 1.15,
            hitboxRadius: 14,
            weaponType: "rapid_twin",
            specialId: "rapid_barrage",
            specialName: "SERİ ROKET YAĞMURU",
            specialCooldown: 10.5,
            specialDesc: "[Q] Kanat Altı Roket Yağmuru: 2.6 sn boyunca kesintisiz ikiz roket yaylımı ve 2x ateş hızı sağlar.",
            desc: "Katlanır uzun kanat yapısı ve yüksek manevra kabiliyetiyle yoğun ateş baskısı kurar."
        },
        {
            id: "aksungur",
            name: "TUSAŞ AKSUNGUR",
            role: "Ağır Zırhlı SİHA",
            reqFleetLevel: 5,
            cost: 520,
            speed: 288,
            baseHp: 5,
            damageMult: 1.40,
            fireRateMult: 1.08,
            hitboxRadius: 16,
            weaponType: "heavy_dual",
            specialId: "emp_shockwave",
            specialName: "EMP ŞOK & KALKAN",
            specialCooldown: 12.0,
            specialDesc: "[Q] EMP Şok Dalgası: Tüm düşman mermilerini siler, alan hasarı verir ve koruyucu kalkan açar.",
            desc: "Çift motorlu ağır mühimmat platformu. Savunma ve alan temizlemede filonun kalesidir."
        },
        {
            id: "akinci",
            name: "BAYRAKTAR AKINCI",
            role: "Taarruzi Ağır SİHA",
            reqFleetLevel: 7,
            cost: 1050,
            speed: 318,
            baseHp: 6,
            damageMult: 1.72,
            fireRateMult: 1.18,
            hitboxRadius: 16,
            weaponType: "spread_som",
            specialId: "som_cruise",
            specialName: "SOM SEYİR FÜZESİ",
            specialCooldown: 11.0,
            specialDesc: "[Q] SOM Seyir Füzesi: Çarptığı alanda devasa şok patlaması yaratan zırh delici ağır füzeler fırlatır.",
            desc: "Martı kanat mimarisi; normal atışlarına ek açılı roketler ve yıkıcı SOM seyir füzesi taşır."
        },
        {
            id: "anka3",
            name: "TUSAŞ ANKA-3",
            role: "Hayalet Uçan Kanat",
            reqFleetLevel: 10,
            cost: 1850,
            speed: 358,
            baseHp: 6,
            damageMult: 2.02,
            fireRateMult: 1.26,
            hitboxRadius: 12,
            weaponType: "pierce_pulse",
            specialId: "phantom_beam",
            specialName: "HAYALET PLAZMA IŞINI",
            specialCooldown: 11.5,
            specialDesc: "[Q] Hayalet Plazma Işını: Kısa süreli görünmezlik açar ve ekranı boydan boya delen lazer sütunu ateşler.",
            desc: "Kuyruksuz delta-kanat hayalet tasarım: Küçük vurulma alanı ve hedefleri delen darbe topu."
        },
        {
            id: "kizilelma",
            name: "BAYRAKTAR KIZILELMA",
            role: "İnsansız Savaş Uçağı",
            reqFleetLevel: 13,
            cost: 3200,
            speed: 388,
            baseHp: 7,
            damageMult: 2.45,
            fireRateMult: 1.38,
            hitboxRadius: 13,
            weaponType: "omni_seeker",
            specialId: "supersonic_swarm",
            specialName: "SÜPERSONİK SÜRÜ SALVOSU",
            specialCooldown: 10.0,
            specialDesc: "[Q] Süpersonik Sürü: Tüm hedeflere kilitlenen çoklu hava-hava füzesi saçar ve süpersonik hız açar.",
            desc: "Kanard-delta insansız jet savaş uçağı. Filonun en üstün hava hakimiyet platformu."
        }
    ],

    // Her SİHA için ayrı ayrı geliştirilen sistem yükseltmeleri (O SİHA'nın kendi Uçak Seviyesini ister)
    UPGRADES: [
        {
            id: "damage",
            name: "Mühimmat Kalibresi",
            desc: "Bu SİHA'nın ana silah ve özel yetenek hasarını %20 artırır.",
            maxTier: 10,
            reqLevelBase: 1,
            reqLevelStep: 1,
            baseCost: 45,
            costScale: 1.50
        },
        {
            id: "fireRate",
            name: "Atış Kontrol Sistemi",
            desc: "Bu SİHA'nın saniyedeki mermi atış hızını %14 artırır.",
            maxTier: 10,
            reqLevelBase: 1,
            reqLevelStep: 1,
            baseCost: 50,
            costScale: 1.50
        },
        {
            id: "multiShot",
            name: "Çoklu Namlu & Pilon",
            desc: "Bu SİHA'nın aynı anda ateşlediği namlu sayısını artırır (1 → 5).",
            maxTier: 4,
            reqLevelBase: 2,
            reqLevelStep: 2,
            baseCost: 150,
            costScale: 2.25
        },
        {
            id: "hull",
            name: "Kompozit Gövde Zırhı",
            desc: "Bu SİHA'nın maksimum zırh/can kapasitesini +1 artırır.",
            maxTier: 5,
            reqLevelBase: 2,
            reqLevelStep: 2,
            baseCost: 115,
            costScale: 1.80
        },
        {
            id: "magnet",
            name: "Manyetik Toplayıcı",
            desc: "Bu SİHA'nın düşen paraları (◈) uzaktan çekme menzilini genişletir.",
            maxTier: 6,
            reqLevelBase: 2,
            reqLevelStep: 2,
            baseCost: 60,
            costScale: 1.58
        },
        {
            id: "wingman",
            name: "Sürü Mini-İHA Desteği",
            desc: "Bu SİHA'nın kanatlarında uçup otomatik ateş eden yardımcı dronlar ekler.",
            maxTier: 2,
            reqLevelBase: 4,
            reqLevelStep: 3,
            baseCost: 320,
            costScale: 2.50
        },
        {
            id: "special",
            name: "Özel Yetenek Modülü [Q]",
            desc: "Bu SİHA'nın kendine özgü [Q] özel yeteneğini güçlendirir ve dolumunu hızlandırır.",
            maxTier: 5,
            reqLevelBase: 2,
            reqLevelStep: 2,
            baseCost: 130,
            costScale: 1.72
        }
    ],

    createDefaultShipState(shipDef) {
        // Her yeni açılan SİHA kendi Sv. 1 seviyesinden ve kendi yükseltmelerinden başlar
        const bonusBase = Math.max(0, Math.floor((shipDef.reqFleetLevel - 1) * 0.15));
        return {
            level: 1,
            xp: 0,
            upgrades: {
                damage: bonusBase,
                fireRate: 0,
                multiShot: 0,
                hull: 0,
                magnet: 0,
                wingman: 0,
                special: 0
            }
        };
    },

    // Uçak seviyesi (Level) için gereken XP hesabı
    xpForLevel(level) {
        return Math.floor(85 * Math.pow(level, 1.28));
    },

    // Yükseltme kademesi için gereken Uçak Seviyesi ve Para hesabı
    getUpgradeRequirements(upgradeDef, currentTier) {
        const nextTier = currentTier + 1;
        const reqLevel = upgradeDef.reqLevelBase + currentTier * upgradeDef.reqLevelStep;
        const cost = Math.floor(upgradeDef.baseCost * Math.pow(upgradeDef.costScale, currentTier));
        return { nextTier, reqLevel, cost };
    }
};
