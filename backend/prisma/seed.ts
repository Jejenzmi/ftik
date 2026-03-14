import { PrismaClient, UserRole, NewsStatus, AnnStatus, AnnPriority, MediaType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱  Seeding database FTIK UNISMU...\n");

  // ── 1. USERS ───────────────────────────────────────────────────────────────
  console.log("👤  Membuat akun pengguna...");

  const superadminPwd = await bcrypt.hash("SuperAdmin@2025", 12);
  const adminPwd      = await bcrypt.hash("Admin@FTIK2025",  12);
  const editorPwd     = await bcrypt.hash("Editor@FTIK2025", 12);

  const superadmin = await prisma.user.upsert({
    where: { username: "superadmin" },
    update: {},
    create: {
      username: "superadmin",
      email:    "superadmin@ftik.unismu.ac.id",
      password: superadminPwd,
      fullName: "Super Administrator",
      role:     UserRole.SUPERADMIN,
    },
  });

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email:    "admin@ftik.unismu.ac.id",
      password: adminPwd,
      fullName: "Administrator FTIK",
      role:     UserRole.ADMIN,
    },
  });

  const editor = await prisma.user.upsert({
    where: { username: "editor" },
    update: {},
    create: {
      username: "editor",
      email:    "editor@ftik.unismu.ac.id",
      password: editorPwd,
      fullName: "Editor Konten FTIK",
      role:     UserRole.EDITOR,
    },
  });

  console.log(`   ✅  3 user dibuat (superadmin / admin / editor)`);

  // ── 2. STUDY PROGRAMS ──────────────────────────────────────────────────────
  console.log("🎓  Membuat program studi...");

  const programs = [
    {
      name: "Teknik Mesin", nameEn: "Mechanical Engineering",
      slug: "teknik-mesin", level: "S1", accreditation: "B",
      headName: "Dr. Ir. Budi Santoso, M.T.",
      icon: "⚙️", color: "#f59e0b", sortOrder: 1, studentCount: 412,
      description: "Program Studi Teknik Mesin FTIK UNISMU berfokus pada penguasaan ilmu dan teknologi rekayasa mesin yang mencakup perancangan, manufaktur, sistem energi, dan otomasi industri. Lulusan mampu merancang sistem mekanik inovatif yang memenuhi standar industri nasional dan internasional.",
      descriptionEn: "The Mechanical Engineering study program at FTIK UNISMU focuses on mastery of mechanical engineering sciences and technology, including design, manufacturing, energy systems, and industrial automation. Graduates are capable of designing innovative mechanical systems that meet national and international industry standards.",
      vision: "Menjadi program studi unggul dan terkemuka di bidang teknik mesin yang berwawasan global serta berakhlak mulia pada tahun 2030.",
      mission: "1. Menyelenggarakan pendidikan teknik mesin yang berkualitas dan berbasis kompetensi\n2. Mengembangkan penelitian inovatif di bidang rekayasa mesin\n3. Melaksanakan pengabdian kepada masyarakat berbasis teknologi tepat guna\n4. Menjalin kerjasama dengan industri dan perguruan tinggi dalam dan luar negeri",
    },
    {
      name: "Teknik Elektro", nameEn: "Electrical Engineering",
      slug: "teknik-elektro", level: "S1", accreditation: "B",
      headName: "Prof. Dr. Heri Susanto, M.Eng.",
      icon: "⚡", color: "#2563eb", sortOrder: 2, studentCount: 387,
      description: "Program Studi Teknik Elektro FTIK UNISMU mencetak insinyur yang kompeten di bidang sistem tenaga listrik, elektronika daya, telekomunikasi, dan sistem kendali cerdas. Didukung laboratorium modern dan kolaborasi industri yang kuat.",
      descriptionEn: "The Electrical Engineering study program at FTIK UNISMU produces competent engineers in electrical power systems, power electronics, telecommunications, and intelligent control systems. Supported by modern laboratories and strong industry collaboration.",
      vision: "Menjadi program studi teknik elektro yang unggul dalam inovasi teknologi ketenagalistrikan dan sistem cerdas bertaraf internasional.",
      mission: "1. Menyelenggarakan pendidikan teknik elektro berbasis kurikulum KKNI\n2. Mengembangkan riset unggulan bidang sistem tenaga dan kontrol cerdas\n3. Mendorong inovasi teknologi melalui inkubator bisnis kampus\n4. Membangun ekosistem kerjasama industri yang berkelanjutan",
    },
    {
      name: "Sistem Informasi", nameEn: "Information Systems",
      slug: "sistem-informasi", level: "S1", accreditation: "A",
      headName: "Dr. Dewi Rahmawati, M.Kom.",
      icon: "💻", color: "#10b981", sortOrder: 3, studentCount: 534,
      description: "Program Studi Sistem Informasi FTIK UNISMU mengintegrasikan teknologi informasi mutakhir dengan manajemen bisnis strategis. Lulusan siap memimpin transformasi digital di sektor industri, pemerintahan, dan layanan publik dengan kompetensi full-stack development, analisis data, dan manajemen sistem informasi enterprise.",
      descriptionEn: "The Information Systems study program at FTIK UNISMU integrates cutting-edge information technology with strategic business management. Graduates are ready to lead digital transformation in industrial, government, and public service sectors with full-stack development, data analysis, and enterprise information system management competencies.",
      vision: "Menjadi program studi Sistem Informasi terbaik di Jawa Barat yang menghasilkan profesional IT berintegritas dan berdaya saing global pada tahun 2028.",
      mission: "1. Menyelenggarakan pendidikan SI berbasis industri dan riset\n2. Mengembangkan inovasi di bidang AI, Big Data, dan Cloud Computing\n3. Membentuk karakter lulusan yang beretika dan berintegritas\n4. Memperkuat jaringan alumni dan kemitraan industri teknologi",
    },
  ];

  for (const p of programs) {
    await prisma.studyProgram.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }
  console.log("   ✅  3 program studi dibuat");

  // ── 3. MENUS ───────────────────────────────────────────────────────────────
  console.log("☰   Membuat struktur menu...");

  // Top-level menus
  const menuBeranda   = await prisma.menu.create({ data: { label: "Beranda", labelEn: "Home", href: "/", icon: "🏠", sortOrder: 1 } });
  const menuProfil    = await prisma.menu.create({ data: { label: "Profil", labelEn: "Profile", href: "/profil", icon: "👤", sortOrder: 2 } });
  const menuProdi     = await prisma.menu.create({ data: { label: "Program Studi", labelEn: "Study Programs", href: "/prodi", icon: "📚", sortOrder: 3 } });
  const menuAkademik  = await prisma.menu.create({ data: { label: "Akademik", labelEn: "Academic", href: "/akademik", icon: "🏫", sortOrder: 4 } });
  const menuPenelitian= await prisma.menu.create({ data: { label: "Penelitian", labelEn: "Research", href: "/penelitian", icon: "🔬", sortOrder: 5 } });
  const menuKontak    = await prisma.menu.create({ data: { label: "Kontak", labelEn: "Contact", href: "/kontak", icon: "📞", sortOrder: 6 } });
  await prisma.menu.create({ data: { label: "PMB 2025", labelEn: "Admission", href: "https://pmb.unismu.ac.id", icon: "⭐", sortOrder: 7, target: "_blank" } });

  // Sub-menus: Profil
  for (const [label, href, labelEn, i] of [
    ["Sambutan Dekan",    "/profil/dekan",    "Dean's Foreword",    1],
    ["Visi & Misi",       "/profil/visi-misi","Vision & Mission",   2],
    ["Struktur Organisasi","/profil/struktur","Organizational Structure", 3],
    ["Tenaga Pendidik",   "/profil/dosen",    "Academic Staff",     4],
  ] as [string, string, string, number][]) {
    await prisma.menu.create({ data: { label, labelEn, href, parentId: menuProfil.id, sortOrder: i } });
  }

  // Sub-menus: Prodi
  for (const [label, href, labelEn, i] of [
    ["Teknik Mesin",   "/prodi/teknik-mesin",   "Mechanical Engineering", 1],
    ["Teknik Elektro", "/prodi/teknik-elektro",  "Electrical Engineering", 2],
    ["Sistem Informasi","/prodi/sistem-informasi","Information Systems",   3],
  ] as [string, string, string, number][]) {
    await prisma.menu.create({ data: { label, labelEn, href, parentId: menuProdi.id, sortOrder: i } });
  }

  // Sub-menus: Akademik
  for (const [label, href, i] of [
    ["Kalender Akademik", "/akademik/kalender", 1],
    ["Jadwal Kuliah",     "/akademik/jadwal",   2],
    ["Kurikulum",         "/akademik/kurikulum",3],
    ["Beasiswa",          "/akademik/beasiswa", 4],
  ] as [string, string, number][]) {
    await prisma.menu.create({ data: { label, href, parentId: menuAkademik.id, sortOrder: i } });
  }

  // Sub-menus: Penelitian
  for (const [label, href, i] of [
    ["Publikasi Jurnal",     "/penelitian/publikasi",  1],
    ["Repository",           "/penelitian/repository", 2],
    ["Pengabdian Masyarakat","/penelitian/pkm",        3],
  ] as [string, string, number][]) {
    await prisma.menu.create({ data: { label, href, parentId: menuPenelitian.id, sortOrder: i } });
  }

  console.log("   ✅  Menu navigasi lengkap dibuat");

  // ── 4. NEWS ────────────────────────────────────────────────────────────────
  console.log("📰  Membuat berita...");

  const newsData = [
    {
      title: "Peresmian Laboratorium AI & IoT Terintegrasi Pertama di UNISMU",
      slug: "peresmian-laboratorium-ai-iot-terintegrasi-unismu",
      excerpt: "FTIK UNISMU resmi membuka laboratorium kecerdasan buatan dan Internet of Things yang menjadi yang pertama dan terlengkap di lingkungan UNISMU.",
      content: `<p>FTIK UNISMU dengan bangga meresmikan Laboratorium AI & IoT Terintegrasi pada tanggal 5 Maret 2025. Laboratorium berteknologi tinggi ini dilengkapi dengan workstation AI, sensor IoT, dan infrastruktur cloud computing terkini.</p>
<p>Peresmian dihadiri oleh Rektor UNISMU, Dekan FTIK, dan perwakilan dari puluhan perusahaan teknologi mitra kampus. Laboratorium ini akan menjadi pusat riset dan pengembangan bagi dosen dan mahasiswa FTIK.</p>
<p>"Investasi pada laboratorium ini merupakan komitmen nyata kami dalam menyiapkan lulusan yang siap menghadapi tantangan industri 4.0 dan 5.0," ujar Dekan FTIK dalam sambutannya.</p>`,
      category: "Unggulan", status: NewsStatus.PUBLISH, featured: true,
      authorId: admin.id, viewCount: 342,
      publishedAt: new Date("2025-03-05"),
    },
    {
      title: "Mahasiswa FTIK Raih Juara 1 Hackathon Nasional InnoTech 2025",
      slug: "mahasiswa-ftik-juara-hackathon-nasional-innotech-2025",
      excerpt: "Tim mahasiswa FTIK UNISMU berhasil menyisihkan 200 tim dari 80 perguruan tinggi se-Indonesia dalam kompetisi Hackathon bergengsi InnoTech 2025.",
      content: `<p>Prestasi membanggakan kembali ditorehkan oleh mahasiswa FTIK UNISMU. Tim yang terdiri dari tiga mahasiswa Sistem Informasi semester 6 berhasil meraih juara pertama dalam Hackathon Nasional InnoTech 2025 yang diselenggarakan di Jakarta Convention Center.</p>
<p>Mereka mengembangkan aplikasi berbasis AI untuk membantu petani kecil mengoptimalkan hasil panen melalui analisis data cuaca dan tanah secara real-time. Solusi inovatif ini mendapat nilai tertinggi dari para juri yang terdiri dari praktisi teknologi terkemuka.</p>
<p>Tim mendapatkan hadiah senilai Rp 75 juta beserta kesempatan magang di perusahaan teknologi tier-1 di Jakarta.</p>`,
      category: "Prestasi", status: NewsStatus.PUBLISH, featured: true,
      authorId: editor.id, viewCount: 218,
      publishedAt: new Date("2025-02-18"),
    },
    {
      title: "Seminar Nasional Implementasi AI dalam Sistem Pendidikan Indonesia",
      slug: "seminar-nasional-ai-sistem-pendidikan-indonesia",
      excerpt: "FTIK UNISMU menyelenggarakan seminar nasional yang menghadirkan pakar AI dari berbagai universitas dan perusahaan teknologi terkemuka.",
      content: `<p>Program Studi Sistem Informasi FTIK UNISMU menyelenggarakan Seminar Nasional bertajuk "AI Revolution in Education: Challenges and Opportunities" pada 15 Januari 2025.</p>
<p>Acara ini menghadirkan pembicara-pembicara ternama, di antaranya Prof. Dr. Ahmad Fauzi dari ITS Surabaya dan Dr. Sarah Johnson dari Stanford University yang hadir secara daring.</p>
<p>Lebih dari 500 peserta dari 45 perguruan tinggi se-Indonesia hadir baik secara langsung maupun virtual. Seminar ini menghasilkan rekomendasi kebijakan untuk integrasi AI dalam kurikulum pendidikan tinggi nasional.</p>`,
      category: "Seminar", status: NewsStatus.PUBLISH, featured: false,
      authorId: editor.id, viewCount: 189,
      publishedAt: new Date("2025-01-10"),
    },
    {
      title: "FTIK UNISMU Tandatangani MoU dengan 5 Perusahaan Teknologi",
      slug: "ftik-unismu-mou-5-perusahaan-teknologi",
      excerpt: "Penandatanganan MoU strategis dengan PT Telkom Indonesia, PT Bank BRI, CV Digital Nusantara, dan dua perusahaan startup teknologi membuka peluang magang dan rekrutmen bagi mahasiswa.",
      content: `<p>FTIK UNISMU secara resmi menandatangani Memorandum of Understanding (MoU) dengan 5 perusahaan teknologi terkemuka pada awal Januari 2025. Penandatanganan berlangsung di Aula UNISMU yang dihadiri oleh pimpinan dari kedua belah pihak.</p>
<p>Kerjasama ini mencakup program magang terstruktur, rekrutmen lulusan, penelitian bersama, dan pengembangan kurikulum berbasis industri. Mahasiswa akan mendapatkan akses langsung ke proyek nyata industri selama masa studi mereka.</p>`,
      category: "Kerjasama", status: NewsStatus.PUBLISH, featured: false,
      authorId: admin.id, viewCount: 156,
      publishedAt: new Date("2025-01-02"),
    },
    {
      title: "Pendaftaran Program Magang Industri Semester Genap 2024/2025 Dibuka",
      slug: "pendaftaran-program-magang-industri-genap-2025",
      excerpt: "FTIK membuka pendaftaran program magang industri bersubsidi bagi mahasiswa semester 5 ke atas. Tersedia 80 posisi di 15 perusahaan teknologi mitra.",
      content: `<p>Program Magang Industri FTIK UNISMU Semester Genap 2024/2025 kini resmi dibuka. Program ini merupakan bagian dari implementasi Kurikulum Merdeka Belajar Kampus Merdeka (MBKM) yang memungkinkan mahasiswa mendapatkan pengalaman kerja nyata.</p>
<p>Tersedia 80 posisi magang di 15 perusahaan teknologi mitra, mulai dari startup digital, perusahaan IT enterprise, hingga BUMN bidang teknologi. Mahasiswa akan mendapat bimbingan dari mentor berpengalaman dan pengakuan 20 SKS.</p>`,
      category: "Akademik", status: NewsStatus.DRAFT, featured: false,
      authorId: editor.id, viewCount: 0,
      publishedAt: null,
    },
  ];

  for (const n of newsData) {
    await prisma.news.upsert({ where: { slug: n.slug }, update: {}, create: n });
  }
  console.log("   ✅  5 berita dibuat");

  // ── 5. ANNOUNCEMENTS ───────────────────────────────────────────────────────
  console.log("📣  Membuat pengumuman...");

  const announcementsData = [
    {
      title: "Jadwal Ujian Akhir Semester (UAS) Genap 2024/2025",
      content: "UAS akan dilaksanakan pada tanggal 16–27 Juni 2025. Mahasiswa diwajibkan hadir tepat waktu, membawa KTM, dan mematuhi tata tertib ujian. Tidak ada susulan kecuali ada surat keterangan sakit dari dokter.",
      category: "Akademik", priority: AnnPriority.HIGH, status: AnnStatus.ACTIVE,
      authorId: admin.id, startDate: new Date("2025-06-01"), endDate: new Date("2025-06-30"),
    },
    {
      title: "Info Beasiswa FTIK UNISMU Peduli Semester Ganjil 2025/2026",
      content: "Program beasiswa bagi mahasiswa kurang mampu namun berprestasi. Persyaratan: IPK ≥ 3.00, aktif di organisasi kampus, surat keterangan tidak mampu dari kelurahan. Pendaftaran dibuka 1–31 Agustus 2025 melalui Sistem Akademik Online.",
      category: "Beasiswa", priority: AnnPriority.HIGH, status: AnnStatus.ACTIVE,
      authorId: admin.id, startDate: new Date("2025-07-01"), endDate: new Date("2025-08-31"),
    },
    {
      title: "FTIK Job Fair 2025 – Connecting Talent & Industry",
      content: "Job Fair akan diselenggarakan di Gedung Serbaguna UNISMU pada 20–21 November 2025. Lebih dari 30 perusahaan teknologi akan hadir. Mahasiswa wajib mendaftar online melalui portal karir kampus untuk mendapatkan akses masuk.",
      category: "Karier", priority: AnnPriority.NORMAL, status: AnnStatus.ACTIVE,
      authorId: admin.id, startDate: new Date("2025-11-01"), endDate: new Date("2025-11-21"),
    },
    {
      title: "Batas Akhir Pengumpulan Laporan Tugas Akhir",
      content: "Batas akhir pengumpulan draft laporan tugas akhir dan skripsi adalah 30 November 2025 pukul 16.00 WIB. Pengumpulan dilakukan secara fisik ke Sekretariat Prodi dan unggah softcopy ke Repository Kampus.",
      category: "Akademik", priority: AnnPriority.NORMAL, status: AnnStatus.ACTIVE,
      authorId: editor.id, startDate: new Date("2025-11-01"), endDate: new Date("2025-11-30"),
    },
    {
      title: "Penerimaan Mahasiswa Baru (PMB) FTIK UNISMU 2025/2026",
      content: "Jalur Reguler PMB FTIK UNISMU Tahun Akademik 2025/2026 resmi dibuka. Daftar online di pmb.unismu.ac.id. Tersedia beasiswa prestasi hingga 100% biaya kuliah bagi pendaftar dengan nilai rapor tertinggi.",
      category: "PMB", priority: AnnPriority.HIGH, status: AnnStatus.ACTIVE,
      authorId: admin.id, startDate: new Date("2025-01-01"), endDate: new Date("2025-09-30"),
    },
  ];

  for (const a of announcementsData) {
    await prisma.announcement.create({ data: a });
  }
  console.log("   ✅  5 pengumuman dibuat");

  // ── 6. EXTERNAL LINKS ──────────────────────────────────────────────────────
  console.log("🔗  Membuat hyperlink eksternal...");

  const linksData = [
    { title: "Kemendikbudristek RI", url: "https://kemdikbud.go.id", category: "Pemerintah", icon: "🏛️", description: "Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI", sortOrder: 1 },
    { title: "LLDIKTI Wilayah IV",  url: "https://lldikti4.kemdikbud.go.id", category: "Pemerintah", icon: "🏫", description: "Lembaga Layanan Pendidikan Tinggi Wilayah IV Jawa Barat & Banten", sortOrder: 2 },
    { title: "BAN-PT",              url: "https://www.banpt.or.id", category: "Akreditasi", icon: "🎖️", description: "Badan Akreditasi Nasional Perguruan Tinggi", sortOrder: 1 },
    { title: "LAM Teknik",          url: "https://lamteknik.or.id", category: "Akreditasi", icon: "⚙️", description: "Lembaga Akreditasi Mandiri Teknik", sortOrder: 2 },
    { title: "Google Scholar",      url: "https://scholar.google.com", category: "Akademik", icon: "🔬", description: "Mesin pencari karya ilmiah dan publikasi akademik", sortOrder: 1 },
    { title: "SINTA Kemdikbud",     url: "https://sinta.kemdikbud.go.id", category: "Akademik", icon: "📊", description: "Science and Technology Index – Sistem Indeksasi Riset Indonesia", sortOrder: 2 },
    { title: "IEEE Xplore",         url: "https://ieeexplore.ieee.org", category: "Akademik", icon: "⚡", description: "Database jurnal teknik dan ilmu komputer internasional", sortOrder: 3 },
    { title: "PMB UNISMU",          url: "https://pmb.unismu.ac.id", category: "PMB", icon: "⭐", description: "Portal resmi Penerimaan Mahasiswa Baru UNISMU", sortOrder: 1, clickCount: 512 },
    { title: "PT Telkom Indonesia", url: "https://www.telkom.co.id", category: "Mitra", icon: "🤝", description: "Mitra strategis untuk program magang dan rekrutmen", sortOrder: 1 },
    { title: "Dicoding Indonesia",  url: "https://www.dicoding.com", category: "Mitra", icon: "💻", description: "Platform belajar coding dan sertifikasi teknologi", sortOrder: 2 },
  ];

  for (const l of linksData) {
    await prisma.externalLink.create({ data: l });
  }
  console.log("   ✅  10 hyperlink eksternal dibuat");

  // ── 7. SETTINGS ────────────────────────────────────────────────────────────
  console.log("⚙️   Membuat pengaturan sistem...");

  const settingsData = [
    // General
    { key: "site_name",     value: "FTIK UNISMU",    group: "general", label: "Nama Website", type: "text" },
    { key: "site_tagline",  value: "Quality is Our Tradition", group: "general", label: "Tagline", type: "text" },
    { key: "site_email",    value: "ftik@unismu.ac.id", group: "general", label: "Email Kontak", type: "email" },
    { key: "site_phone",    value: "(0264) 123-4567", group: "general", label: "Nomor Telepon", type: "text" },
    { key: "site_address",  value: "Jl. Raya Cikalong No. 50, Purwakarta, Jawa Barat 41162", group: "general", label: "Alamat", type: "textarea" },
    { key: "site_footer",   value: "© 2025 FTIK UNISMU – Fakultas Teknik dan Ilmu Komputer. Seluruh hak dilindungi.", group: "general", label: "Teks Footer", type: "text" },
    { key: "default_lang",  value: "id", group: "general", label: "Bahasa Default", type: "select" },
    // Social
    { key: "social_instagram", value: "https://instagram.com/ftik_unismu", group: "social", label: "Instagram", type: "url" },
    { key: "social_facebook",  value: "https://facebook.com/ftik.unismu", group: "social", label: "Facebook", type: "url" },
    { key: "social_youtube",   value: "https://youtube.com/@ftik_unismu", group: "social", label: "YouTube", type: "url" },
    { key: "social_whatsapp",  value: "6282119999999", group: "social", label: "WhatsApp", type: "text" },
    // SEO
    { key: "meta_title",       value: "FTIK UNISMU – Fakultas Teknik dan Ilmu Komputer Universitas Islam Dr Khez Muttaqien", group: "seo", label: "Meta Title", type: "text" },
    { key: "meta_description", value: "Fakultas Teknik dan Ilmu Komputer Universitas Islam Dr Khez Muttaqien – Unggul, Islami, Berdaya Saing Global. Program studi Teknik Mesin, Teknik Elektro, dan Sistem Informasi.", group: "seo", label: "Meta Description", type: "textarea" },
    { key: "meta_keywords",    value: "FTIK, UNISMU, Teknik Mesin, Teknik Elektro, Sistem Informasi, Purwakarta", group: "seo", label: "Keywords", type: "text" },
    // Appearance
    { key: "primary_color",  value: "#2563eb", group: "appearance", label: "Warna Utama", type: "color" },
    { key: "accent_color",   value: "#f59e0b", group: "appearance", label: "Warna Aksen", type: "color" },
    { key: "navy_color",     value: "#08112a", group: "appearance", label: "Warna Navy", type: "color" },
    // Dean
    { key: "dean_name",  value: "Prof. Dr. H. Muhamad Abdurahman, M.Pd.", group: "profile", label: "Nama Dekan", type: "text" },
    { key: "dean_title", value: "Dekan FTIK UNISMU", group: "profile", label: "Jabatan Dekan", type: "text" },
    { key: "dean_photo", value: "", group: "profile", label: "Foto Dekan (URL)", type: "image" },
    { key: "dean_foreword_id", value: "Assalamu'alaikum Warahmatullahi Wabarakatuh. Puji dan syukur kami panjatkan ke hadirat Allah SWT atas limpahan rahmat dan hidayah-Nya sehingga Fakultas Teknik dan Ilmu Komputer (FTIK) Universitas Islam Dr. Khez Muttaqien terus berkembang menjadi institusi pendidikan tinggi teknik yang unggul dan terpercaya.", group: "profile", label: "Kata Pengantar Dekan (ID)", type: "textarea" },
    { key: "dean_foreword_en", value: "Assalamu'alaikum Warahmatullahi Wabarakatuh. We thank Allah SWT for His grace and guidance as the Faculty of Engineering and Computer Science continues to grow into a distinguished and trusted institution of higher technical education.", group: "profile", label: "Kata Pengantar Dekan (EN)", type: "textarea" },
  ];

  for (const s of settingsData) {
    await prisma.setting.upsert({ where: { key: s.key }, update: {}, create: s });
  }
  console.log("   ✅  20 pengaturan sistem dibuat");

  // ── 8. GALLERY ─────────────────────────────────────────────────────────────
  console.log("🖼️   Membuat data galeri...");

  const galleryData = [
    { title: "Gedung FTIK UNISMU", imageUrl: "https://picsum.photos/seed/ftik1/800/600", category: "Kampus", sortOrder: 1 },
    { title: "Laboratorium Komputer", imageUrl: "https://picsum.photos/seed/ftik2/800/600", category: "Fasilitas", sortOrder: 2 },
    { title: "Laboratorium Mesin", imageUrl: "https://picsum.photos/seed/ftik3/800/600", category: "Fasilitas", sortOrder: 3 },
    { title: "Wisuda 2024", imageUrl: "https://picsum.photos/seed/ftik4/800/600", category: "Kegiatan", sortOrder: 4 },
    { title: "Seminar Nasional AI", imageUrl: "https://picsum.photos/seed/ftik5/800/600", category: "Kegiatan", sortOrder: 5 },
    { title: "Ruang Kelas Modern", imageUrl: "https://picsum.photos/seed/ftik6/800/600", category: "Fasilitas", sortOrder: 6 },
  ];

  for (const g of galleryData) {
    await prisma.gallery.create({ data: g });
  }
  console.log("   ✅  6 item galeri dibuat");

  // ── 9. ACTIVITY LOG ────────────────────────────────────────────────────────
  await prisma.activityLog.createMany({
    data: [
      { userId: superadmin.id, action: "SEED", entity: "system", description: "Database berhasil di-seed dengan data awal", ipAddress: "127.0.0.1" },
      { userId: admin.id,      action: "LOGIN",  entity: "users",  entityId: admin.id,      description: "Admin pertama kali login",      ipAddress: "127.0.0.1" },
      { userId: editor.id,     action: "CREATE", entity: "news",   description: "Editor membuat berita pertama",   ipAddress: "127.0.0.1" },
    ],
  });

  // ── SUMMARY ────────────────────────────────────────────────────────────────
  console.log(`
╔══════════════════════════════════════════════════╗
║         🌱  DATABASE SEEDING SELESAI!            ║
╠══════════════════════════════════════════════════╣
║                                                  ║
║  ✅  Users          : 3 (superadmin/admin/editor) ║
║  ✅  Program Studi  : 3                           ║
║  ✅  Menus          : 16 (7 parent + 9 sub)       ║
║  ✅  Berita         : 5 (4 publish + 1 draft)     ║
║  ✅  Pengumuman     : 5                           ║
║  ✅  Hyperlink      : 10                          ║
║  ✅  Pengaturan     : 20                          ║
║  ✅  Galeri         : 6                           ║
║                                                  ║
║  🔑  Login Credentials:                          ║
║     superadmin / SuperAdmin@2025                 ║
║     admin      / Admin@FTIK2025                  ║
║     editor     / Editor@FTIK2025                 ║
║                                                  ║
╚══════════════════════════════════════════════════╝
  `);
}

main()
  .catch((e) => { console.error("❌  Seed gagal:", e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
