# Eyyüp Efe Adıgüzel — Kişisel Portfolyo Web Sitesi

Bu proje, **Eyyüp Efe Adıgüzel (`@CoPdasten` / `eyup-adiguzel`)** için hazırlanmış modern, hızlı ve sıfır bağımlılıklı kişisel portfolyo web sitesidir.

## İçerik ve Bölümler
- **Etkileşimli Güvenlik Terminali**: `whoami`, `copsec status`, `projects --list`, `certs --verify`, `contact` ve `help` komutlarını destekleyen canlı terminal kartı.
- **Hakkımda & Uzmanlık Alanları**: Çekirdek/Sistem geliştirme, Blue Team & SOC operasyonları ve ofansif güvenlik otomasyonu yetkinlikleri.
- **CoPSeC Vitrin Bölümü (`copsec.net`)**: eBPF/XDP savunma hattı mimarisi, doğrulanmış 6 aşamalı stres testi (benchmark) metrikleri ve etkileşimli dağıtım topolojileri (Standalone, Mesh, 3-Katmanlı Air-Gapped, Alpine Edge).
- **Projeler**: Kategori bazlı filtrelenebilir açık kaynak projeler (`CoPSeC`, `Kernel-CLI`, `Tools Get GUI`, `FusionOS`, `Etap-SmatLock`, `CTF Çözücü`).
- **Sertifikalar & Eğitimler**: CyberExam, LetsDefend ve Hackviser üzerindeki SOC / Blue Team sertifika ve çalışmaları.
- **Teknik Çalışmalar & İletişim**: Topluluk katkıları, 2500+ kaynak arşivi, teknik makaleler ve doğrudan iletişim bağlantıları.

## Çalıştırma ve Özelleştirme
- Herhangi bir derleme (build) adımına ihtiyaç duymaz; `index.html` dosyasını doğrudan tarayıcıda açabilir veya yerel bir sunucu ile (`python -m http.server 8000`) çalıştırabilirsiniz.
- Yeni bir proje veya LinkedIn sertifikası eklemek için `script.js` dosyasının en üstündeki `PORTFOLIO_DATA` nesnesine yeni bir eleman eklemeniz yeterlidir.
