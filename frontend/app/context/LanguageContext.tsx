"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";

export type Lang = "id" | "en";

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (id: string) => string;
}

const translations: Record<string, Record<Lang, string>> = {
  // Nav
  "nav.home": { id: "Beranda", en: "Home" },
  "nav.profile": { id: "Profil", en: "Profile" },
  "nav.dean_welcome": { id: "Sambutan Dekan", en: "Dean's Welcome" },
  "nav.vision": { id: "Visi & Misi", en: "Vision & Mission" },
  "nav.structure": { id: "Struktur Organisasi", en: "Org. Structure" },
  "nav.lecturers": { id: "Tenaga Pendidik", en: "Lecturers" },
  "nav.prodi": { id: "Program Studi", en: "Study Programs" },
  "nav.academic": { id: "Akademik", en: "Academic" },
  "nav.calendar": { id: "Kalender Akademik", en: "Academic Calendar" },
  "nav.schedule": { id: "Jadwal Kuliah", en: "Class Schedule" },
  "nav.curriculum": { id: "Kurikulum", en: "Curriculum" },
  "nav.scholarship": { id: "Beasiswa", en: "Scholarships" },
  "nav.research": { id: "Penelitian", en: "Research" },
  "nav.journal": { id: "Publikasi Jurnal", en: "Journal Publication" },
  "nav.repo": { id: "Repository", en: "Repository" },
  "nav.community": { id: "Pengabdian Masyarakat", en: "Community Service" },
  "nav.contact": { id: "Kontak", en: "Contact" },
  "nav.pmb": { id: "PMB 2025", en: "Admission 2025" },

  // Topbar
  "top.accreditation": { id: "Akreditasi", en: "Accreditation" },
  "top.lms": { id: "LMS UNISMU", en: "UNISMU LMS" },
  "top.my": { id: "My UNISMU", en: "My UNISMU" },
  "top.siakad": { id: "SIAKAD", en: "Academic System" },
  "top.search": { id: "Cari...", en: "Search..." },

  // Hero
  "hero.badge": { id: "Unggul · Islami · Berdaya Saing Global", en: "Excellence · Islamic · Globally Competitive" },
  "hero.title1": { id: "Fakultas Teknik dan", en: "Faculty of Engineering and" },
  "hero.title2": { id: "Ilmu Komputer", en: "Computer Science" },
  "hero.tagline": { id: "Quality is Our Tradition", en: "Quality is Our Tradition" },
  "hero.desc": {
    id: "FTIK UNISMU berkomitmen melahirkan lulusan berkarakter Islam yang unggul dalam bidang teknologi dan rekayasa, mampu bersaing di era industri 4.0 dengan landasan akhlak mulia dan semangat inovasi.",
    en: "FTIK UNISMU is committed to producing graduates with Islamic character who excel in technology and engineering, capable of competing in the Industry 4.0 era with a strong moral foundation and innovative spirit.",
  },
  "hero.cta_primary": { id: "Daftar Sekarang", en: "Register Now" },
  "hero.cta_secondary": { id: "Video Profil", en: "Profile Video" },
  "hero.stat_prodi": { id: "Program Studi", en: "Study Programs" },
  "hero.stat_dosen": { id: "Dosen Aktif", en: "Active Lecturers" },
  "hero.stat_mhs": { id: "Mahasiswa", en: "Students" },
  "hero.stat_akred": { id: "Akreditasi BAN-PT", en: "BAN-PT Accreditation" },

  // Dean
  "dean.title": { id: "Dekan Fakultas Teknik dan Ilmu Komputer", en: "Dean, Faculty of Engineering & Computer Science" },
  "dean.foreword_label": { id: "Kata Pengantar Dekan", en: "Dean's Foreword" },
  "dean.eyebrow": { id: "Sambutan", en: "Welcome" },
  "dean.full_title": { id: "Kata Pengantar Dekan FTIK", en: "Dean's Foreword" },
  "dean.body1": {
    id: "Assalamu'alaikum Warahmatullahi Wabarakatuh. Selamat datang di Fakultas Teknik dan Ilmu Komputer (FTIK) Universitas Islam Dr. Khez Muttaqien (UNISMU). Atas nama seluruh civitas akademika, saya menyambut dengan penuh kebanggaan dan kegembiraan kehadiran Anda di laman resmi kami.",
    en: "Assalamu'alaikum Warahmatullahi Wabarakatuh. Welcome to the Faculty of Engineering and Computer Science (FTIK) at the Islamic University of Dr. Khez Muttaqien (UNISMU). On behalf of the entire academic community, I warmly welcome your presence on our official page.",
  },
  "dean.body2": {
    id: "FTIK UNISMU hadir untuk mencetak generasi unggul yang menguasai teknologi, berakhlak mulia, dan siap berkontribusi nyata bagi bangsa dan agama. Dekan, Ketua Program Studi, seluruh dosen dan tenaga kependidikan berkomitmen tinggi memberikan pelayanan terbaik melalui sistem pendidikan yang kondusif dan berkelanjutan.",
    en: "FTIK UNISMU is here to forge a generation that masters technology, upholds noble character, and is ready to make a real contribution to the nation and religion. The Dean, Heads of Study Programs, lecturers, and education staff are highly committed to providing the best service through a conducive and sustainable educational system.",
  },
  "dean.body3": {
    id: "Kami mengajak seluruh pihak untuk bersama-sama meningkatkan kualitas pendidikan di FTIK UNISMU agar dapat berkiprah lebih banyak dalam memenuhi kebutuhan SDM teknologi di Indonesia. Semoga Allah SWT senantiasa meridhoi setiap langkah kita. Wassalamu'alaikum Warahmatullahi Wabarakatuh.",
    en: "We invite all stakeholders to jointly improve the quality of education at FTIK UNISMU, so it can play a greater role in meeting the technology human resources needs in Indonesia. May Allah SWT bless every step we take. Wassalamu'alaikum Warahmatullahi Wabarakatuh.",
  },
  "dean.name": { id: "Prof. Dr. H. Ahmad Fauzi, M.T.", en: "Prof. Dr. H. Ahmad Fauzi, M.T." },

  // News
  "news.eyebrow": { id: "Informasi Terkini", en: "Latest Updates" },
  "news.title": { id: "Berita Terbaru", en: "Latest News" },
  "news.sub": { id: "Jangan lewatkan yang terbaru dari kami.", en: "Don't miss the latest from us." },
  "news.more": { id: "Lebih Banyak", en: "See More" },
  "news.featured": { id: "Unggulan", en: "Featured" },
  "news.read": { id: "Baca Selengkapnya", en: "Read More" },
  "news.by": { id: "Admin FTIK", en: "FTIK Admin" },

  // Announcement
  "ann.eyebrow": { id: "Penting", en: "Important" },
  "ann.title": { id: "Pengumuman", en: "Announcements" },
  "ann.sub": { id: "Ada pengumuman baru, yuk disimak!", en: "New announcements, check them out!" },
  "ann.more": { id: "Lebih Banyak", en: "See More" },

  // Prodi
  "prodi.eyebrow": { id: "Akademik", en: "Academic" },
  "prodi.title": { id: "Program Studi", en: "Study Programs" },
  "prodi.sub": { id: "Pilih jalur karier impianmu bersama program studi terbaik FTIK UNISMU.", en: "Choose your dream career path with the best study programs at FTIK UNISMU." },
  "prodi.mesin": { id: "Teknik Mesin", en: "Mechanical Engineering" },
  "prodi.elektro": { id: "Teknik Elektro", en: "Electrical Engineering" },
  "prodi.si": { id: "Sistem Informasi", en: "Information Systems" },
  "prodi.s1": { id: "S1 · Sarjana", en: "S1 · Bachelor" },
  "prodi.detail": { id: "Lihat Detail", en: "View Details" },

  // Gallery
  "gallery.eyebrow": { id: "Momen", en: "Moments" },
  "gallery.title": { id: "Galeri Kami", en: "Our Gallery" },
  "gallery.sub": { id: "Kumpulan momen kegiatan dan prestasi", en: "Collection of activity and achievement moments" },

  // Partners
  "partner.eyebrow": { id: "Kerjasama", en: "Collaboration" },
  "partner.title": { id: "Partnership", en: "Partnership" },
  "partner.sub": { id: "Perluas relasi untuk membuka peluang ke depannya", en: "Expand your network to open future opportunities" },

  // Testimonial
  "test.eyebrow": { id: "Alumni", en: "Alumni" },
  "test.title": { id: "Cerita Sukses Alumni", en: "Alumni Success Stories" },
  "test.sub": { id: "Mereka sudah merasakan serunya belajar di kampus", en: "They have experienced the excitement of learning on campus" },

  // CTA
  "cta.eyebrow": { id: "Bergabung Bersama Kami", en: "Join Us" },
  "cta.title1": { id: "Kuliah di Kampus Islami", en: "Study at an Islamic Campus" },
  "cta.title2": { id: "Berkualitas Tinggi!", en: "of High Quality!" },
  "cta.sub": { id: "Wujudkan impian karier teknologimu bersama FTIK UNISMU. Dapatkan pendidikan berkualitas dengan nilai-nilai Islam yang kuat, fasilitas modern, dan jaringan alumni yang luas.", en: "Realize your technology career dream with FTIK UNISMU. Get quality education with strong Islamic values, modern facilities, and a wide alumni network." },
  "cta.primary": { id: "Daftar PMB 2025", en: "Register Admission 2025" },
  "cta.secondary": { id: "Hubungi Kami", en: "Contact Us" },

  // Footer
  "footer.desc": { id: "Fakultas Teknik dan Ilmu Komputer UNISMU berkomitmen menghasilkan lulusan unggul, berakhlak, dan siap bersaing di era digital global.", en: "FTIK UNISMU is committed to producing excellent, ethical graduates ready to compete in the global digital era." },
  "footer.address": { id: "Jl. Raya Cikalong No. 50, Purwakarta, Jawa Barat 41162", en: "Jl. Raya Cikalong No. 50, Purwakarta, West Java 41162" },
  "footer.apps": { id: "UNISMU Apps", en: "UNISMU Apps" },
  "footer.journal": { id: "Jurnal & Riset", en: "Journal & Research" },
  "footer.community": { id: "Komunitas", en: "Community" },
  "footer.copyright": { id: "Seluruh hak dilindungi.", en: "All rights reserved." },
  "footer.privacy": { id: "Kebijakan Privasi", en: "Privacy Policy" },
  "footer.terms": { id: "Syarat & Ketentuan", en: "Terms & Conditions" },
  "footer.sitemap": { id: "Sitemap", en: "Sitemap" },
};

const LangContext = createContext<LangCtx>({
  lang: "id",
  setLang: () => {},
  t: (id) => id,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("id");
  const t = (id: string) => translations[id]?.[lang] ?? id;
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
