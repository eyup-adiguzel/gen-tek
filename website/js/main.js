/* ==========================================================================
   Onikişubat Tarih, Kültür ve Veri Portalı — Etkileşimli JavaScript Modülü
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileNav();
  initAnimatedCounters();
  initFilterGroups();
  initPopulationChart();
  initNeighborhoodTable();
  initLightboxGallery();
});

/* 1. Kaydırma Duyarlı Üst Menü */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 18) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* 2. Mobil Menü Aç / Kapat */
function initMobileNav() {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('navLinks');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* 3. Sayısal Veriler İçin Yumuşak Sayaç Animasyonu */
function initAnimatedCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const formatTR = (num) => num.toLocaleString('tr-TR');

  const animate = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    if (Number.isNaN(target)) return;

    const duration = 1200;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = formatTR(current) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatTR(target) + suffix;
      }
    };

    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    counters.forEach((c) => observer.observe(c));
  } else {
    counters.forEach(animate);
  }
}

/* 4. Kategori ve Dönem Filtreleme (Tarihçe, Gezilecek Yerler, Galeri) */
function initFilterGroups() {
  const filterContainers = document.querySelectorAll('[data-filter-group]');
  if (!filterContainers.length) return;

  filterContainers.forEach((bar) => {
    const targetSelector = bar.getAttribute('data-filter-target');
    const items = document.querySelectorAll(targetSelector);
    const buttons = bar.querySelectorAll('.filter-btn');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filterValue = btn.getAttribute('data-filter');

        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        items.forEach((item) => {
          const itemCat = item.getAttribute('data-category') || '';
          const visible = filterValue === 'all' || itemCat.split(' ').includes(filterValue);
          item.style.display = visible ? '' : 'none';
        });
      });
    });
  });
}

/* 5. TÜİK Yıllara Göre Nüfus Grafiği Etkileşimi (veriler.html) */
function initPopulationChart() {
  const chartContainer = document.getElementById('popBarChart');
  const detailBox = document.getElementById('popChartDetail');
  if (!chartContainer || !detailBox) return;

  const series = [
    {
      year: '2013',
      pop: 357870,
      note: '6360 sayılı kanun sonrası ilk resmi ilçe nüfus sayımı (Büyükşehir yapılanması başlangıcı).'
    },
    {
      year: '2016',
      pop: 396753,
      note: 'Batı çevre aksındaki yeni yerleşim alanlarıyla hızlı kentsel büyüme dönemi.'
    },
    {
      year: '2018',
      pop: 418379,
      note: 'İlçe nüfusu 400 bin eşiğini aşarak Kahramanmaraş’ın ana çekim merkezi oldu.'
    },
    {
      year: '2020',
      pop: 441681,
      note: 'Üniversite, sağlık ve ticaret yatırımlarıyla istikrarlı demografik artış sürdü.'
    },
    {
      year: '2022',
      pop: 453730,
      note: 'Tarihi zirve nüfusu: 453.730 kişi ile Türkiye’nin en büyük merkez ilçeleri arasında.'
    },
    {
      year: '2023',
      pop: 427272,
      note: '6 Şubat 2023 depremleri sonrasında geçici il dışı göçlerin nüfusa etkisi.'
    },
    {
      year: '2025*',
      pop: 447591,
      highlight: true,
      note: 'Güncel TÜİK ADNKS verisi: Yeniden yapılanma ve geri dönüşlerle 447.591 kişiye ulaştı (%50,11 erkek, %49,89 kadın).'
    }
  ];

  const minBase = 310000;
  const maxVal = 465000;

  chartContainer.innerHTML = '';

  series.forEach((item) => {
    const col = document.createElement('div');
    col.className = 'bar-col' + (item.highlight ? ' highlight' : '');
    col.setAttribute('tabindex', '0');
    col.setAttribute('role', 'button');
    col.setAttribute('aria-label', `${item.year} yılı nüfusu ${item.pop.toLocaleString('tr-TR')}`);

    const ratio = Math.max(18, Math.round(((item.pop - minBase) / (maxVal - minBase)) * 185));

    col.innerHTML = `
      <span class="bar-value">${item.pop.toLocaleString('tr-TR')}</span>
      <div class="bar-fill" style="height: ${ratio}px;"></div>
      <span class="bar-year">${item.year}</span>
    `;

    const showInfo = () => {
      detailBox.innerHTML = `
        <div><strong>${item.year} Yılı Resmi Nüfusu: ${item.pop.toLocaleString('tr-TR')} Kişi</strong> — ${item.note}</div>
      `;
    };

    col.addEventListener('mouseenter', showInfo);
    col.addEventListener('focus', showInfo);
    col.addEventListener('click', showInfo);

    chartContainer.appendChild(col);
  });
}

/* 6. Mahalle ve Coğrafi Bölge Veri Tablosu Arama & Filtreleme (veriler.html) */
function initNeighborhoodTable() {
  const searchInput = document.getElementById('mahalleSearch');
  const zoneSelect = document.getElementById('mahalleZoneFilter');
  const tableBody = document.getElementById('mahalleTableBody');
  const countLabel = document.getElementById('mahalleCountLabel');

  if (!tableBody) return;

  const rows = Array.from(tableBody.querySelectorAll('tr'));

  const filterRows = () => {
    const q = (searchInput ? searchInput.value : '').trim().toLocaleLowerCase('tr-TR');
    const zone = zoneSelect ? zoneSelect.value : 'all';
    let shown = 0;

    rows.forEach((row) => {
      const text = row.textContent.toLocaleLowerCase('tr-TR');
      const rowZone = row.getAttribute('data-zone') || '';
      const matchQuery = !q || text.includes(q);
      const matchZone = zone === 'all' || rowZone === zone;

      if (matchQuery && matchZone) {
        row.style.display = '';
        shown++;
      } else {
        row.style.display = 'none';
      }
    });

    if (countLabel) {
      countLabel.textContent = `Gösterilen: ${shown} karakteristik yerleşim (Toplam 141 mahalle içinden seçilmiş örneklem)`;
    }
  };

  if (searchInput) searchInput.addEventListener('input', filterRows);
  if (zoneSelect) zoneSelect.addEventListener('change', filterRows);
  filterRows();
}

/* 7. Gerçek Fotoğraflar İçin Tam Ekran Lightbox Görüntüleyici */
function initLightboxGallery() {
  const triggers = Array.from(document.querySelectorAll('[data-lightbox]'));
  const modal = document.getElementById('lightboxModal');
  if (!triggers.length || !modal) return;

  const imgEl = document.getElementById('lightboxImg');
  const titleEl = document.getElementById('lightboxTitle');
  const descEl = document.getElementById('lightboxDesc');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const closeBtn = document.getElementById('lightboxClose');

  let currentIndex = 0;

  const getVisibleTriggers = () =>
    triggers.filter((el) => el.offsetParent !== null);

  const openAt = (triggerEl) => {
    const visible = getVisibleTriggers();
    currentIndex = Math.max(0, visible.indexOf(triggerEl));
    renderCurrent(visible);
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const renderCurrent = (visibleList) => {
    const list = visibleList || getVisibleTriggers();
    if (!list.length) return;
    const item = list[currentIndex];
    const src = item.getAttribute('data-src') || item.querySelector('img')?.getAttribute('src');
    const title = item.getAttribute('data-title') || '';
    const desc = item.getAttribute('data-desc') || '';

    imgEl.setAttribute('src', src);
    imgEl.setAttribute('alt', title);
    titleEl.textContent = title;
    descEl.textContent = desc;
  };

  const close = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  const step = (delta) => {
    const visible = getVisibleTriggers();
    if (!visible.length) return;
    currentIndex = (currentIndex + delta + visible.length) % visible.length;
    renderCurrent(visible);
  };

  triggers.forEach((el) => {
    el.addEventListener('click', () => openAt(el));
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => step(1));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
}
