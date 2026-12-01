(function (global) {
    'use strict';

    const HOUR = 3600 * 1000;

    const CATEGORIES = [
        {
            id: 'halisaha',
            name: 'Halı Saha & Spor',
            shortName: 'Halı Saha',
            icon: '⚽',
            description: 'Kaleci, oyuncu eksiği, hakem ve maç organizasyonu'
        },
        {
            id: 'tasima',
            name: 'Taşımacılık & Hamallık',
            shortName: 'Taşıma & Hamallık',
            icon: '🚚',
            description: 'Evden eve nakliye, hamallık, depo ve yük taşıma'
        },
        {
            id: 'parttime',
            name: 'Part-Time & Günlük',
            shortName: 'Part-Time',
            icon: '⏱️',
            description: 'Garsonluk, etkinlik ekibi, kurye ve saha işleri'
        },
        {
            id: 'freelance',
            name: 'Freelance & Dijital',
            shortName: 'Freelance',
            icon: '💻',
            description: 'Logo, web tasarım, yazılım, video ve çeviri'
        },
        {
            id: 'ev-bakim',
            name: 'Ev, Tamirat & Ders',
            shortName: 'Ev & Tamirat',
            icon: '🛠️',
            description: 'Mobilya montaj, tamirat, özel ders ve temizlik'
        }
    ];

    const CITIES = [
        'İstanbul',
        'Ankara',
        'İzmir',
        'Bursa',
        'Antalya',
        'Eskişehir',
        'Kocaeli',
        'Uzaktan'
    ];

    const DEFAULT_USER = {
        id: 'user_me',
        name: 'Ahmet Yılmaz',
        city: 'İstanbul',
        rating: 4.9,
        completedJobs: 12
    };

    const DEMO_BIDDER_NAMES = [
        'Emre Demir',
        'Burak Kaya',
        'Mert Aydın',
        'Selin Arslan',
        'Kaan Şahin',
        'Oğuzhan Çelik',
        'Yusuf Koç',
        'Deniz Aksoy'
    ];

    function createSeedListings() {
        const now = Date.now();

        return [
            {
                id: 'lst_101',
                type: 'auction',
                title: 'Bu Akşam 21:00 Kadıköy Halı Saha — Acil Kaleci Aranıyor!',
                category: 'halisaha',
                city: 'İstanbul',
                district: 'Kadıköy',
                description:
                    'Hasanpaşa Mega Halı Saha tesislerinde 21:00-22:00 arası 7v7 maçımız var. Eldivenleri olan, oyunu yönlendirebilen kaleci arıyoruz. Maç ücreti ve su bizden. En uygun teklifi vereni hemen seçeceğiz.',
                tags: ['Halı Saha', 'Kaleci', 'Acil', '7v7'],
                ownerId: 'user_me',
                ownerName: 'Ahmet Yılmaz',
                ownerRating: 4.9,
                ownerJobs: 12,
                createdAt: now - 2.2 * HOUR,
                urgent: true,
                maxBudget: 750,
                endsAt: now + 3.2 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_101_1',
                        bidderId: 'usr_emre',
                        bidderName: 'Emre Demir',
                        bidderRating: 4.8,
                        bidderJobs: 27,
                        amount: 600,
                        duration: '20:40 sahada olurum',
                        note: 'Profesyonel eldivenim var, Kadıköy merkezdeyim 15 dakikada gelirim.',
                        createdAt: now - 1.5 * HOUR
                    },
                    {
                        id: 'bid_101_2',
                        bidderId: 'usr_yusuf',
                        bidderName: 'Yusuf Koç',
                        bidderRating: 4.9,
                        bidderJobs: 43,
                        amount: 520,
                        duration: '20:45 oradayım',
                        note: 'Amatör küme kalecisiyim, haftada 4 gün maça çıkıyorum.',
                        createdAt: now - 1.0 * HOUR
                    },
                    {
                        id: 'bid_101_3',
                        bidderId: 'usr_mert',
                        bidderName: 'Mert Aydın',
                        bidderRating: 5.0,
                        bidderJobs: 31,
                        amount: 450,
                        duration: '20:30 hazır',
                        note: 'Evim sahaya 5 dakika yürüme mesafesinde, formum yerinde.',
                        createdAt: now - 0.4 * HOUR
                    }
                ]
            },
            {
                id: 'lst_102',
                type: 'auction',
                title: "3+1 Evden Eve Taşımacılık — Bakırköy'den Ataşehir'e",
                category: 'tasima',
                city: 'İstanbul',
                district: 'Bakırköy',
                description:
                    'Bakırköy Zuhuratbaba 3. kattan (asansör yok) Ataşehir 6. kata (yük asansörlü) 3+1 ev eşyası taşınacak. Beyaz eşya ve gardırop söküm-kurulum dahil. En uygun ve güvenilir ekibi seçeceğiz.',
                tags: ['Evden Eve', 'Nakliye', 'Asansörlü', '3+1'],
                ownerId: 'user_me',
                ownerName: 'Ahmet Yılmaz',
                ownerRating: 4.9,
                ownerJobs: 12,
                createdAt: now - 6 * HOUR,
                urgent: false,
                maxBudget: 14500,
                endsAt: now + 18 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_102_1',
                        bidderId: 'usr_nak1',
                        bidderName: 'Kardeşler Nakliyat Ekibi',
                        bidderRating: 4.7,
                        bidderJobs: 64,
                        amount: 13200,
                        duration: '1 günde teslim',
                        note: '4 kişilik ekip, kapalı kasa araç ve patpat ambalaj dahil.',
                        createdAt: now - 4 * HOUR
                    },
                    {
                        id: 'bid_102_2',
                        bidderId: 'usr_nak2',
                        bidderName: 'Anadolu Ekspres Taşıma',
                        bidderRating: 4.9,
                        bidderJobs: 88,
                        amount: 12400,
                        duration: 'Sabah 09:00 başlarız',
                        note: 'Marangoz ustamız ekip içinde, sigortalı taşıma yapıyoruz.',
                        createdAt: now - 2.5 * HOUR
                    },
                    {
                        id: 'bid_102_3',
                        bidderId: 'usr_nak3',
                        bidderName: 'Hızlı Taşı Ekibi',
                        bidderRating: 4.8,
                        bidderJobs: 39,
                        amount: 11800,
                        duration: '6 saatte tamamlanır',
                        note: '5 kişiyiz, streç ve kolileme desteği fiyata dahildir.',
                        createdAt: now - 1.2 * HOUR
                    }
                ]
            },
            {
                id: 'lst_103',
                type: 'auction',
                title: '2 Saatlik Depo Boşaltma ve Hamallık (2 Kişi)',
                category: 'tasima',
                city: 'Ankara',
                district: 'Çankaya',
                description:
                    'Kızılay civarındaki ofis depomuzda bulunan yaklaşık 40 adet arşiv kolisi ve 6 masa zemin kattaki araca taşınacak. 2 güçlü arkadaş için 2 saatlik nakit iş.',
                tags: ['Hamallık', 'Günlük İş', 'Ofis Taşıma'],
                ownerId: 'usr_murat',
                ownerName: 'Murat Tekin',
                ownerRating: 4.8,
                ownerJobs: 19,
                createdAt: now - 3 * HOUR,
                urgent: true,
                maxBudget: 2000,
                endsAt: now + 5 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_103_1',
                        bidderId: 'usr_ham1',
                        bidderName: 'Oğuzhan Çelik & Ekibi',
                        bidderRating: 4.9,
                        bidderJobs: 51,
                        amount: 1850,
                        duration: '1 saatte hazırız',
                        note: '2 kişiyiz, el arabamız da var, hızlıca indiririz.',
                        createdAt: now - 2 * HOUR
                    },
                    {
                        id: 'bid_103_2',
                        bidderId: 'usr_ham2',
                        bidderName: 'Caner Yıldız',
                        bidderRating: 4.7,
                        bidderJobs: 22,
                        amount: 1650,
                        duration: 'Bugün 17:00',
                        note: 'Arkadaşımla beraber geliriz, koli taşıma tecrübemiz çok.',
                        createdAt: now - 1.3 * HOUR
                    },
                    {
                        id: 'bid_103_3',
                        bidderId: 'usr_ham3',
                        bidderName: 'Barış & Kerem',
                        bidderRating: 4.8,
                        bidderJobs: 16,
                        amount: 1500,
                        duration: '30 dk içinde oradayız',
                        note: 'Öğrenciyiz, Kızılay metroya yakınız, hemen başlayabiliriz.',
                        createdAt: now - 0.5 * HOUR
                    }
                ]
            },
            {
                id: 'lst_104',
                type: 'auction',
                title: 'Beşiktaş 7v7 Halı Saha Maçı — 1 Orta Saha / Forvet Eksiği',
                category: 'halisaha',
                city: 'İstanbul',
                district: 'Beşiktaş',
                description:
                    'Çırağan halı sahada saat 22:00 maçımıza son anda 1 kişi eksildi. Kondisyonu iyi, pas oyunu oynayan bir arkadaş arıyoruz. Saha parası ödemeyecek, üstüne maç ücretini alacak.',
                tags: ['Halı Saha', 'Oyuncu Eksiği', 'Orta Saha'],
                ownerId: 'usr_onur',
                ownerName: 'Onur Karahan',
                ownerRating: 4.7,
                ownerJobs: 9,
                createdAt: now - 1.5 * HOUR,
                urgent: true,
                maxBudget: 400,
                endsAt: now + 2 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_104_1',
                        bidderId: 'usr_kaan',
                        bidderName: 'Kaan Şahin',
                        bidderRating: 4.9,
                        bidderJobs: 18,
                        amount: 350,
                        duration: '21:45 sahadayım',
                        note: 'Haftada 3 maç yapıyorum, kramponum ve çorabım hazır.',
                        createdAt: now - 0.9 * HOUR
                    },
                    {
                        id: 'bid_104_2',
                        bidderId: 'usr_berk',
                        bidderName: 'Berkay Tunç',
                        bidderRating: 4.6,
                        bidderJobs: 11,
                        amount: 280,
                        duration: '21:40 oradayım',
                        note: 'Ortaköyde oturuyorum, koştururum pas dağıtırım.',
                        createdAt: now - 0.3 * HOUR
                    }
                ]
            },
            {
                id: 'lst_105',
                type: 'auction',
                title: 'Hafta Sonu Festival Alanı Part-Time Ekip Görevlisi',
                category: 'parttime',
                city: 'İzmir',
                district: 'Bornova',
                description:
                    'Cumartesi 12:00-20:00 arası kahve standımızda bileklik kontrolü ve yönlendirme yapacak güler yüzlü part-time ekip arkadaşı arıyoruz. Yemek ve ulaşım sağlanacaktır.',
                tags: ['Part-Time', 'Etkinlik', 'Hafta Sonu'],
                ownerId: 'usr_zeynep',
                ownerName: 'Zeynep Akın',
                ownerRating: 5.0,
                ownerJobs: 14,
                createdAt: now - 8 * HOUR,
                urgent: false,
                maxBudget: 1600,
                endsAt: now + 28 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_105_1',
                        bidderId: 'usr_pt1',
                        bidderName: 'Ece Yüksel',
                        bidderRating: 4.9,
                        bidderJobs: 21,
                        amount: 1450,
                        duration: 'Tam gün müsait',
                        note: 'Daha önce 5 büyük İzmir festivalinde stand sorumlusuydum.',
                        createdAt: now - 5 * HOUR
                    },
                    {
                        id: 'bid_105_2',
                        bidderId: 'usr_pt2',
                        bidderName: 'Tuna Özdemir',
                        bidderRating: 4.8,
                        bidderJobs: 12,
                        amount: 1300,
                        duration: 'Bornova metro yakını',
                        note: 'İngilizcem iyi, festival tecrübem var.',
                        createdAt: now - 3 * HOUR
                    },
                    {
                        id: 'bid_105_3',
                        bidderId: 'usr_pt3',
                        bidderName: 'Selin Arslan',
                        bidderRating: 4.9,
                        bidderJobs: 25,
                        amount: 1200,
                        duration: 'Cumartesi uygun',
                        note: 'Ege Üniversitesi öğrencisiyim, enerjik ve dakik çalışırım.',
                        createdAt: now - 1 * HOUR
                    }
                ]
            },
            {
                id: 'lst_106',
                type: 'auction',
                title: 'Butik Kafe İçin Modern Logo ve QR Menü Tasarımı',
                category: 'freelance',
                city: 'Uzaktan',
                district: 'Online',
                description:
                    'Yeni açılacak 3. nesil kahve dükkanımız için minimalist logo, bardak baskı mockup ve mobil uyumlu tek sayfa QR menü tasarımı yaptırmak istiyoruz. Revize hakları dahil teklif veriniz.',
                tags: ['Logo Tasarım', 'QR Menü', 'Freelance', 'Grafik'],
                ownerId: 'usr_kafe',
                ownerName: 'Deniz Roast Co.',
                ownerRating: 4.8,
                ownerJobs: 7,
                createdAt: now - 10 * HOUR,
                urgent: false,
                maxBudget: 3500,
                endsAt: now + 48 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_106_1',
                        bidderId: 'usr_fl1',
                        bidderName: 'Alper Grafik',
                        bidderRating: 4.9,
                        bidderJobs: 62,
                        amount: 3100,
                        duration: '3 gün teslim',
                        note: '3 alternatif logo + baskıya hazır vektörel dosyalar + QR tasarım.',
                        createdAt: now - 7 * HOUR
                    },
                    {
                        id: 'bid_106_2',
                        bidderId: 'usr_fl2',
                        bidderName: 'İrem Studio',
                        bidderRating: 5.0,
                        bidderJobs: 48,
                        amount: 2750,
                        duration: '4 gün teslim',
                        note: 'Kafe markalaşması portfolyomu paylaşabilirim, sınırsız küçük revize.',
                        createdAt: now - 5 * HOUR
                    },
                    {
                        id: 'bid_106_3',
                        bidderId: 'usr_fl3',
                        bidderName: 'Sarp Design',
                        bidderRating: 4.7,
                        bidderJobs: 19,
                        amount: 2400,
                        duration: '2 gün teslim',
                        note: 'Figma ve Illustrator üzerinden temiz, modern tasarım teslim ederim.',
                        createdAt: now - 2.4 * HOUR
                    },
                    {
                        id: 'bid_106_4',
                        bidderId: 'usr_fl4',
                        bidderName: 'Buse Kaya',
                        bidderRating: 4.8,
                        bidderJobs: 33,
                        amount: 2150,
                        duration: '3 gün teslim',
                        note: 'Menü QR kodu dahil responsive web sayfasını da hazırlarım.',
                        createdAt: now - 1.1 * HOUR
                    }
                ]
            },
            {
                id: 'lst_107',
                type: 'auction',
                title: 'Acil 1+1 Öğrenci Evi Eşya İndirme / Hamallık',
                category: 'tasima',
                city: 'Bursa',
                district: 'Nilüfer',
                description:
                    'Görükle 4. kat daireden çamaşır makinesi, buzdolabı, L koltuk ve 10 koli aşağıda bekleyen kamyonete indirilecek. 2 kişi gerekiyor.',
                tags: ['Hamallık', 'Öğrenci Evi', 'Bursa'],
                ownerId: 'usr_tarik',
                ownerName: 'Tarık Eren',
                ownerRating: 4.6,
                ownerJobs: 5,
                createdAt: now - 4 * HOUR,
                urgent: true,
                maxBudget: 2500,
                endsAt: now + 9 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_107_1',
                        bidderId: 'usr_brs1',
                        bidderName: 'Nilüfer Taşıma Ekibi',
                        bidderRating: 4.8,
                        bidderJobs: 29,
                        amount: 2200,
                        duration: 'Yarın sabah 10:00',
                        note: 'Kayışlı taşıma aparatımız var, çiziksiz indiririz.',
                        createdAt: now - 2.5 * HOUR
                    },
                    {
                        id: 'bid_107_2',
                        bidderId: 'usr_brs2',
                        bidderName: 'Hakan & Samet',
                        bidderRating: 4.7,
                        bidderJobs: 15,
                        amount: 1950,
                        duration: 'Bugün akşam uygun',
                        note: 'Görükledeyiz, 2 kişi 1.5 saatte tamamlarız.',
                        createdAt: now - 1 * HOUR
                    }
                ]
            },
            {
                id: 'lst_108',
                type: 'auction',
                title: 'E-Ticaret İçin 25 Ürün Fotoğrafı Dekupe ve Rötuş',
                category: 'freelance',
                city: 'Uzaktan',
                district: 'Online',
                description:
                    'Trendyol ve web sitemiz için çekilen 25 adet ayakkabı/çanta görselinin arka plan temizliği, gölge ekleme ve renk düzenlemesi yapılacak.',
                tags: ['Photoshop', 'Dekupe', 'E-Ticaret'],
                ownerId: 'usr_moda',
                ownerName: 'ModaLine Mağaza',
                ownerRating: 4.9,
                ownerJobs: 21,
                createdAt: now - 12 * HOUR,
                urgent: false,
                maxBudget: 1800,
                endsAt: now + 36 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_108_1',
                        bidderId: 'usr_ret1',
                        bidderName: 'Cemre Çetin',
                        bidderRating: 4.9,
                        bidderJobs: 44,
                        amount: 1400,
                        duration: '24 saatte teslim',
                        note: '2000x2000 px yüksek çözünürlük PNG ve JPG olarak teslim.',
                        createdAt: now - 6 * HOUR
                    },
                    {
                        id: 'bid_108_2',
                        bidderId: 'usr_ret2',
                        bidderName: 'Tolga Vural',
                        bidderRating: 4.8,
                        bidderJobs: 26,
                        amount: 1150,
                        duration: '1 gün teslim',
                        note: 'Pen tool ile hatasız dekupe yaparım, 1 örnek ücretsiz.',
                        createdAt: now - 2 * HOUR
                    }
                ]
            },
            {
                id: 'lst_109',
                type: 'auction',
                title: 'IKEA 3 Kapaklı Gardırop ve Çalışma Masası Kurulumu',
                category: 'ev-bakim',
                city: 'İstanbul',
                district: 'Üsküdar',
                description:
                    'Kutuları açılmamış 1 adet PAX gardırop ve 1 adet çalışma masası kurulacak, gardırop duvara sabitlenecek. Şarjlı matkap ve el aletleri ustada olmalı.',
                tags: ['Mobilya Montaj', 'IKEA', 'Tamirat'],
                ownerId: 'usr_gizem',
                ownerName: 'Gizem Polat',
                ownerRating: 4.9,
                ownerJobs: 11,
                createdAt: now - 5 * HOUR,
                urgent: false,
                maxBudget: 1400,
                endsAt: now + 14 * HOUR,
                status: 'open',
                acceptedBidId: null,
                bids: [
                    {
                        id: 'bid_109_1',
                        bidderId: 'usr_mnt1',
                        bidderName: 'Usta Hasan',
                        bidderRating: 5.0,
                        bidderJobs: 95,
                        amount: 1200,
                        duration: 'Yarın 14:00',
                        note: 'Tüm Bosch profesyonel ekipmanım mevcut, 2 saatte kurarım.',
                        createdAt: now - 3 * HOUR
                    },
                    {
                        id: 'bid_109_2',
                        bidderId: 'usr_mnt2',
                        bidderName: 'Serkan Montaj',
                        bidderRating: 4.8,
                        bidderJobs: 47,
                        amount: 1050,
                        duration: 'Bugün 19:00 uygun',
                        note: 'PAX dolapları çok kurdum, dübel ve vidalar benden.',
                        createdAt: now - 1.4 * HOUR
                    }
                ]
            },

            // Boş zamanı olanların "Ben bu işi yaparım" ilanları (service)
            {
                id: 'lst_201',
                type: 'service',
                title: 'Lisanslı Amatör Kaleciyim — Hafta İçi 19:00 Sonrası Halı Sahaya Gelirim',
                category: 'halisaha',
                city: 'İstanbul',
                district: 'Kadıköy / Ataşehir',
                description:
                    '10 yıldır amatör liglerde kalecilik yapıyorum. Reflekslerim güçlüdür, takımı arkadan organize ederim. Kadıköy, Üsküdar, Ataşehir ve Maltepe sahalarına kendi aracımla 20 dakikada ulaşırım.',
                tags: ['Kaleci', 'Halı Saha', 'Boş Zaman', 'Lisanslı'],
                ownerId: 'usr_kaleci_pro',
                ownerName: 'Burak Kaya',
                ownerRating: 4.9,
                ownerJobs: 34,
                createdAt: now - 14 * HOUR,
                urgent: false,
                price: 450,
                priceUnit: 'Maç Başı',
                availability: 'Hafta içi 19:00-24:00 • Hafta sonu tüm gün',
                requests: []
            },
            {
                id: 'lst_202',
                type: 'service',
                title: '3 Kişilik Hızlı Hamal & Taşıma Ekibi — Panelvan Araçlı',
                category: 'tasima',
                city: 'İstanbul',
                district: 'Şişli / Tüm İstanbul',
                description:
                    'Boş zamanlarımızda ve hafta sonları parça eşya taşıma, öğrenci evi nakliyesi, depo boşaltma ve ağır yük hamallığı yapıyoruz. İhtiyaca göre 1, 2 veya 3 kişi olarak gelebiliriz.',
                tags: ['Hamal', 'Nakliye', 'Panelvan', 'Ekip'],
                ownerId: 'usr_hamal_team',
                ownerName: 'Mehmet Öz & Ekibi',
                ownerRating: 4.8,
                ownerJobs: 52,
                createdAt: now - 20 * HOUR,
                urgent: false,
                price: 700,
                priceUnit: 'Saatlik',
                availability: 'Her gün 08:00-22:00',
                requests: []
            },
            {
                id: 'lst_203',
                type: 'service',
                title: 'Üniversite Öğrencisiyim — Hafta Sonu Part-Time Garson, Fuar & Broşür',
                category: 'parttime',
                city: 'Ankara',
                district: 'Çankaya / Yenimahalle',
                description:
                    'ODTÜ İşletme 3. sınıf öğrencisiyim. Cuma akşamı, Cumartesi ve Pazar günleri boşum. Kafe servis, fuar hostesliği, anket veya günlük mağaza destek işlerinde çalışabilirim.',
                tags: ['Part-Time', 'Öğrenci', 'Garson', 'Fuar'],
                ownerId: 'usr_elif',
                ownerName: 'Elif Yıldırım',
                ownerRating: 4.9,
                ownerJobs: 19,
                createdAt: now - 16 * HOUR,
                urgent: false,
                price: 240,
                priceUnit: 'Saatlik',
                availability: 'Cuma 17:00+ • Cumartesi & Pazar tüm gün',
                requests: []
            },
            {
                id: 'lst_204',
                type: 'service',
                title: 'Freelance UI/UX & Web Tasarımcı — Hızlı Landing Page ve Logo',
                category: 'freelance',
                city: 'Uzaktan',
                district: 'Online',
                description:
                    'Akşamları ve hafta sonları boş zamanlarımda küçük işletmeler ve girişimler için modern HTML/CSS/JS web siteleri, Figma arayüzleri ve sosyal medya setleri hazırlıyorum.',
                tags: ['Web Tasarım', 'Figma', 'Frontend', 'Freelance'],
                ownerId: 'usr_dev',
                ownerName: 'Arda Kılıç',
                ownerRating: 5.0,
                ownerJobs: 41,
                createdAt: now - 24 * HOUR,
                urgent: false,
                price: 1500,
                priceUnit: 'İş Başı',
                availability: 'Hafta içi 18:30 sonrası • Hafta sonu',
                requests: []
            },
            {
                id: 'lst_205',
                type: 'service',
                title: 'Halı Saha Orta Saha / Defans — Eksik Kadroya Anında Yetişirim',
                category: 'halisaha',
                city: 'İzmir',
                district: 'Karşıyaka / Bostanlı',
                description:
                    'Akşamları spor yapmak ve ek gelir elde etmek için eksik halı saha kadrolarına katılıyorum. Dayanıklılığım yüksektir, 60 dakika tempo düşürmem.',
                tags: ['Halı Saha', 'Oyuncu', 'İzmir', 'Boş Zaman'],
                ownerId: 'usr_izmir_sp',
                ownerName: 'Deniz Aksoy',
                ownerRating: 4.7,
                ownerJobs: 23,
                createdAt: now - 18 * HOUR,
                urgent: false,
                price: 300,
                priceUnit: 'Maç Başı',
                availability: 'Her akşam 20:00 - 24:00',
                requests: []
            },
            {
                id: 'lst_206',
                type: 'service',
                title: 'Boş Zamanlarımda Mobilya Montaj, Raf Asma ve Ev Tamiratı Yaparım',
                category: 'ev-bakim',
                city: 'İstanbul',
                district: 'Maltepe / Kartal',
                description:
                    'Teknik lise mezunuyum, mesai dışında ve Pazar günleri gardırop kurulumu, TV ünitesi montajı, avize ve perde kornişi takma işlerini temiz ve uygun fiyata yapıyorum.',
                tags: ['Montaj', 'Tamirat', 'Matkap', 'Pazar Uygun'],
                ownerId: 'usr_usta',
                ownerName: 'Volkan Demirci',
                ownerRating: 4.8,
                ownerJobs: 28,
                createdAt: now - 28 * HOUR,
                urgent: false,
                price: 450,
                priceUnit: 'İş Başı',
                availability: 'Hafta içi 17:30+ • Pazar tüm gün',
                requests: []
            }
        ];
    }

    global.CKData = {
        CATEGORIES,
        CITIES,
        DEFAULT_USER,
        DEMO_BIDDER_NAMES,
        createSeedListings
    };
})(window);
