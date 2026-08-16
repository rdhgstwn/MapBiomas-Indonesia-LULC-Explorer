# 🌏 MapBiomas Indonesia LULC Explorer

Aplikasi Google Earth Engine (GEE) untuk memvisualisasikan dan mengekspor data **Land Use / Land Cover (LULC)** Indonesia dari dataset **MapBiomas Indonesia Collection 4** (2000–2025), lengkap dengan statistik luas area dan grafik otomatis per kelas tutupan lahan.

🔗 **Live App:** *([Mapbiomas Indonesia Lulc Explorer](https://ee-rdhgstwnn18.projects.earthengine.app/view/mapbiomas-indonesia-lulc-explorer))*

---

## 📌 Latar Belakang

MapBiomas Indonesia menyediakan data time-series tutupan lahan tahunan Indonesia sejak tahun 2000, namun mengaksesnya biasanya membutuhkan script GEE tersendiri. Aplikasi ini menyederhanakan proses tersebut menjadi antarmuka klik-dan-lihat: pilih area, pilih tahun, dan data lengkap dengan statistik luas langsung tersaji.

---

## ✨ Fitur Utama

- 🗺️ **AOI Fleksibel:** Dukungan Dual-Source AOI melalui pencarian otomatis batas administrasi global (FAO GAUL 2015 tingkat Negara, Provinsi, hingga Kabupaten/Kota), impor Shapefile langsung dari GEE Asset pribadi, serta fitur digitasi manual (gambar poligon/kotak) interaktif di peta.
- 📅 **Rentang Tahun Lengkap:** data tersedia dari tahun 2000 hingga 2025.
- 🏷️ **13 Kelas Tutupan Lahan:** Hutan Alam, Mangrove, Perkebunan Kayu, Rawa, Pertanian, Sawit, Sawah, Permukiman, Tambang, Tambak, Tubuh Air, dan lainnya — sesuai skema klasifikasi MapBiomas.
- 📊 **Statistik & Grafik Otomatis:** luas area (Ha) per kelas, lengkap dengan bar chart dan pie chart.
- ⬇️ **Ekspor Raster:** ekspor peta LULC ke Google Drive atau GEE Asset, resolusi 30m.
- 🌐 **Bilingual:** antarmuka Bahasa Inggris & Indonesia.

---

## 🛠️ Teknologi

- **Platform:** Google Earth Engine (GEE App / UI API)
- **Bahasa:** JavaScript (Earth Engine API)
- **Sumber Data:** [MapBiomas Indonesia Collection 4](https://plataforma.brasil.mapbiomas.org) — `projects/mapbiomas-public/assets/indonesia/lulc/collection4/mapbiomas_indonesia_collection4_coverage_v2`

---

## 🧭 Cara Penggunaan

1. Gambar AOI menggunakan tool poligon/kotak, muat dari GEE Asset atau pencarian FAO GAUL 2015 tingkat Negara, Provinsi, hingga Kabupaten/Kota.
2. Pilih tahun (2000–2025).
3. Klik **PROSES PETA LULC** — peta tutupan lahan, statistik luas, dan grafik akan otomatis muncul.
4. (Opsional) Atur nama file/folder ekspor, lalu klik **SUBMIT EKSPOR** untuk mengunduh raster ke Drive/Asset.

---

## 📄 Atribusi Data

Data tutupan lahan bersumber dari **MapBiomas Indonesia** — proyek kolaboratif pemantauan tutupan & perubahan lahan berbasis citra satelit multi-tahun.

---

## 👤 Author

**Ridho Gustiawan** — GIS / Remote Sensing Analyst
[GitHub](https://github.com/rdhgstwn) · [LinkedIn](https://www.linkedin.com/in/rdhgstwn)