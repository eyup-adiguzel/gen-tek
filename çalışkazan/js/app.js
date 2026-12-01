(function (global) {
    'use strict';

    const { CATEGORIES, CITIES } = global.CKData;
    const Store = global.CKStore;

    const uiState = {
        nav: 'all', // 'all' | 'auction' | 'service' | 'dashboard'
        dashboardTab: 'my-listings', // 'my-listings' | 'my-bids' | 'my-requests' | 'my-favorites'
        filters: {
            query: '',
            category: 'all',
            city: 'all',
            type: 'all', // 'all' | 'auction' | 'service'
            minPrice: '',
            maxPrice: '',
            urgentOnly: false,
            openOnly: false,
            sort: 'featured'
        },
        createType: 'auction',
        activeDetailId: null
    };

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatTRY(amount) {
        const num = Number(amount) || 0;
        return '₺' + num.toLocaleString('tr-TR');
    }

    function formatCountdown(endsAt) {
        const diff = endsAt - Date.now();
        if (diff <= 0) {
            return { text: 'Süre Doldu', expired: true };
        }
        const totalSec = Math.floor(diff / 1000);
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;

        const pad = (n) => String(n).padStart(2, '0');
        if (days > 0) {
            return { text: `${days}g ${pad(hours)}s ${pad(mins)}dk`, expired: false };
        }
        return { text: `${pad(hours)}s ${pad(mins)}dk ${pad(secs)}sn`, expired: false };
    }

    function formatRelativeTime(ts) {
        const diffMin = Math.max(1, Math.floor((Date.now() - ts) / 60000));
        if (diffMin < 60) return `${diffMin} dk önce`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${diffHr} saat önce`;
        const diffDay = Math.floor(diffHr / 24);
        return `${diffDay} gün önce`;
    }

    function getCategoryMeta(catId) {
        return CATEGORIES.find((c) => c.id === catId) || { id: catId, name: catId, shortName: catId, icon: '•' };
    }

    function getInitials(name) {
        const parts = String(name || 'CK').trim().split(/\s+/);
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }

    function triggerViewAnimation(el) {
        if (!el) return;
        el.classList.remove('view-enter');
        void el.offsetWidth;
        el.classList.add('view-enter');
    }

    function showToast(message) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const el = document.createElement('div');
        el.className = 'toast';
        el.textContent = message;
        container.appendChild(el);

        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(8px) scale(0.97)';
            el.style.transition = 'opacity 240ms cubic-bezier(0.4, 0, 0.2, 1), transform 240ms cubic-bezier(0.4, 0, 0.2, 1)';
            setTimeout(() => el.remove(), 260);
        }, 3000);
    }

    function populateSelects() {
        const cityTargets = ['heroCitySelect', 'filterCitySelect', 'createCity', 'profileCitySelect'];
        cityTargets.forEach((id) => {
            const select = document.getElementById(id);
            if (!select) return;
            const hasAllOption = id === 'heroCitySelect' || id === 'filterCitySelect';
            const options = hasAllOption ? '<option value="all">Tüm Şehirler</option>' : '';
            select.innerHTML =
                options +
                CITIES.map((city) => `<option value="${escapeHtml(city)}">${escapeHtml(city)}</option>`).join('');
        });

        const catFilter = document.getElementById('filterCategorySelect');
        if (catFilter) {
            catFilter.innerHTML =
                '<option value="all">Tüm Kategoriler</option>' +
                CATEGORIES.map(
                    (c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`
                ).join('');
        }

        const catCreate = document.getElementById('createCategory');
        if (catCreate) {
            catCreate.innerHTML = CATEGORIES.map(
                (c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`
            ).join('');
        }
    }

    function updateHeaderAndStats() {
        const state = Store.getState();
        const user = state.currentUser;
        const listings = state.listings;

        document.getElementById('headerUserAvatar').textContent = getInitials(user.name);
        document.getElementById('headerUserName').textContent = user.name;
        document.getElementById('headerUserCity').textContent = user.city;

        const openAuctions = listings.filter((l) => l.type === 'auction' && l.status === 'open');
        const services = listings.filter((l) => l.type === 'service');
        const totalBids = listings.reduce((sum, l) => sum + (l.bids ? l.bids.length : 0), 0);

        const myListingsCount = listings.filter((l) => l.ownerId === user.id).length;
        const myBidsCount = listings.reduce(
            (sum, l) => sum + (l.bids ? l.bids.filter((b) => b.bidderId === user.id).length : 0),
            0
        );

        document.getElementById('navAuctionCount').textContent = openAuctions.length;
        document.getElementById('navServiceCount').textContent = services.length;
        document.getElementById('navDashboardCount').textContent = myListingsCount + myBidsCount;

        const statsGrid = document.getElementById('heroStatsGrid');
        if (statsGrid) {
            const avgSavings = calculateAverageSavings(listings);
            statsGrid.innerHTML = `
                <div class="hero-stat-card">
                    <div class="hero-stat-value">${openAuctions.length}</div>
                    <div class="hero-stat-label">Aktif Açık Artırma</div>
                </div>
                <div class="hero-stat-card">
                    <div class="hero-stat-value">${services.length}</div>
                    <div class="hero-stat-label">Boş Zaman / Hizmet İlanı</div>
                </div>
                <div class="hero-stat-card">
                    <div class="hero-stat-value">${totalBids}</div>
                    <div class="hero-stat-label">Toplam Verilen Teklif</div>
                </div>
                <div class="hero-stat-card">
                    <div class="hero-stat-value">%${avgSavings}</div>
                    <div class="hero-stat-label">Ortalama Bütçe Tasarrufu</div>
                </div>
            `;
        }
    }

    function calculateAverageSavings(listings) {
        const ratios = [];
        listings.forEach((l) => {
            if (l.type === 'auction' && l.maxBudget > 0) {
                const low = Store.getLowestBid(l);
                if (low && low.amount < l.maxBudget) {
                    ratios.push(((l.maxBudget - low.amount) / l.maxBudget) * 100);
                }
            }
        });
        if (ratios.length === 0) return 18;
        return Math.round(ratios.reduce((a, b) => a + b, 0) / ratios.length);
    }

    function renderCategoryStrip() {
        const container = document.getElementById('categoryStrip');
        if (!container) return;

        const listings = Store.getState().listings;
        const activeType = getEffectiveTypeFilter();

        const scoped = listings.filter((l) => (activeType === 'all' ? true : l.type === activeType));

        const pills = [
            {
                id: 'all',
                label: 'Tümü',
                count: scoped.length
            },
            ...CATEGORIES.map((c) => ({
                id: c.id,
                label: c.shortName,
                count: scoped.filter((l) => l.category === c.id).length
            }))
        ];

        container.innerHTML = pills
            .map(
                (p) => `
                <button type="button" class="cat-pill ${uiState.filters.category === p.id ? 'is-active' : ''}" data-cat-pill="${escapeHtml(p.id)}">
                    <span>${escapeHtml(p.label)}</span>
                    <span class="cat-count">${p.count}</span>
                </button>
            `
            )
            .join('');
    }

    function getEffectiveTypeFilter() {
        if (uiState.nav === 'auction') return 'auction';
        if (uiState.nav === 'service') return 'service';
        return uiState.filters.type;
    }

    function getEffectivePrice(listing) {
        if (listing.type === 'auction') {
            const lowest = Store.getLowestBid(listing);
            return lowest ? lowest.amount : listing.maxBudget;
        }
        return listing.price;
    }

    function getFilteredListings() {
        const listings = Store.getState().listings;
        const f = uiState.filters;
        const effectiveType = getEffectiveTypeFilter();
        const q = f.query.trim().toLocaleLowerCase('tr-TR');
        const minP = f.minPrice !== '' ? Number(f.minPrice) : null;
        const maxP = f.maxPrice !== '' ? Number(f.maxPrice) : null;

        const filtered = listings.filter((item) => {
            if (effectiveType !== 'all' && item.type !== effectiveType) return false;
            if (f.category !== 'all' && item.category !== f.category) return false;
            if (f.city !== 'all' && item.city !== f.city) return false;
            if (f.urgentOnly && !item.urgent) return false;
            if (f.openOnly) {
                if (item.type === 'auction' && item.status !== 'open') return false;
            }

            const priceVal = getEffectivePrice(item);
            if (minP !== null && !Number.isNaN(minP) && priceVal < minP) return false;
            if (maxP !== null && !Number.isNaN(maxP) && priceVal > maxP) return false;

            if (q) {
                const haystack = [
                    item.title,
                    item.description,
                    item.city,
                    item.district,
                    item.ownerName,
                    getCategoryMeta(item.category).name,
                    ...(item.tags || [])
                ]
                    .join(' ')
                    .toLocaleLowerCase('tr-TR');
                if (!haystack.includes(q)) return false;
            }

            return true;
        });

        filtered.sort((a, b) => {
            switch (f.sort) {
                case 'price_asc':
                    return getEffectivePrice(a) - getEffectivePrice(b);
                case 'ending_soon': {
                    const aOpen = a.type === 'auction' && a.status === 'open';
                    const bOpen = b.type === 'auction' && b.status === 'open';
                    if (aOpen !== bOpen) return aOpen ? -1 : 1;
                    if (aOpen && bOpen) return a.endsAt - b.endsAt;
                    return b.createdAt - a.createdAt;
                }
                case 'most_bids': {
                    const aCount = a.bids ? a.bids.length : 0;
                    const bCount = b.bids ? b.bids.length : 0;
                    if (bCount !== aCount) return bCount - aCount;
                    return b.createdAt - a.createdAt;
                }
                case 'newest':
                    return b.createdAt - a.createdAt;
                case 'featured':
                default: {
                    const aScore = (a.urgent ? 4 : 0) + (a.type === 'auction' && a.status === 'open' ? 2 : 0);
                    const bScore = (b.urgent ? 4 : 0) + (b.type === 'auction' && b.status === 'open' ? 2 : 0);
                    if (bScore !== aScore) return bScore - aScore;
                    return b.createdAt - a.createdAt;
                }
            }
        });

        return filtered;
    }

    function renderListingCard(item, index = 0) {
        const state = Store.getState();
        const isMine = item.ownerId === state.currentUser.id;
        const isFav = Store.isFavorite(item.id);
        const cat = getCategoryMeta(item.category);

        let topBadge = '';
        if (item.type === 'auction') {
            topBadge =
                item.status === 'awarded'
                    ? '<span class="badge badge-awarded">✓ Kazanan Seçildi</span>'
                    : '<span class="badge badge-auction"><span class="badge-dot"></span>Açık Artırma</span>';
        } else {
            topBadge = '<span class="badge badge-service">Hizmet Veren</span>';
        }

        const urgentBadge = item.urgent ? '<span class="badge badge-urgent">Acil</span>' : '';
        const mineBadge = isMine ? '<span class="badge badge-mine">Senin İlanın</span>' : '';

        let pricingHtml = '';
        let actionLabel = '';
        let actionBtnClass = 'btn-primary';

        if (item.type === 'auction') {
            const lowest = Store.getLowestBid(item);
            const bidCount = item.bids.length;
            const countdown = formatCountdown(item.endsAt);

            if (item.status === 'awarded') {
                const winner = item.bids.find((b) => b.id === item.acceptedBidId);
                pricingHtml = `
                    <div class="card-pricing-box">
                        <div class="pricing-split">
                            <div>
                                <span class="price-col-label">Seçilen Kazanan Teklif</span>
                                <span class="price-main">${winner ? formatTRY(winner.amount) : formatTRY(item.maxBudget)}</span>
                            </div>
                            <div style="text-align:right">
                                <span class="price-col-label">Tavan Bütçe</span>
                                <span class="price-ceiling">${formatTRY(item.maxBudget)}</span>
                            </div>
                        </div>
                        <div class="auction-meta-bar">
                            <span>Kazanan: ${escapeHtml(winner ? winner.bidderName : 'Tamamlandı')}</span>
                            <span>${bidCount} teklif</span>
                        </div>
                    </div>
                `;
                actionLabel = 'Sonucu Gör';
                actionBtnClass = 'btn-outline';
            } else {
                pricingHtml = `
                    <div class="card-pricing-box">
                        <div class="pricing-split">
                            <div>
                                <span class="price-col-label">${lowest ? 'En Uygun Teklif' : 'Henüz Teklif Yok'}</span>
                                <span class="price-main">${lowest ? formatTRY(lowest.amount) : formatTRY(item.maxBudget)}</span>
                            </div>
                            <div style="text-align:right">
                                <span class="price-col-label">Tavan Bütçe</span>
                                <span class="${lowest ? 'price-ceiling' : 'price-ceiling-clean'}">${formatTRY(item.maxBudget)}</span>
                            </div>
                        </div>
                        <div class="auction-meta-bar">
                            <span>${bidCount} teklif</span>
                            <span class="countdown-pill ${countdown.expired ? 'is-done' : ''}" data-countdown="${item.endsAt}">${escapeHtml(countdown.text)}</span>
                        </div>
                    </div>
                `;
                actionLabel = isMine ? 'Teklifleri Seç' : 'Teklif Ver';
                actionBtnClass = isMine ? 'btn-primary' : 'btn-auction';
            }
        } else {
            pricingHtml = `
                <div class="card-pricing-box">
                    <div class="pricing-split">
                        <div>
                            <span class="price-col-label">Ücret (${escapeHtml(item.priceUnit)})</span>
                            <span class="price-main">${formatTRY(item.price)}</span>
                        </div>
                        <div style="text-align:right">
                            <span class="price-col-label">Değerlendirme</span>
                            <span class="price-ceiling-clean">★ ${escapeHtml(item.ownerRating)} (${item.ownerJobs} iş)</span>
                        </div>
                    </div>
                    <div class="auction-meta-bar">
                        <span>${escapeHtml(item.availability)}</span>
                    </div>
                </div>
            `;
            actionLabel = isMine ? 'İlanı İncele' : 'İş Teklif Et';
            actionBtnClass = 'btn-primary';
        }

        const tagsHtml = (item.tags || [])
            .slice(0, 4)
            .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
            .join('');

        return `
            <article class="listing-card ${item.status === 'awarded' ? 'is-awarded' : ''}" style="--card-index: ${index}">
                <div class="card-top-row">
                    <div class="badge-group">
                        ${topBadge}
                        ${urgentBadge}
                        ${mineBadge}
                    </div>
                    <button
                        type="button"
                        class="fav-btn ${isFav ? 'is-fav' : ''}"
                        data-fav-id="${escapeHtml(item.id)}"
                        title="${isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}"
                        aria-label="Favori"
                    >${isFav ? '♥' : '♡'}</button>
                </div>

                <h3 class="card-title" data-open-detail="${escapeHtml(item.id)}">${escapeHtml(item.title)}</h3>

                <div class="card-meta">
                    <span>${escapeHtml(cat.shortName)}</span>
                    <span>•</span>
                    <span>${escapeHtml(item.city)}${item.district ? ' / ' + escapeHtml(item.district) : ''}</span>
                    <span>•</span>
                    <span>${escapeHtml(formatRelativeTime(item.createdAt))}</span>
                </div>

                <p class="card-desc">${escapeHtml(item.description)}</p>

                <div class="card-tags">${tagsHtml}</div>

                ${pricingHtml}

                <div class="card-footer-row">
                    <div class="owner-mini">
                        <strong>${escapeHtml(item.ownerName)}</strong>
                        <span>★ ${escapeHtml(item.ownerRating)}</span>
                    </div>
                    <button type="button" class="btn btn-sm ${actionBtnClass}" data-open-detail="${escapeHtml(item.id)}">
                        ${escapeHtml(actionLabel)}
                    </button>
                </div>
            </article>
        `;
    }

    function renderMarketplace() {
        const grid = document.getElementById('listingsGrid');
        const resultsCount = document.getElementById('resultsCount');
        const searchChip = document.getElementById('activeSearchChip');
        if (!grid) return;

        const items = getFilteredListings();
        resultsCount.textContent = items.length;

        if (uiState.filters.query.trim()) {
            searchChip.classList.remove('is-hidden');
            searchChip.textContent = `Arama: "${uiState.filters.query.trim()}"`;
        } else {
            searchChip.classList.add('is-hidden');
            searchChip.textContent = '';
        }

        if (items.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <h3>Aradığınız kriterlere uygun ilan bulunamadı</h3>
                    <p>Filtreleri temizleyebilir veya hemen yeni bir açık artırma / hizmet ilanı oluşturabilirsiniz.</p>
                    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
                        <button type="button" class="btn btn-outline" id="emptyResetFiltersBtn">Filtreleri Sıfırla</button>
                        <button type="button" class="btn btn-primary" id="emptyCreateBtn">+ İlan Ver</button>
                    </div>
                </div>
            `;
            return;
        }

        grid.innerHTML = items.map((item, idx) => renderListingCard(item, idx)).join('');
    }

    function renderDashboard() {
        const state = Store.getState();
        const user = state.currentUser;
        const listings = state.listings;

        const myListings = listings.filter((l) => l.ownerId === user.id);

        const myBids = [];
        listings.forEach((l) => {
            if (l.type === 'auction' && Array.isArray(l.bids)) {
                const sorted = Store.getSortedBids(l);
                l.bids.forEach((b) => {
                    if (b.bidderId === user.id) {
                        const rank = sorted.findIndex((sb) => sb.id === b.id) + 1;
                        myBids.push({ listing: l, bid: b, rank, totalBids: sorted.length });
                    }
                });
            }
        });

        const myRequests = [];
        listings.forEach((l) => {
            if (l.type === 'service' && Array.isArray(l.requests)) {
                l.requests.forEach((r) => {
                    if (r.requesterId === user.id) {
                        myRequests.push({ listing: l, request: r });
                    }
                });
            }
        });

        const myFavorites = listings.filter((l) => state.favorites.includes(l.id));

        document.getElementById('dashCountListings').textContent = myListings.length;
        document.getElementById('dashCountBids').textContent = myBids.length;
        document.getElementById('dashCountRequests').textContent = myRequests.length;
        document.getElementById('dashCountFavorites').textContent = myFavorites.length;

        const content = document.getElementById('dashboardContent');
        if (!content) return;

        if (uiState.dashboardTab === 'my-listings') {
            if (myListings.length === 0) {
                content.innerHTML = renderDashEmpty('Henüz yayınladığın bir ilan yok.', '+ İlk İlanını Ver');
                return;
            }
            content.innerHTML = `<div class="dash-list">${myListings
                .map((item) => {
                    const cat = getCategoryMeta(item.category);
                    let statusText = '';
                    if (item.type === 'auction') {
                        const low = Store.getLowestBid(item);
                        if (item.status === 'awarded') {
                            const win = item.bids.find((b) => b.id === item.acceptedBidId);
                            statusText = `Kazanan seçildi: ${win ? win.bidderName + ' (' + formatTRY(win.amount) + ')' : ''}`;
                        } else {
                            statusText = `${item.bids.length} teklif • En uygun: ${low ? formatTRY(low.amount) : 'Henüz yok'} (Tavan: ${formatTRY(item.maxBudget)})`;
                        }
                    } else {
                        const reqCount = item.requests ? item.requests.length : 0;
                        statusText = `Ücret: ${formatTRY(item.price)} (${item.priceUnit}) • ${reqCount} iş talebi`;
                    }

                    return `
                        <div class="dash-row-card">
                            <div class="dash-row-main">
                                <div class="badge-group">
                                    <span class="badge ${item.type === 'auction' ? 'badge-auction' : 'badge-service'}">
                                        ${item.type === 'auction' ? 'Açık Artırma' : 'Hizmet İlanı'}
                                    </span>
                                    ${item.status === 'awarded' ? '<span class="badge badge-awarded">Tamamlandı</span>' : ''}
                                </div>
                                <h3>${escapeHtml(item.title)}</h3>
                                <div class="dash-row-meta">
                                    <span>${escapeHtml(cat.shortName)}</span>
                                    <span>•</span>
                                    <span>${escapeHtml(item.city)}</span>
                                    <span>•</span>
                                    <span>${escapeHtml(statusText)}</span>
                                </div>
                            </div>
                            <div class="dash-row-actions">
                                <button type="button" class="btn btn-sm btn-primary" data-open-detail="${escapeHtml(item.id)}">
                                    ${item.type === 'auction' ? 'Teklifleri Yönet' : 'Detayı Gör'}
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-danger" data-delete-listing="${escapeHtml(item.id)}">
                                    Sil
                                </button>
                            </div>
                        </div>
                    `;
                })
                .join('')}</div>`;
            return;
        }

        if (uiState.dashboardTab === 'my-bids') {
            if (myBids.length === 0) {
                content.innerHTML = renderDashEmpty('Henüz hiçbir açık artırmaya teklif vermedin.', 'Açık Artırmaları Keşfet', 'explore-auctions');
                return;
            }
            content.innerHTML = `<div class="dash-list">${myBids
                .map(({ listing, bid, rank, totalBids }) => {
                    const isWinner = listing.status === 'awarded' && listing.acceptedBidId === bid.id;
                    const isLost = listing.status === 'awarded' && listing.acceptedBidId !== bid.id;
                    let badgeHtml = '';
                    if (isWinner) {
                        badgeHtml = '<span class="badge badge-awarded">✓ Kazandın</span>';
                    } else if (isLost) {
                        badgeHtml = '<span class="badge badge-service">Başka Teklif Seçildi</span>';
                    } else if (rank === 1) {
                        badgeHtml = '<span class="badge badge-urgent">En Uygun Teklif Sende</span>';
                    } else {
                        badgeHtml = `<span class="badge badge-auction">${rank}. Sıradasın (Toplam ${totalBids})</span>`;
                    }

                    return `
                        <div class="dash-row-card">
                            <div class="dash-row-main">
                                <div class="badge-group">${badgeHtml}</div>
                                <h3>${escapeHtml(listing.title)}</h3>
                                <div class="dash-row-meta">
                                    <span>Senin Teklifin: <strong>${formatTRY(bid.amount)}</strong></span>
                                    <span>•</span>
                                    <span>Tavan Bütçe: ${formatTRY(listing.maxBudget)}</span>
                                    <span>•</span>
                                    <span>${escapeHtml(listing.city)}</span>
                                </div>
                            </div>
                            <div class="dash-row-actions">
                                <button type="button" class="btn btn-sm btn-outline" data-open-detail="${escapeHtml(listing.id)}">
                                    İlana Git
                                </button>
                            </div>
                        </div>
                    `;
                })
                .join('')}</div>`;
            return;
        }

        if (uiState.dashboardTab === 'my-requests') {
            if (myRequests.length === 0) {
                content.innerHTML = renderDashEmpty('Hizmet verenlere henüz bir iş talebi göndermedin.', 'Hizmet Verenleri İncele', 'explore-services');
                return;
            }
            content.innerHTML = `<div class="dash-list">${myRequests
                .map(({ listing, request }) => `
                    <div class="dash-row-card">
                        <div class="dash-row-main">
                            <div class="badge-group">
                                <span class="badge badge-service">Gönderilen İş Talebi</span>
                            </div>
                            <h3>${escapeHtml(listing.title)}</h3>
                            <div class="dash-row-meta">
                                <span>Hizmet Veren: <strong>${escapeHtml(listing.ownerName)}</strong></span>
                                <span>•</span>
                                <span>Teklifin: <strong>${formatTRY(request.proposedPrice)}</strong></span>
                                <span>•</span>
                                <span>Tarih: ${escapeHtml(request.dateText)}</span>
                            </div>
                        </div>
                        <div class="dash-row-actions">
                            <button type="button" class="btn btn-sm btn-outline" data-open-detail="${escapeHtml(listing.id)}">İlanı Gör</button>
                        </div>
                    </div>
                `)
                .join('')}</div>`;
            return;
        }

        if (uiState.dashboardTab === 'my-favorites') {
            if (myFavorites.length === 0) {
                content.innerHTML = renderDashEmpty('Henüz favorilerine eklediğin bir ilan yok.', 'İlanları Keşfet', 'explore-all');
                return;
            }
            content.innerHTML = `<div class="listings-grid">${myFavorites.map((item, idx) => renderListingCard(item, idx)).join('')}</div>`;
        }
    }

    function renderDashEmpty(message, btnText, action = 'create') {
        const attr =
            action === 'create'
                ? 'id="dashEmptyActionCreate"'
                : `data-dash-nav="${escapeHtml(action)}"`;
        return `
            <div class="empty-state">
                <h3>${escapeHtml(message)}</h3>
                <p>Hemen yeni fırsatları keşfetmeye veya kendi ilanını yayınlamaya başla.</p>
                <button type="button" class="btn btn-primary" ${attr}>${escapeHtml(btnText)}</button>
            </div>
        `;
    }

    function openDetailModal(listingId) {
        const listing = Store.getListingById(listingId);
        if (!listing) return;

        uiState.activeDetailId = listingId;
        const state = Store.getState();
        const isMine = listing.ownerId === state.currentUser.id;

        const badgesEl = document.getElementById('detailModalBadges');
        const bodyEl = document.getElementById('detailModalBody');

        const typeBadge =
            listing.type === 'auction'
                ? listing.status === 'awarded'
                    ? '<span class="badge badge-awarded">✓ Kazanan Seçildi</span>'
                    : '<span class="badge badge-auction"><span class="badge-dot"></span>Açık Artırma</span>'
                : '<span class="badge badge-service">Boş Zaman / Hizmet İlanı</span>';

        badgesEl.innerHTML = `
            <div class="badge-group">
                ${typeBadge}
                ${listing.urgent ? '<span class="badge badge-urgent">Acil</span>' : ''}
                ${isMine ? '<span class="badge badge-mine">Senin İlanın</span>' : ''}
            </div>
        `;

        if (listing.type === 'auction') {
            bodyEl.innerHTML = buildAuctionDetailHtml(listing, isMine);
        } else {
            bodyEl.innerHTML = buildServiceDetailHtml(listing, isMine);
        }

        openModal('detailModal');
    }

    function buildAuctionDetailHtml(listing, isMine) {
        const sortedBids = Store.getSortedBids(listing);
        const lowest = sortedBids[0] || null;
        const countdown = formatCountdown(listing.endsAt);
        const cat = getCategoryMeta(listing.category);
        const winner = listing.status === 'awarded' ? sortedBids.find((b) => b.id === listing.acceptedBidId) : null;
        const savingsPct =
            lowest && listing.maxBudget > 0
                ? Math.max(0, Math.round(((listing.maxBudget - lowest.amount) / listing.maxBudget) * 100))
                : 0;

        const tagsHtml = (listing.tags || [])
            .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
            .join('');

        const awardedBannerHtml =
            listing.status === 'awarded' && winner
                ? `
                <div class="awarded-banner">
                    <div>
                        <strong>✓ Kazanan Seçildi: ${escapeHtml(winner.bidderName)}</strong>
                        <div style="font-size:13px;margin-top:2px;opacity:0.86">
                            Anlaşılan Tutar: <strong>${formatTRY(winner.amount)}</strong> • Hazırlık: ${escapeHtml(winner.duration)}
                        </div>
                    </div>
                    ${
                        isMine
                            ? `<button type="button" class="btn btn-sm btn-outline" id="reopenAuctionBtn" data-listing-id="${escapeHtml(listing.id)}">Seçimi Geri Al</button>`
                            : ''
                    }
                </div>
            `
                : '';

        const bidsHtml =
            sortedBids.length === 0
                ? `<div class="empty-state" style="padding:24px"><p style="margin:0">Henüz teklif gelmemiş. İlk teklifi veren sen olabilirsin!</p></div>`
                : `<div class="bids-list">${sortedBids
                      .map((bid, idx) => {
                          const isLowest = idx === 0;
                          const isWinner = listing.status === 'awarded' && listing.acceptedBidId === bid.id;
                          return `
                            <div class="bid-card ${isWinner ? 'is-winner' : isLowest ? 'is-lowest' : ''}">
                                <div class="bid-info">
                                    <div class="bidder-row">
                                        <span>${escapeHtml(bid.bidderName)}</span>
                                        <span style="font-size:12px;color:var(--text-muted)">★ ${escapeHtml(bid.bidderRating)} (${bid.bidderJobs} iş)</span>
                                        ${isWinner ? '<span class="badge badge-awarded">✓ Kazanan</span>' : isLowest ? '<span class="badge badge-urgent">En Uygun Teklif</span>' : ''}
                                    </div>
                                    <p class="bid-note">${escapeHtml(bid.note)}</p>
                                    <div class="bid-submeta">${escapeHtml(bid.duration)} • ${escapeHtml(formatRelativeTime(bid.createdAt))}</div>
                                </div>
                                <div class="bid-right">
                                    <div class="bid-amount">${formatTRY(bid.amount)}</div>
                                    ${
                                        isMine && listing.status === 'open'
                                            ? `<button type="button" class="btn btn-sm btn-primary" data-accept-bid="${escapeHtml(bid.id)}" data-listing-id="${escapeHtml(listing.id)}">Bu Teklifi Seç</button>`
                                            : ''
                                    }
                                </div>
                            </div>
                        `;
                      })
                      .join('')}</div>`;

        let actionHtml = '';
        if (listing.status === 'open') {
            if (isMine) {
                actionHtml = `
                    <div class="action-panel">
                        <h3>İlan Sahibi Kontrolü</h3>
                        <p style="margin:0 0 12px;font-size:13px;color:var(--text-secondary)">
                            Gelen teklifleri fiyat, puan ve teslim süresine göre karşılaştırıp yukarıdan <strong>"Bu Teklifi Seç"</strong> butonuna basarak kazananı belirleyebilirsiniz.
                        </p>
                        <button type="button" class="btn btn-sm btn-outline" id="simulateBidBtn" data-listing-id="${escapeHtml(listing.id)}">
                            + Yeni Teklif Simüle Et (Demo)
                        </button>
                    </div>
                `;
            } else {
                const suggested = lowest ? Math.max(50, lowest.amount - 50) : Math.max(50, Math.round(listing.maxBudget * 0.85));
                const quickOptions = [
                    lowest ? Math.max(50, lowest.amount - 25) : Math.round(listing.maxBudget * 0.9),
                    lowest ? Math.max(50, lowest.amount - 50) : Math.round(listing.maxBudget * 0.85),
                    lowest ? Math.max(50, lowest.amount - 100) : Math.round(listing.maxBudget * 0.75)
                ].filter((val, idx, arr) => val > 0 && val <= listing.maxBudget && arr.indexOf(val) === idx);

                actionHtml = `
                    <div class="action-panel">
                        <h3>Açık Artırmaya Teklif Ver</h3>
                        <div class="quick-bid-helpers">
                            ${quickOptions
                                .map(
                                    (amt) =>
                                        `<button type="button" class="helper-chip" data-quick-bid="${amt}">${formatTRY(amt)} Teklif Et</button>`
                                )
                                .join('')}
                        </div>
                        <form id="placeBidForm" class="stack-form" data-listing-id="${escapeHtml(listing.id)}">
                            <div class="form-grid-2">
                                <div class="form-group">
                                    <label for="bidAmountInput">Teklif Tutarı (₺) — Tavan: ${formatTRY(listing.maxBudget)}</label>
                                    <input type="number" id="bidAmountInput" class="form-control" required min="1" max="${listing.maxBudget}" value="${suggested}">
                                </div>
                                <div class="form-group">
                                    <label for="bidDurationInput">Hazır Olma / Teslim Süresi</label>
                                    <input type="text" id="bidDurationInput" class="form-control" required placeholder="Örn: 30 dk içinde sahadayım / 2 gün" value="Hemen hazır">
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="bidNoteInput">İlan Sahibine Notun</label>
                                <textarea id="bidNoteInput" class="form-control" rows="2" required placeholder="Tecrüben, ekipmanın ve neden seçilmen gerektiğini kısaca yaz..."></textarea>
                            </div>
                            <div class="modal-footer-actions">
                                <button type="submit" class="btn btn-auction">Teklifi Gönder</button>
                            </div>
                        </form>
                    </div>
                `;
            }
        }

        return `
            <h2 class="detail-title" id="detailModalTitle">${escapeHtml(listing.title)}</h2>
            <div class="detail-meta-row">
                <span>${escapeHtml(cat.name)}</span>
                <span>•</span>
                <span>${escapeHtml(listing.city)}${itemDistrict(listing)}</span>
                <span>•</span>
                <span>${escapeHtml(listing.ownerName)} (★ ${escapeHtml(listing.ownerRating)})</span>
                <span>•</span>
                <span>${escapeHtml(formatRelativeTime(listing.createdAt))}</span>
            </div>
            <p class="detail-desc">${escapeHtml(listing.description)}</p>
            <div class="card-tags">${tagsHtml}</div>

            <div class="detail-summary-grid">
                <div class="summary-box">
                    <div class="summary-box-label">Tavan Bütçe</div>
                    <div class="summary-box-val">${formatTRY(listing.maxBudget)}</div>
                </div>
                <div class="summary-box">
                    <div class="summary-box-label">En Uygun Teklif</div>
                    <div class="summary-box-val">${lowest ? formatTRY(lowest.amount) : 'Teklif Yok'}</div>
                </div>
                <div class="summary-box">
                    <div class="summary-box-label">Tasarruf Oranı</div>
                    <div class="summary-box-val">${lowest ? '%' + savingsPct : '—'}</div>
                </div>
                <div class="summary-box">
                    <div class="summary-box-label">Kalan Süre</div>
                    <div class="summary-box-val" ${listing.status === 'open' ? `data-countdown="${listing.endsAt}"` : ''}>
                        ${listing.status === 'awarded' ? 'Tamamlandı' : escapeHtml(countdown.text)}
                    </div>
                </div>
            </div>

            ${awardedBannerHtml}

            <div class="section-block-header">
                <h3>Gelen Teklifler (${sortedBids.length}) — En Uygun Fiyata Göre Sıralı</h3>
            </div>
            ${bidsHtml}
            ${actionHtml}
        `;
    }

    function itemDistrict(listing) {
        return listing.district ? ' / ' + escapeHtml(listing.district) : '';
    }

    function buildServiceDetailHtml(listing, isMine) {
        const state = Store.getState();
        const cat = getCategoryMeta(listing.category);
        const tagsHtml = (listing.tags || [])
            .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
            .join('');

        const myRequests = (listing.requests || []).filter((r) => r.requesterId === state.currentUser.id);
        const requestsHistoryHtml =
            myRequests.length > 0
                ? `
                <div class="section-block-header">
                    <h3>Gönderdiğin Talepler (${myRequests.length})</h3>
                </div>
                <div class="bids-list">
                    ${myRequests
                        .map(
                            (r) => `
                        <div class="bid-card">
                            <div class="bid-info">
                                <div class="bidder-row"><span>${escapeHtml(r.dateText)}</span></div>
                                <p class="bid-note">${escapeHtml(r.note)}</p>
                                <div class="bid-submeta">${escapeHtml(formatRelativeTime(r.createdAt))}</div>
                            </div>
                            <div class="bid-right">
                                <div class="bid-amount">${formatTRY(r.proposedPrice)}</div>
                            </div>
                        </div>
                    `
                        )
                        .join('')}
                </div>
            `
                : '';

        const contactFormHtml = isMine
            ? `<div class="action-panel"><p style="margin:0;font-size:13px;color:var(--text-secondary)">Bu sizin boş zaman / hizmet ilanınız. Gelen iş talepleri Panelim bölümünde listelenir.</p></div>`
            : `
            <div class="action-panel">
                <h3>Hizmet Verene İş Teklif Et</h3>
                <form id="serviceRequestForm" class="stack-form" data-listing-id="${escapeHtml(listing.id)}">
                    <div class="form-grid-2">
                        <div class="form-group">
                            <label for="reqPriceInput">Teklif Ettiğin Ücret (₺)</label>
                            <input type="number" id="reqPriceInput" class="form-control" required min="50" value="${listing.price}">
                        </div>
                        <div class="form-group">
                            <label for="reqDateInput">İstenen Tarih &amp; Saat</label>
                            <input type="text" id="reqDateInput" class="form-control" required placeholder="Örn: Bu akşam 21:00 veya Cumartesi 14:00" value="Bu hafta sonu">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="reqNoteInput">İş Detayı ve Mesajın</label>
                        <textarea id="reqNoteInput" class="form-control" rows="2" required placeholder="Konum, işin kapsamı ve iletişim bilgisi..."></textarea>
                    </div>
                    <div class="modal-footer-actions">
                        <button type="submit" class="btn btn-primary">İş Talebi Gönder</button>
                    </div>
                </form>
            </div>
        `;

        return `
            <h2 class="detail-title" id="detailModalTitle">${escapeHtml(listing.title)}</h2>
            <div class="detail-meta-row">
                <span>${escapeHtml(cat.name)}</span>
                <span>•</span>
                <span>${escapeHtml(listing.city)}${itemDistrict(listing)}</span>
                <span>•</span>
                <span>${escapeHtml(listing.ownerName)} (★ ${escapeHtml(listing.ownerRating)} • ${listing.ownerJobs} iş)</span>
            </div>
            <p class="detail-desc">${escapeHtml(listing.description)}</p>
            <div class="card-tags">${tagsHtml}</div>

            <div class="detail-summary-grid">
                <div class="summary-box">
                    <div class="summary-box-label">Ücret Beklentisi</div>
                    <div class="summary-box-val">${formatTRY(listing.price)} <span style="font-size:12px;font-weight:600;color:var(--text-muted)">/ ${escapeHtml(listing.priceUnit)}</span></div>
                </div>
                <div class="summary-box">
                    <div class="summary-box-label">Müsaitlik</div>
                    <div class="summary-box-val" style="font-size:14px;line-height:1.45">${escapeHtml(listing.availability)}</div>
                </div>
            </div>

            ${requestsHistoryHtml}
            ${contactFormHtml}
        `;
    }

    function openModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        if (id === 'detailModal') {
            uiState.activeDetailId = null;
        }
        const anyOpen = document.querySelector('.modal-backdrop.is-open');
        if (!anyOpen) {
            document.body.style.overflow = '';
        }
    }

    function switchNav(targetNav) {
        uiState.nav = targetNav;

        document.querySelectorAll('.nav-tab').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.nav === targetNav);
        });

        const isDashboard = targetNav === 'dashboard';
        const heroEl = document.getElementById('heroSection');
        const stripEl = document.getElementById('categoryStripSection');
        const marketEl = document.getElementById('marketplaceSection');
        const dashEl = document.getElementById('dashboardSection');

        heroEl.classList.toggle('is-hidden', isDashboard);
        stripEl.classList.toggle('is-hidden', isDashboard);
        marketEl.classList.toggle('is-hidden', isDashboard);
        dashEl.classList.toggle('is-hidden', !isDashboard);

        if (isDashboard) {
            triggerViewAnimation(dashEl);
        } else {
            triggerViewAnimation(marketEl);
        }

        if (targetNav === 'auction' || targetNav === 'service' || targetNav === 'all') {
            uiState.filters.type = targetNav === 'all' ? 'all' : targetNav;
            syncSidebarTypePills();
        }

        renderAll();
    }

    function syncSidebarTypePills() {
        const currentType = getEffectiveTypeFilter();
        document.querySelectorAll('#sidebarTypePills .seg-btn').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.type === currentType);
        });
    }

    function resetAllFilters() {
        uiState.filters = {
            query: '',
            category: 'all',
            city: 'all',
            type: uiState.nav === 'auction' || uiState.nav === 'service' ? uiState.nav : 'all',
            minPrice: '',
            maxPrice: '',
            urgentOnly: false,
            openOnly: false,
            sort: 'featured'
        };

        document.getElementById('heroSearchInput').value = '';
        document.getElementById('heroCitySelect').value = 'all';
        document.getElementById('filterCategorySelect').value = 'all';
        document.getElementById('filterCitySelect').value = 'all';
        document.getElementById('filterMinPrice').value = '';
        document.getElementById('filterMaxPrice').value = '';
        document.getElementById('filterUrgentOnly').checked = false;
        document.getElementById('filterOpenOnly').checked = false;
        document.getElementById('sortSelect').value = 'featured';
        syncSidebarTypePills();
        renderAll();
    }

    function setCreateType(type) {
        uiState.createType = type;
        document.querySelectorAll('.create-type-btn').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.createType === type);
        });
        document.getElementById('createAuctionFields').classList.toggle('is-hidden', type !== 'auction');
        document.getElementById('createServiceFields').classList.toggle('is-hidden', type !== 'service');

        document.getElementById('createMaxBudget').required = type === 'auction';
        document.getElementById('createPrice').required = type === 'service';
        document.getElementById('createAvailability').required = type === 'service';

        const titleInput = document.getElementById('createTitle');
        titleInput.placeholder =
            type === 'auction'
                ? 'Örn: Cumartesi Akşam Halı Saha Kalecisi Aranıyor'
                : 'Örn: Hafta Sonu Boş Zamanımda Halı Saha Kaleciliği / Nakliye Yaparım';
    }

    function openCreateModal(defaultType = 'auction') {
        const user = Store.getState().currentUser;
        document.getElementById('createListingForm').reset();
        document.getElementById('createCity').value = user.city || CITIES[0];
        setCreateType(defaultType);
        openModal('createModal');
    }

    function openProfileModal() {
        const user = Store.getState().currentUser;
        document.getElementById('profileNameInput').value = user.name;
        document.getElementById('profileCitySelect').value = user.city;
        openModal('profileModal');
    }

    function renderAll() {
        updateHeaderAndStats();
        renderCategoryStrip();
        if (uiState.nav === 'dashboard') {
            renderDashboard();
        } else {
            renderMarketplace();
        }
    }

    function tickCountdowns() {
        document.querySelectorAll('[data-countdown]').forEach((el) => {
            const endsAt = Number(el.dataset.countdown);
            if (!Number.isFinite(endsAt)) return;
            const res = formatCountdown(endsAt);
            el.textContent = res.text;
            if (res.expired) {
                el.classList.add('is-done');
            }
        });
    }

    function bindEvents() {
        document.getElementById('brandHomeBtn').addEventListener('click', (e) => {
            e.preventDefault();
            switchNav('all');
            resetAllFilters();
        });

        document.querySelectorAll('.nav-tab').forEach((btn) => {
            btn.addEventListener('click', () => switchNav(btn.dataset.nav));
        });

        document.getElementById('heroSearchForm').addEventListener('submit', (e) => {
            e.preventDefault();
            uiState.filters.query = document.getElementById('heroSearchInput').value;
            const cityVal = document.getElementById('heroCitySelect').value;
            uiState.filters.city = cityVal;
            document.getElementById('filterCitySelect').value = cityVal;
            if (uiState.nav === 'dashboard') switchNav('all');
            else renderAll();
            document.getElementById('marketplaceSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        document.getElementById('heroSearchInput').addEventListener('input', (e) => {
            uiState.filters.query = e.target.value;
            renderMarketplace();
        });

        document.getElementById('heroCitySelect').addEventListener('change', (e) => {
            uiState.filters.city = e.target.value;
            document.getElementById('filterCitySelect').value = e.target.value;
            renderMarketplace();
        });

        document.querySelectorAll('.quick-tag').forEach((btn) => {
            btn.addEventListener('click', () => {
                const q = btn.dataset.quickQuery || '';
                uiState.filters.query = q;
                document.getElementById('heroSearchInput').value = q;
                if (uiState.nav === 'dashboard') switchNav('all');
                else renderAll();
                document.getElementById('marketplaceSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        document.getElementById('categoryStrip').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-cat-pill]');
            if (!btn) return;
            uiState.filters.category = btn.dataset.catPill;
            document.getElementById('filterCategorySelect').value = uiState.filters.category;
            renderAll();
        });

        document.getElementById('sidebarTypePills').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-type]');
            if (!btn) return;
            const t = btn.dataset.type;
            uiState.filters.type = t;
            if (uiState.nav === 'auction' || uiState.nav === 'service') {
                uiState.nav = t === 'all' ? 'all' : t;
                document.querySelectorAll('.nav-tab').forEach((navBtn) => {
                    navBtn.classList.toggle('is-active', navBtn.dataset.nav === uiState.nav);
                });
            }
            syncSidebarTypePills();
            renderAll();
        });

        document.getElementById('filterCategorySelect').addEventListener('change', (e) => {
            uiState.filters.category = e.target.value;
            renderAll();
        });

        document.getElementById('filterCitySelect').addEventListener('change', (e) => {
            uiState.filters.city = e.target.value;
            document.getElementById('heroCitySelect').value = e.target.value;
            renderMarketplace();
        });

        document.getElementById('filterMinPrice').addEventListener('input', (e) => {
            uiState.filters.minPrice = e.target.value;
            renderMarketplace();
        });

        document.getElementById('filterMaxPrice').addEventListener('input', (e) => {
            uiState.filters.maxPrice = e.target.value;
            renderMarketplace();
        });

        document.getElementById('filterUrgentOnly').addEventListener('change', (e) => {
            uiState.filters.urgentOnly = e.target.checked;
            renderMarketplace();
        });

        document.getElementById('filterOpenOnly').addEventListener('change', (e) => {
            uiState.filters.openOnly = e.target.checked;
            renderMarketplace();
        });

        document.getElementById('sortSelect').addEventListener('change', (e) => {
            uiState.filters.sort = e.target.value;
            renderMarketplace();
        });

        document.getElementById('resetFiltersBtn').addEventListener('click', resetAllFilters);

        document.getElementById('mobileFilterToggleBtn').addEventListener('click', () => {
            document.getElementById('filterSidebar').classList.toggle('is-open');
        });

        document.getElementById('dashboardTabs').addEventListener('click', (e) => {
            const tab = e.target.closest('[data-dash-tab]');
            if (!tab) return;
            uiState.dashboardTab = tab.dataset.dashTab;
            document.querySelectorAll('.dash-tab').forEach((b) => {
                b.classList.toggle('is-active', b.dataset.dashTab === uiState.dashboardTab);
            });
            renderDashboard();
            triggerViewAnimation(document.getElementById('dashboardContent'));
        });

        document.getElementById('openCreateModalBtn').addEventListener('click', () => openCreateModal('auction'));
        document.getElementById('dashboardCreateBtn').addEventListener('click', () => openCreateModal('auction'));

        document.querySelectorAll('.create-type-btn').forEach((btn) => {
            btn.addEventListener('click', () => setCreateType(btn.dataset.createType));
        });

        document.getElementById('createListingForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const tagsRaw = document.getElementById('createTags').value;
            const tags = tagsRaw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

            const created = Store.addListing({
                type: uiState.createType,
                title: document.getElementById('createTitle').value,
                category: document.getElementById('createCategory').value,
                city: document.getElementById('createCity').value,
                district: document.getElementById('createDistrict').value,
                description: document.getElementById('createDescription').value,
                tags,
                maxBudget: document.getElementById('createMaxBudget').value,
                durationHours: document.getElementById('createDurationHours').value,
                urgent: document.getElementById('createUrgent').checked,
                price: document.getElementById('createPrice').value,
                priceUnit: document.getElementById('createPriceUnit').value,
                availability: document.getElementById('createAvailability').value
            });

            closeModal('createModal');
            showToast(
                created.type === 'auction'
                    ? 'Açık artırma ilanın yayınlandı! Teklifler bekleniyor.'
                    : 'Boş zaman / hizmet ilanın yayınlandı!'
            );

            if (uiState.nav === 'dashboard') {
                uiState.dashboardTab = 'my-listings';
                renderAll();
            } else {
                switchNav(created.type === 'auction' ? 'auction' : 'service');
            }
        });

        document.getElementById('openProfileModalBtn').addEventListener('click', openProfileModal);
        document.getElementById('profileForm').addEventListener('submit', (e) => {
            e.preventDefault();
            Store.updateProfile({
                name: document.getElementById('profileNameInput').value,
                city: document.getElementById('profileCitySelect').value
            });
            closeModal('profileModal');
            renderAll();
            showToast('Profil bilgilerin güncellendi.');
        });

        const handleDemoReset = () => {
            Store.resetDemoData();
            closeModal('profileModal');
            closeModal('detailModal');
            resetAllFilters();
            showToast('Demo ilanlar ve teklifler başlangıç durumuna döndürüldü.');
        };
        document.getElementById('modalResetDemoBtn').addEventListener('click', handleDemoReset);
        document.getElementById('footerResetDemoBtn').addEventListener('click', handleDemoReset);

        document.addEventListener('click', (e) => {
            const closeBtn = e.target.closest('[data-close-modal]');
            if (closeBtn) {
                closeModal(closeBtn.dataset.closeModal);
                return;
            }
            if (e.target.classList.contains('modal-backdrop') && e.target.id) {
                closeModal(e.target.id);
                return;
            }

            const detailTrigger = e.target.closest('[data-open-detail]');
            if (detailTrigger) {
                openDetailModal(detailTrigger.dataset.openDetail);
                return;
            }

            const favBtn = e.target.closest('[data-fav-id]');
            if (favBtn) {
                const added = Store.toggleFavorite(favBtn.dataset.favId);
                renderAll();
                showToast(added ? 'İlan favorilerine eklendi.' : 'İlan favorilerden çıkarıldı.');
                return;
            }

            const acceptBtn = e.target.closest('[data-accept-bid]');
            if (acceptBtn) {
                const res = Store.acceptBid(acceptBtn.dataset.listingId, acceptBtn.dataset.acceptBid);
                if (res.ok) {
                    showToast(`Kazanan seçildi: ${res.bid.bidderName} (${formatTRY(res.bid.amount)})`);
                    openDetailModal(res.listing.id);
                    renderAll();
                } else {
                    showToast(res.error);
                }
                return;
            }

            if (e.target.id === 'reopenAuctionBtn') {
                const lid = e.target.dataset.listingId;
                if (Store.reopenAuction(lid)) {
                    showToast('Açık artırma yeniden teklife açıldı.');
                    openDetailModal(lid);
                    renderAll();
                }
                return;
            }

            if (e.target.id === 'simulateBidBtn') {
                const lid = e.target.dataset.listingId;
                const res = Store.simulateIncomingBid(lid);
                if (res.ok) {
                    showToast(`Yeni teklif geldi: ${res.bid.bidderName} — ${formatTRY(res.bid.amount)}`);
                    openDetailModal(lid);
                    renderAll();
                } else {
                    showToast(res.error);
                }
                return;
            }

            const quickBidBtn = e.target.closest('[data-quick-bid]');
            if (quickBidBtn) {
                const input = document.getElementById('bidAmountInput');
                if (input) input.value = quickBidBtn.dataset.quickBid;
                return;
            }

            const deleteBtn = e.target.closest('[data-delete-listing]');
            if (deleteBtn) {
                if (Store.deleteListing(deleteBtn.dataset.deleteListing)) {
                    showToast('İlanın silindi.');
                    renderAll();
                }
                return;
            }

            if (e.target.id === 'emptyResetFiltersBtn') {
                resetAllFilters();
                return;
            }
            if (e.target.id === 'emptyCreateBtn' || e.target.id === 'dashEmptyActionCreate') {
                openCreateModal('auction');
                return;
            }

            const dashNavBtn = e.target.closest('[data-dash-nav]');
            if (dashNavBtn) {
                const target = dashNavBtn.dataset.dashNav;
                if (target === 'explore-auctions') switchNav('auction');
                else if (target === 'explore-services') switchNav('service');
                else switchNav('all');
            }
        });

        document.addEventListener('submit', (e) => {
            if (e.target.id === 'placeBidForm') {
                e.preventDefault();
                const lid = e.target.dataset.listingId;
                const res = Store.addBid(lid, {
                    amount: document.getElementById('bidAmountInput').value,
                    duration: document.getElementById('bidDurationInput').value,
                    note: document.getElementById('bidNoteInput').value
                });
                if (res.ok) {
                    showToast(`Teklifin (${formatTRY(res.bid.amount)}) başarıyla iletildi!`);
                    openDetailModal(lid);
                    renderAll();
                } else {
                    showToast(res.error);
                }
            } else if (e.target.id === 'serviceRequestForm') {
                e.preventDefault();
                const lid = e.target.dataset.listingId;
                const res = Store.addServiceRequest(lid, {
                    proposedPrice: document.getElementById('reqPriceInput').value,
                    dateText: document.getElementById('reqDateInput').value,
                    note: document.getElementById('reqNoteInput').value
                });
                if (res.ok) {
                    showToast('İş talebin hizmet verene gönderildi!');
                    openDetailModal(lid);
                    renderAll();
                } else {
                    showToast(res.error);
                }
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            const openModals = ['profileModal', 'createModal', 'detailModal'];
            for (const id of openModals) {
                const el = document.getElementById(id);
                if (el && el.classList.contains('is-open')) {
                    closeModal(id);
                    break;
                }
            }
        });
    }

    function bootstrap() {
        Store.init();
        populateSelects();
        bindEvents();
        renderAll();
        setInterval(tickCountdowns, 1000);
    }

    document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
