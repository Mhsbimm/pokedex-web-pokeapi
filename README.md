# Pokédex Lab – Tugas 8

Website Pokédex interaktif yang mengambil data dari [PokéAPI](https://pokeapi.co) menggunakan **HTML**, **TailwindCSS**, dan **JavaScript** (fetch API).

## Fitur
- Daftar Pokémon dari API dengan tombol "Muat lebih banyak"
- Pencarian berdasarkan nama atau nomor
- Filter berdasarkan tipe dan generasi
- Detail Pokémon: gambar, deskripsi, tinggi, berat, statistik, kemampuan
- Favorit tersimpan di localStorage
- Loading skeleton, pesan error, dan tampilan responsif

## Struktur folder
```
pokedex-lab/
├── index.html
├── css/style.css
├── js/
│   ├── api.js    # pemanggilan API
│   ├── ui.js     # pembuat tampilan
│   └── main.js   # logika & event
└── assets/favicon.svg
```

## Menjalankan
Buka `index.html` di browser (perlu internet untuk Tailwind CDN dan API).
