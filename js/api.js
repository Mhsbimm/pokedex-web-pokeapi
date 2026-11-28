// ===== Lapisan API: semua pemanggilan fetch ke PokéAPI ada di sini =====
const BASE = "https://pokeapi.co/api/v2";
const cache = new Map();

async function getJSON(url) {
  if (cache.has(url)) return cache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  cache.set(url, data);
  return data;
}

const idFromUrl = (url) => Number(url.split("/").filter(Boolean).pop());

const Api = {
  // daftar ringkas semua Pokémon: [{ id, name }]
  async all() {
    const { results } = await getJSON(`${BASE}/pokemon?limit=1025`);
    return results.map((p) => ({ id: idFromUrl(p.url), name: p.name }));
  },
  // detail satu Pokémon (nama atau id)
  detail: (key) => getJSON(`${BASE}/pokemon/${key}`),
  // kumpulan id Pokémon dengan tipe tertentu
  async byType(type) {
    const { pokemon } = await getJSON(`${BASE}/type/${type}`);
    return new Set(pokemon.map((p) => idFromUrl(p.pokemon.url)));
  },
  // deskripsi (bahasa Inggris) dari species
  async about(id) {
    const s = await getJSON(`${BASE}/pokemon-species/${id}`);
    const f = s.flavor_text_entries.find((e) => e.language.name === "en");
    return f ? f.flavor_text.replace(/[\n\f]/g, " ") : "";
  },
};
