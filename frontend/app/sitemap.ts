import { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://ftik.unismu.ac.id";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: new Date(), changeFrequency: "daily",   priority: 1 },
    { url: `${BASE}/berita`,       lastModified: new Date(), changeFrequency: "daily",   priority: 0.9 },
    { url: `${BASE}/pengumuman`,   lastModified: new Date(), changeFrequency: "daily",   priority: 0.8 },
    { url: `${BASE}/galeri`,       lastModified: new Date(), changeFrequency: "weekly",  priority: 0.7 },
    { url: `${BASE}/kontak`,       lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/profil/visi-misi`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/profil/struktur`,  lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/profil/dosen`,     lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/prodi/teknik-mesin`,     lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/prodi/teknik-elektro`,   lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/prodi/sistem-informasi`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
  ];

  // Dynamic news pages
  try {
    const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const res = await fetch(`${API}/news?status=PUBLISH&limit=100`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      const newsPages: MetadataRoute.Sitemap = (data.data?.items ?? []).map((n: { slug: string; updatedAt: string }) => ({
        url: `${BASE}/berita/${n.slug}`,
        lastModified: new Date(n.updatedAt),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));
      return [...staticPages, ...newsPages];
    }
  } catch {/* fallback to static */}

  return staticPages;
}
