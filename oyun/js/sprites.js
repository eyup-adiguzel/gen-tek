/* ==========================================================================
   sprites.js — Piksel Matris Çizimleri (Türk İHA/SİHA Filosu, Atari Düşmanlar, Bosslar)
   Karakter kodları:
     '.' : Boş (Şeffaf)
     '#' : Ana parlak kırık beyaz (#f0f0f6)
     '+' : Orta gümüş gri (#9898a6)
     '-' : Koyu metalik gri (#52525e)
     '@' : Parlak çekirdek / kokpit / sensör (#ffffff)
   ========================================================================== */

(function () {
    const COLOR_MAP = {
        "#": "#ececf4",
        "+": "#9696a6",
        "-": "#4d4d5a",
        "@": "#ffffff"
    };

    const ENEMY_COLOR_MAP = {
        "#": "#cbcbd8",
        "+": "#7e7e8e",
        "-": "#444452",
        "@": "#f4f4fc"
    };

    // Türk İHA / SİHA Piksel Matrisleri (Üstten Görünüm - Retro Piksel Sanat)
    const SHIP_MATRICES = {
        // 1. BAYRAKTAR TB2: İnce gövde, düz uzun kanatlar, ikonik çift bumlu ters-V kuyruk
        tb2: [
            ".......@.......",
            "......###......",
            "......#@#......",
            "......###......",
            "..###########..",
            "###############",
            "++..+.###.+..++",
            "....+..#..+....",
            "....+..+..+....",
            "....+.....+....",
            ".....+++++.....",
            "......+#+......"
        ],

        // 2. BAYRAKTAR TB3: Daha geniş katlanır kanat uçları, pilon mühimmatları, güçlü gövde
        tb3: [
            "........@........",
            ".......###.......",
            ".......#@#.......",
            "......#####......",
            ".###############.",
            "#################",
            "#-+..+#####+..+-#",
            ".....+.###.+.....",
            ".....+..#..+.....",
            ".....+.....+.....",
            "......+++++......",
            ".......###......."
        ],

        // 3. TUSAŞ AKSUNGUR: Çift motorlu kanat nacelleri, çift uzun kuyruk bumu, ağır gövde
        aksungur: [
            "........@........",
            ".......###.......",
            "....@..#@#..@....",
            "....##.###.##....",
            ".###############.",
            "#################",
            "++..##.###.##..++",
            "....++.###.++....",
            "....++..#..++....",
            "....++.....++....",
            "....#########....",
            "....+.......+...."
        ],

        // 4. BAYRAKTAR AKINCI: Keskin burun, açılı martı kanat, çift turboprop motor, çapraz kuyruk
        akinci: [
            "........@........",
            ".......###.......",
            ".......#@#.......",
            "....@..###..@....",
            "...###.###.###...",
            ".###############.",
            "####+..###..+####",
            "##.....###.....##",
            ".......###.......",
            "......+###+......",
            ".....##.#.##.....",
            "....+...#...+...."
        ],

        // 5. TUSAŞ ANKA-3: Kuyruksuz hayalet uçan kanat (Delta/Bumerang formu)
        anka3: [
            "........@........",
            ".......###.......",
            "......##@##......",
            ".....#######.....",
            "....#########....",
            "...###########...",
            "..#############..",
            ".######+-+######.",
            "#####..+-+..#####",
            "###....+@+....###",
            "#...............#"
        ],

        // 6. BAYRAKTAR KIZILELMA: Ön kanardlar + keskin delta kanat + çift dikey kuyruk + jet nozülü
        kizilelma: [
            "........@........",
            ".......###.......",
            ".......#@#.......",
            ".....#######.....",
            "...##..###..##...",
            "......#####......",
            "....#########....",
            "..#############..",
            ".###############.",
            "###..#######..###",
            "....##.###.##....",
            "...+...+@+...+..."
        ]
    };

    // Yardımcı Mini Sürü İHA (Wingman)
    const WINGMAN_MATRIX = [
        "...#...",
        "..###..",
        "#######",
        ".+.#.+.",
        "..+#+.."
    ];

    // Referans Atari Görselinden İlham Alan 2 Kare Animasyonlu Düşman Gemileri
    const ENEMY_MATRICES = {
        // Klasik Atari Böcek/İstilacı (Referans görseldeki ikonik 11x8 piksel yapı)
        invaderA: [
            [
                "..#.....#..",
                "...#...#...",
                "..#######..",
                ".##.###.##.",
                "###########",
                "#.#######.#",
                "#.#.....#.#",
                "...##.##..."
            ],
            [
                "..#.....#..",
                "#..#...#..#",
                "#.#######.#",
                "###.###.###",
                "###########",
                "..#######..",
                "...#...#...",
                "..#.....#.."
            ]
        ],

        // Dalış Yapan Avcı (Kamikaze / Galaga tarzı)
        invaderB: [
            [
                "....###....",
                "..#######..",
                ".##.@#@.##.",
                "###########",
                "..#######..",
                "...#.#.#...",
                "..#.....#..",
                ".#.......#."
            ],
            [
                "....###....",
                "..#######..",
                ".##.@#@.##.",
                "###########",
                "..#######..",
                "..#..#..#..",
                "...#...#...",
                "....#.#...."
            ]
        ],

        // Ağır Zırhlı Kruvazör (Çift Vuruşluk / Kalkanlı Elit)
        invaderC: [
            [
                "...#####...",
                ".#########.",
                "###.@#@.###",
                "###########",
                ".#########.",
                "..##.#.##..",
                ".##.....##.",
                "##.......##"
            ],
            [
                "...#####...",
                ".#########.",
                "###.@#@.###",
                "###########",
                ".#########.",
                "..##.#.##..",
                "..##...##..",
                "...#...#..."
            ]
        ]
    };

    // Dev Piksel BOSS Matrisi
    const BOSS_MATRIX = [
        "........########........",
        ".....##############.....",
        "...##################...",
        "..####..########..####..",
        ".#####..##@@@@##..#####.",
        "######..##@@@@##..######",
        "########################",
        "###.################.###",
        "##..###..######..###..##",
        "#...###...####...###...#",
        "....##.....##.....##....",
        "....@..............@...."
    ];

    // Önbellek (Offscreen Canvas) — Piksel netliğinde hızlı çizim için
    const cache = {};

    function buildCanvasFromMatrix(matrix, pixelSize, paletteMap) {
        const rows = matrix.length;
        const cols = matrix[0].length;
        const c = document.createElement("canvas");
        c.width = cols * pixelSize;
        c.height = rows * pixelSize;
        const ctx = c.getContext("2d");

        for (let r = 0; r < rows; r++) {
            const rowStr = matrix[r];
            for (let col = 0; col < cols; col++) {
                const ch = rowStr[col];
                if (ch !== "." && paletteMap[ch]) {
                    ctx.fillStyle = paletteMap[ch];
                    ctx.fillRect(col * pixelSize, r * pixelSize, pixelSize, pixelSize);
                }
            }
        }
        return c;
    }

    function getShipSprite(shipId, pixelSize = 3) {
        const key = `ship_${shipId}_${pixelSize}`;
        if (!cache[key]) {
            const mat = SHIP_MATRICES[shipId] || SHIP_MATRICES.tb2;
            cache[key] = buildCanvasFromMatrix(mat, pixelSize, COLOR_MAP);
        }
        return cache[key];
    }

    function getWingmanSprite(pixelSize = 2) {
        const key = `wing_${pixelSize}`;
        if (!cache[key]) {
            cache[key] = buildCanvasFromMatrix(WINGMAN_MATRIX, pixelSize, COLOR_MAP);
        }
        return cache[key];
    }

    function getEnemySprite(type, frame = 0, pixelSize = 3) {
        const f = frame % 2;
        const key = `enemy_${type}_${f}_${pixelSize}`;
        if (!cache[key]) {
            const frames = ENEMY_MATRICES[type] || ENEMY_MATRICES.invaderA;
            cache[key] = buildCanvasFromMatrix(frames[f], pixelSize, ENEMY_COLOR_MAP);
        }
        return cache[key];
    }

    function getBossSprite(pixelSize = 6) {
        const key = `boss_${pixelSize}`;
        if (!cache[key]) {
            cache[key] = buildCanvasFromMatrix(BOSS_MATRIX, pixelSize, ENEMY_COLOR_MAP);
        }
        return cache[key];
    }

    // Prosedürel Piksel-Köşeli Göktaşı Oluşturucu (Her göktaşı kendine özgü kraterli form alır)
    function generateAsteroidShape(radius, seedPoints = 9) {
        const vertices = [];
        for (let i = 0; i < seedPoints; i++) {
            const angle = (i / seedPoints) * Math.PI * 2;
            const variance = 0.72 + Math.random() * 0.42;
            vertices.push({
                angle,
                dist: radius * variance
            });
        }
        return vertices;
    }

    window.SPRITES = {
        getShipSprite,
        getWingmanSprite,
        getEnemySprite,
        getBossSprite,
        generateAsteroidShape
    };
})();
