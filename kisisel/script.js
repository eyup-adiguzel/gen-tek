/**
 * Eyyüp Efe Adıgüzel — Kişisel Portfolyo Yapılandırması ve Etkileşimleri
 * Yeni proje veya LinkedIn sertifikası eklemek için aşağıdaki PORTFOLIO_DATA nesnesini düzenleyebilirsiniz.
 */

const PORTFOLIO_DATA = {
  projects: [
    {
      title: 'CoPSeC — Autonomous Threat Prevention',
      category: 'security',
      lang: 'Go 1.25+ • eBPF/XDP C++',
      description:
        'Ağ trafiğini işletim sistemi soket katmanına ulaşmadan doğrudan NIC sürücüsünde (XDP) hat hızında filtreleyen, sıfır soketli TCP Tarpit ve Shannon Entropi analizi içeren çekirdek seviyesi savunma platformu.',
      highlights: [
        '111,111 PPS @ 21.8 µs gecikme ile XDP_DROP paket filtreleme',
        'Port 2223 üzerinde 0 soket tahsisli eBPF TCP Tarpit koruması',
        'SQLite WAL + SHA-256 Merkle ağacı ile kriptografik denetim kaydı'
      ],
      tags: ['eBPF/XDP', 'Go', 'C/C++', 'mTLS gRPC', 'Linux Kernel 6.x'],
      links: [
        { label: 'copsec.net ↗', url: 'https://copsec.net' }
      ]
    },
    {
      title: 'Kernel-CLI Pentesting Framework',
      category: 'security',
      lang: 'Python',
      description:
        'Bağlam tabanlı karar mekanizması, risk skorlaması ve adaptif tarama sunan otonom "Jarvis Modu"na sahip modüler sızma testi ve güvenlik analizi çatısı.',
      highlights: [
        'Ağ/port/servis keşfi ve SSL/TLS sertifika güvenlik analizi',
        'Web zafiyet tarayıcısı (XSS, SQLi, form keşfi) ve OSINT modülleri',
        'Vaka yönetimi (Case Management) ve payload üretim araçları'
      ],
      tags: ['Python', 'Pentesting', 'Otonom Tarama', 'Web Security', 'OSINT'],
      links: [
        { label: 'GitHub ↗', url: 'https://github.com/eyup-adiguzel/Kernel-CLI' }
      ]
    },
    {
      title: 'Tools Get — Terminal Araçları Grafik Arayüzü',
      category: 'system',
      lang: 'Python • GTK 3.0+',
      description:
        'Pardus 21.0+ ve Debian tabanlı Linux dağıtımları için geliştirilen paket yönetimi, yerleşik terminal emülatörü ve gerçek zamanlı sistem izleme masaüstü uygulaması.',
      highlights: [
        'PolicyKit entegrasyonu ve toplu paket kurulum kuyruğu',
        'Canlı CPU, RAM ve ağ hızı/trafik izleme grafikleri',
        'Light, Dark, Nord ve Dracula tema desteği'
      ],
      tags: ['Pardus', 'Linux GUI', 'GTK 3.0+', 'PolicyKit', 'Sistem Yönetimi'],
      links: [
        { label: 'GitHub ↗', url: 'https://github.com/eyup-adiguzel/Terminal-Tools-Grafik-Aray-z-' }
      ]
    },
    {
      title: 'FusionOS',
      category: 'system',
      lang: 'C',
      description:
        'Düşük seviyeli sistem programlama, bellek yönetimi ve işletim sistemi çekirdek mimarilerini pratik etmek amacıyla C dili ile geliştirilen açık kaynak işletim sistemi çalışması.',
      highlights: [
        'C dili ile düşük seviyeli donanım ve çekirdek soyutlamaları',
        'Boost Software License 1.0 ile açık kaynak mimari yapısı',
        'Sistem başlatma ve temel çekirdek bileşen denemeleri'
      ],
      tags: ['C', 'OSDev', 'Sistem Programlama', 'Düşük Seviye Mimari'],
      links: [
        { label: 'GitHub ↗', url: 'https://github.com/eyup-adiguzel/FusionOS' }
      ]
    },
    {
      title: 'Etap-SmatLock',
      category: 'system',
      lang: 'Python',
      description:
        'Eğitim kurumlarında kullanılan ETAP (Pardus Etkileşimli Tahta) sistemleri için yetkisiz erişimi önlemeye yönelik geliştirilen akıllı kilit ve güvenlik yönetim aracı.',
      highlights: [
        'Pardus ETAP ortamlarıyla uyumlu hafif güvenlik katmanı',
        'Yetkilendirme ve oturum kilitleme otomasyonu',
        'Pratik kurulum ve düşük sistem kaynağı tüketimi'
      ],
      tags: ['Python', 'ETAP / Pardus', 'Erişim Kontrolü', 'Linux Güvenliği'],
      links: [
        { label: 'GitHub ↗', url: 'https://github.com/eyup-adiguzel/Etap-SmatLock' }
      ]
    },
    {
      title: 'CTF Çözücü & Güvenlik Araç Seti',
      category: 'security',
      lang: 'Multi-Tool',
      description:
        'Capture The Flag (CTF) yarışmalarında karşılaşılan kriptografi, kod çözme (decoding), tersine mühendislik ve temel analiz aşamalarını hızlandıran yardımcı araçlar.',
      highlights: [
        'Hızlı encoding/decoding ve şifreleme analizi yardımcıları',
        'CTF senaryolarında tekrarlayan analiz adımlarının otomasyonu',
        'Açık kaynak topluluk odaklı pratik betikler'
      ],
      tags: ['CTF', 'Kriptografi', 'Analiz', 'Siber Güvenlik'],
      links: [
        { label: 'GitHub ↗', url: 'https://github.com/eyup-adiguzel/ctf-z-c-' }
      ]
    }
  ],

  certifications: [
    {
      title: 'SOC Fundamentals',
      issuer: 'CyberExam • Blue Team & SOC',
      description:
        'Güvenlik Operasyon Merkezi (SOC) süreçleri, mavi takım savunma prensipleri, olay tespiti, log korelasyonu ve tehdit analizi temellerini kapsayan yetkinlik sertifikası.',
      skills: ['SOC Operasyonları', 'Blue Team', 'Olay Tespiti', 'Tehdit Analizi'],
      profileUrl: 'https://www.linkedin.com/in/eyup-adiguzel'
    },
    {
      title: 'Web Attack Detection and Analysis',
      issuer: 'SOC & Savunma Eğitimi (LinkedIn)',
      description:
        'HTTP/HTTPS trafiği ve sunucu logları üzerinden SQL Injection, XSS, Command Injection, LFI/RFI ve kaba kuvvet saldırılarının tespiti ve adli analizi.',
      skills: ['Web Güvenliği', 'HTTP Trafik Analizi', 'SQLi & XSS Tespiti', 'Log Analizi'],
      profileUrl: 'https://www.linkedin.com/in/eyup-adiguzel'
    },
    {
      title: 'SOC Analyst Learning Path',
      issuer: 'LetsDefend / SOC Eğitim Yolu',
      description:
        'Gerçek dünya saldırı senaryoları üzerinde SIEM alarm triyajı, zararlı yazılım analizi temelleri, ağ trafiği incelemesi ve olay müdahale (Incident Response) eğitim serisi.',
      skills: ['SIEM & Triyaj', 'Incident Response', 'Ağ Analizi', 'DFIR'],
      profileUrl: 'https://www.linkedin.com/in/eyup-adiguzel'
    },
    {
      title: 'Uygulamalı Siber Güvenlik Laboratuvarları',
      issuer: 'LetsDefend • Hackviser • CyberExam',
      description:
        'Hem mavi takım (savunma, log inceleme, anomali yakalama) hem de kırmızı takım (zafiyet keşfi, sistem sızma testleri) senaryolarında sürekli pratik laboratuvar çalışmaları.',
      skills: ['Hands-on Labs', 'Red & Blue Team', 'Zafiyet Keşfi', 'Sürekli Gelişim'],
      profileUrl: 'https://www.linkedin.com/in/eyup-adiguzel'
    }
  ],

  topologies: {
    standalone: {
      title: 'Standalone Host (Tek Sunucu Tam Koruma)',
      description:
        'VPS veya fiziksel sunucuda eth0 üzerinde çalışan eBPF C sürücü kancası, Go 1.25 çalışma zamanı (SOAR, Entropi ve Tarpit motorları), yerel Web SOC arayüzü ve CEF/RFC 5424 Syslog dışa aktarımı bir arada çalışır.',
      ports: ['XDP Driver Hook', 'Web SOC :8080', 'SQLite WAL', 'Syslog RFC 5424']
    },
    mesh: {
      title: 'Standart Dağıtık Mesh (Edge + Merkez Kontrolcü)',
      description:
        'Uç sensörler (Edge Collectors) ile merkezi kontrolcü arasında çift yönlü mTLS gRPC (:50051) ve Memberlist Gossip (:7946) protokolleri kullanılarak tehdit istihbaratı <50 ms içinde tüm filoya yayılır.',
      ports: ['mTLS gRPC :50051', 'Gossip Mesh :7946', '< 50 ms Yayılım', 'Filo Senkronizasyonu']
    },
    tiered: {
      title: 'Kurumsal 3-Katmanlı Mimari (Air-Gapped Vault)',
      description:
        'DMZ uç sensörleri (yalnızca giden mTLS bağlantısı, arayüzsüz), dış ağdan yalıtılmış Tier-1 Çekirdek Kasa (SQLite WAL + SHA-256 Merkle denetim defteri) ve yerel disk tutmayan geçici Analist Kokpiti katmanlarından oluşur.',
      ports: ['Tier-2 DMZ Sensor', 'Tier-1 Air-Gapped Vault', 'SHA-256 Merkle Ledger', 'Zero-Disk Cockpit']
    },
    alpine: {
      title: 'Alpine Linux Edge (Ultra Hafif Uç Savunma)',
      description:
        'musl-libc, OpenRC ve saf POSIX kabuğu üzerinde <18 MB RAM tüketimiyle çalışan, Linux Kernel 6.x BTF XDP yerel hızlandırma destekli mikro savunma profili.',
      ports: ['< 18 MB RAM', 'musl-libc & OpenRC', 'Kernel 6.x BTF', 'Native XDP']
    }
  }
};

/* ---------- Escape Helper ---------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ---------- Render Projects ---------- */
function renderProjects(filter = 'all') {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;

  const filtered =
    filter === 'all'
      ? PORTFOLIO_DATA.projects
      : PORTFOLIO_DATA.projects.filter((p) => p.category === filter);

  grid.innerHTML = filtered
    .map(
      (project) => `
      <article class="project-card">
        <div>
          <div class="project-top">
            <span class="project-lang">${escapeHtml(project.lang)}</span>
            <div class="project-links">
              ${project.links
                .map(
                  (link) =>
                    `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="project-link">${escapeHtml(link.label)}</a>`
                )
                .join('')}
            </div>
          </div>
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.description)}</p>
          <ul class="project-highlights">
            ${project.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
        <div class="tag-list">
          ${project.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}
        </div>
      </article>
    `
    )
    .join('');
}

/* ---------- Render Certifications ---------- */
function renderCertifications() {
  const grid = document.getElementById('certsGrid');
  if (!grid) return;

  grid.innerHTML = PORTFOLIO_DATA.certifications
    .map(
      (cert) => `
      <article class="cert-card">
        <div class="cert-badge" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="6"/>
            <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
          </svg>
        </div>
        <div>
          <span class="cert-issuer">${escapeHtml(cert.issuer)}</span>
          <h3>${escapeHtml(cert.title)}</h3>
          <p>${escapeHtml(cert.description)}</p>
          <div class="tag-list">
            ${cert.skills.map((s) => `<span>${escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

/* ---------- Render CoPSeC Topology ---------- */
function renderTopology(key = 'standalone') {
  const panel = document.getElementById('topologyPanel');
  const topo = PORTFOLIO_DATA.topologies[key];
  if (!panel || !topo) return;

  panel.innerHTML = `
    <div class="topo-desc">
      <h4>${escapeHtml(topo.title)}</h4>
      <p>${escapeHtml(topo.description)}</p>
    </div>
    <div class="topo-ports">
      ${topo.ports.map((p) => `<code>${escapeHtml(p)}</code>`).join('')}
    </div>
  `;
}

/* ---------- Interactive Terminal ---------- */
const TERMINAL_COMMANDS = {
  whoami: () => [
    '<span class="term-ok">Eyyüp Efe Adıgüzel</span> <span class="term-muted">(@CoPdasten / eyup-adiguzel)</span>',
    'Rol       : Siber Güvenlik Araştırmacısı & Sistem Geliştiricisi',
    'Konum     : Kahramanmaraş, Türkiye',
    'Uzmanlık  : Linux Kernel (eBPF/XDP), Go, Python, C/C++, SOC & Blue Team',
    'Amiral    : <span class="term-accent">https://copsec.net</span> — Kernel-Native Threat Prevention'
  ],
  'copsec status': () => [
    '<span class="term-ok">[●] CoPSeC Engine ACTIVE</span> — Linux 6.x Native XDP Hook',
    ' ├─ Throughput   : 111,111 PPS @ 21.8 µs (XDP_DROP, <4% CPU)',
    ' ├─ TCP Tarpit   : Port 2223 Zero-Socket Loop (0 sockets / 5K SYN)',
    ' ├─ Entropy Trap : H ≥ 6.5 Autonomous Mitigation (42 ms response)',
    ' └─ Audit Ledger : SQLite WAL + SHA-256 Merkle Verified [PASS]'
  ],
  'projects --list': () => [
    '<span class="term-accent">Açık Kaynak Projeler:</span>',
    ' 1. CoPSeC          [Go, eBPF/XDP, C++]  -> Çekirdek seviyesi otonom savunma',
    ' 2. Kernel-CLI      [Python, Jarvis AI]  -> Modüler sızma testi ve OSINT çatısı',
    ' 3. Tools Get GUI   [Python, GTK 3.0+]   -> Pardus/Linux paket & sistem arayüzü',
    ' 4. FusionOS        [C, OSDev]           -> Düşük seviyeli işletim sistemi çalışması',
    ' 5. Etap-SmatLock   [Python]             -> ETAP akıllı tahta kilit sistemi'
  ],
  'certs --verify': () => [
    '<span class="term-accent">Sertifikalar & SOC Eğitimleri (LinkedIn):</span>',
    ' [✓] CyberExam  — SOC Fundamentals (Blue Team & SOC)',
    ' [✓] LetsDefend — Web Attack Detection and Analysis',
    ' [✓] LetsDefend — SOC Analyst Learning Path',
    ' [✓] Aktif Pratik — Hackviser & LetsDefend Güvenlik Laboratuvarları'
  ],
  contact: () => [
    'E-posta  : <span class="term-ok">eyupadiguzel20@gmail.com</span>',
    'GitHub   : https://github.com/eyup-adiguzel',
    'LinkedIn : https://www.linkedin.com/in/eyup-adiguzel',
    'Proje    : https://copsec.net'
  ],
  help: () => [
    'Kullanılabilir komutlar:',
    '  <span class="term-cmd">whoami</span>          — Profil özeti ve odak alanları',
    '  <span class="term-cmd">copsec status</span>   — CoPSeC çekirdek savunma telemetrisi',
    '  <span class="term-cmd">projects --list</span> — Geliştirilen projelerin listesi',
    '  <span class="term-cmd">certs --verify</span>  — Sertifikalar ve SOC yetkinlikleri',
    '  <span class="term-cmd">contact</span>         — İletişim ve sosyal ağ bağlantıları',
    '  <span class="term-cmd">clear</span>           — Terminal ekranını temizle'
  ]
};

function runTerminalCommand(rawCmd, clearBefore = false) {
  const output = document.getElementById('terminalOutput');
  if (!output) return;

  const cmd = rawCmd.trim().toLowerCase();
  if (!cmd) return;

  if (clearBefore || cmd === 'clear') {
    output.innerHTML = '';
    if (cmd === 'clear') return;
  }

  const promptLine = document.createElement('div');
  promptLine.className = 'term-line';
  promptLine.innerHTML = `<span class="term-muted">eyup@kernel:~$</span> <span class="term-cmd">${escapeHtml(rawCmd)}</span>`;
  output.appendChild(promptLine);

  const handler =
    TERMINAL_COMMANDS[cmd] ||
    (cmd === 'certs' ? TERMINAL_COMMANDS['certs --verify'] : null) ||
    (cmd === 'projects' || cmd === 'ls' ? TERMINAL_COMMANDS['projects --list'] : null);

  const lines = handler
    ? handler()
    : [
        `<span class="term-muted">Komut bulunamadı: "${escapeHtml(rawCmd)}". Yardım için </span><span class="term-cmd">help</span><span class="term-muted"> yazın.</span>`
      ];

  lines.forEach((html) => {
    const row = document.createElement('div');
    row.className = 'term-line';
    row.innerHTML = html;
    output.appendChild(row);
  });

  const spacer = document.createElement('div');
  spacer.style.height = '0.45rem';
  output.appendChild(spacer);

  output.scrollTop = output.scrollHeight;
}

/* ---------- Initialize ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // Set current year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Initial renders
  renderProjects('all');
  renderCertifications();
  renderTopology('standalone');
  runTerminalCommand('whoami', true);

  // Project filter buttons
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects(btn.dataset.filter || 'all');
    });
  });

  // Topology tabs
  document.querySelectorAll('.topo-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.topo-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderTopology(tab.dataset.topo || 'standalone');
    });
  });

  // Terminal shortcut chips
  document.querySelectorAll('.term-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.term-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      runTerminalCommand(chip.dataset.cmd || 'whoami');
    });
  });

  // Terminal input form
  const termForm = document.getElementById('terminalForm');
  const termInput = document.getElementById('terminalInput');
  if (termForm && termInput) {
    termForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = termInput.value;
      if (val.trim()) {
        runTerminalCommand(val);
        termInput.value = '';
      }
    });
  }

  // Copy email button
  const copyBtn = document.getElementById('copyEmailBtn');
  const copyText = document.getElementById('copyEmailText');
  if (copyBtn && copyText) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'eyupadiguzel20@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyText.textContent = 'Kopyalandı!';
        setTimeout(() => {
          copyText.textContent = 'E-postayı Kopyala';
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // Mobile navigation toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
});
