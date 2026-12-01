(function (global) {
    'use strict';

    const STORAGE_KEY = 'caliskazan_state_v1';

    let state = null;

    function clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function createInitialState() {
        return {
            currentUser: clone(global.CKData.DEFAULT_USER),
            listings: global.CKData.createSeedListings(),
            favorites: ['lst_201']
        };
    }

    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            console.warn('localStorage kaydedilemedi:', err);
        }
    }

    function init() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.listings) && parsed.currentUser) {
                    state = parsed;
                    if (!Array.isArray(state.favorites)) {
                        state.favorites = [];
                    }
                    return state;
                }
            }
        } catch (err) {
            console.warn('Kayıtlı veri okunamadı, varsayılan yükleniyor:', err);
        }

        state = createInitialState();
        save();
        return state;
    }

    function getState() {
        if (!state) {
            init();
        }
        return state;
    }

    function getListingById(id) {
        return getState().listings.find((item) => item.id === id) || null;
    }

    function getLowestBid(listing) {
        if (!listing || listing.type !== 'auction' || !Array.isArray(listing.bids) || listing.bids.length === 0) {
            return null;
        }
        return listing.bids.reduce((min, bid) => (bid.amount < min.amount ? bid : min), listing.bids[0]);
    }

    function getSortedBids(listing) {
        if (!listing || !Array.isArray(listing.bids)) {
            return [];
        }
        return [...listing.bids].sort((a, b) => {
            if (a.amount !== b.amount) return a.amount - b.amount;
            return a.createdAt - b.createdAt;
        });
    }

    function addListing(payload) {
        const current = getState();
        const now = Date.now();
        const id = 'lst_' + now + '_' + Math.random().toString(36).slice(2, 6);

        const base = {
            id,
            type: payload.type,
            title: String(payload.title || '').trim(),
            category: payload.category,
            city: payload.city,
            district: String(payload.district || '').trim() || 'Merkez',
            description: String(payload.description || '').trim(),
            tags: Array.isArray(payload.tags) ? payload.tags.slice(0, 6) : [],
            ownerId: current.currentUser.id,
            ownerName: current.currentUser.name,
            ownerRating: current.currentUser.rating,
            ownerJobs: current.currentUser.completedJobs,
            createdAt: now,
            urgent: Boolean(payload.urgent)
        };

        let listing;
        if (payload.type === 'auction') {
            const hours = Math.max(1, Number(payload.durationHours) || 12);
            listing = Object.assign(base, {
                maxBudget: Math.max(50, Math.round(Number(payload.maxBudget) || 500)),
                endsAt: now + hours * 3600 * 1000,
                status: 'open',
                acceptedBidId: null,
                bids: []
            });
        } else {
            listing = Object.assign(base, {
                price: Math.max(50, Math.round(Number(payload.price) || 300)),
                priceUnit: payload.priceUnit || 'İş Başı',
                availability: String(payload.availability || '').trim() || 'Esnek çalışma saatleri',
                requests: []
            });
        }

        current.listings.unshift(listing);
        save();
        return listing;
    }

    function deleteListing(listingId) {
        const current = getState();
        const target = getListingById(listingId);
        if (!target || target.ownerId !== current.currentUser.id) {
            return false;
        }
        current.listings = current.listings.filter((item) => item.id !== listingId);
        current.favorites = current.favorites.filter((favId) => favId !== listingId);
        save();
        return true;
    }

    function addBid(listingId, payload) {
        const current = getState();
        const listing = getListingById(listingId);
        if (!listing || listing.type !== 'auction' || listing.status !== 'open') {
            return { ok: false, error: 'Bu açık artırma artık teklife kapalı.' };
        }

        const amount = Math.round(Number(payload.amount));
        if (!Number.isFinite(amount) || amount <= 0) {
            return { ok: false, error: 'Geçerli bir teklif tutarı giriniz.' };
        }
        if (amount > listing.maxBudget) {
            return {
                ok: false,
                error: `Teklifiniz tavan bütçe olan ₺${listing.maxBudget.toLocaleString('tr-TR')} tutarını aşamaz.`
            };
        }

        const bid = {
            id: 'bid_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            bidderId: payload.bidderId || current.currentUser.id,
            bidderName: payload.bidderName || current.currentUser.name,
            bidderRating: payload.bidderRating || current.currentUser.rating,
            bidderJobs: payload.bidderJobs != null ? payload.bidderJobs : current.currentUser.completedJobs,
            amount,
            duration: String(payload.duration || '').trim() || 'Hemen hazır',
            note: String(payload.note || '').trim() || 'İşi zamanında ve eksiksiz teslim edebilirim.',
            createdAt: Date.now()
        };

        listing.bids.push(bid);
        save();
        return { ok: true, bid, listing };
    }

    function simulateIncomingBid(listingId) {
        const listing = getListingById(listingId);
        if (!listing || listing.type !== 'auction' || listing.status !== 'open') {
            return { ok: false, error: 'Açık artırma kapalı.' };
        }

        const lowest = getLowestBid(listing);
        const baseline = lowest ? lowest.amount : listing.maxBudget;
        const step = Math.max(20, Math.round(baseline * 0.08));
        const nextAmount = Math.max(50, baseline - step);

        const names = global.CKData.DEMO_BIDDER_NAMES;
        const usedNames = new Set(listing.bids.map((b) => b.bidderName));
        const available = names.filter((n) => !usedNames.has(n));
        const pickedName =
            available.length > 0
                ? available[Math.floor(Math.random() * available.length)]
                : names[Math.floor(Math.random() * names.length)];

        const notes = [
            'Bölgeye çok yakınım, belirtilen saatte eksiksiz hazır olurum.',
            'Benzer işlerde yüksek puanım var, uygun fiyata hemen başlayabilirim.',
            'Tüm ekipmanım hazır, hızlı ve temiz teslimat sözü veriyorum.'
        ];

        return addBid(listingId, {
            bidderId: 'usr_demo_' + Math.random().toString(36).slice(2, 6),
            bidderName: pickedName,
            bidderRating: Number((4.6 + Math.random() * 0.4).toFixed(1)),
            bidderJobs: 8 + Math.floor(Math.random() * 35),
            amount: nextAmount,
            duration: 'Anında müsait',
            note: notes[Math.floor(Math.random() * notes.length)]
        });
    }

    function acceptBid(listingId, bidId) {
        const current = getState();
        const listing = getListingById(listingId);
        if (!listing || listing.type !== 'auction' || listing.ownerId !== current.currentUser.id) {
            return { ok: false, error: 'Bu işlem için yetkiniz yok.' };
        }
        const bid = listing.bids.find((b) => b.id === bidId);
        if (!bid) {
            return { ok: false, error: 'Seçilen teklif bulunamadı.' };
        }

        listing.status = 'awarded';
        listing.acceptedBidId = bidId;
        save();
        return { ok: true, listing, bid };
    }

    function reopenAuction(listingId) {
        const current = getState();
        const listing = getListingById(listingId);
        if (!listing || listing.type !== 'auction' || listing.ownerId !== current.currentUser.id) {
            return false;
        }
        listing.status = 'open';
        listing.acceptedBidId = null;
        save();
        return true;
    }

    function addServiceRequest(listingId, payload) {
        const current = getState();
        const listing = getListingById(listingId);
        if (!listing || listing.type !== 'service') {
            return { ok: false, error: 'Hizmet ilanı bulunamadı.' };
        }
        if (!Array.isArray(listing.requests)) {
            listing.requests = [];
        }

        const proposedPrice = Math.round(Number(payload.proposedPrice));
        if (!Number.isFinite(proposedPrice) || proposedPrice <= 0) {
            return { ok: false, error: 'Geçerli bir ücret teklifi giriniz.' };
        }

        const req = {
            id: 'req_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            requesterId: current.currentUser.id,
            requesterName: current.currentUser.name,
            proposedPrice,
            dateText: String(payload.dateText || '').trim() || 'Esnek tarih',
            note: String(payload.note || '').trim() || 'İlanınızla ilgileniyorum, detayları konuşalım.',
            createdAt: Date.now()
        };

        listing.requests.unshift(req);
        save();
        return { ok: true, request: req, listing };
    }

    function toggleFavorite(listingId) {
        const current = getState();
        const idx = current.favorites.indexOf(listingId);
        let added = false;
        if (idx === -1) {
            current.favorites.push(listingId);
            added = true;
        } else {
            current.favorites.splice(idx, 1);
        }
        save();
        return added;
    }

    function isFavorite(listingId) {
        return getState().favorites.includes(listingId);
    }

    function updateProfile({ name, city }) {
        const current = getState();
        const cleanName = String(name || '').trim();
        if (cleanName) {
            const oldId = current.currentUser.id;
            current.currentUser.name = cleanName;
            current.listings.forEach((lst) => {
                if (lst.ownerId === oldId) {
                    lst.ownerName = cleanName;
                }
                if (Array.isArray(lst.bids)) {
                    lst.bids.forEach((b) => {
                        if (b.bidderId === oldId) {
                            b.bidderName = cleanName;
                        }
                    });
                }
            });
        }
        if (city) {
            current.currentUser.city = city;
        }
        save();
        return current.currentUser;
    }

    function resetDemoData() {
        localStorage.removeItem(STORAGE_KEY);
        state = createInitialState();
        save();
        return state;
    }

    global.CKStore = {
        init,
        save,
        getState,
        getListingById,
        getLowestBid,
        getSortedBids,
        addListing,
        deleteListing,
        addBid,
        simulateIncomingBid,
        acceptBid,
        reopenAuction,
        addServiceRequest,
        toggleFavorite,
        isFavorite,
        updateProfile,
        resetDemoData
    };
})(window);
