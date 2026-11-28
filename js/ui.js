// ===== Lapisan tampilan: membuat HTML dari data =====
const $ = (id) => document.getElementById(id);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");
const pad = (n) => "#" + String(n).padStart(4, "0");

const TYPE_COLORS = {
  normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C", grass: "#7AC74C", ice: "#96D9D6",
  fighting: "#C22E28", poison: "#A33EA1", ground: "#E2BF65", flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A",
  rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC", dark: "#705746", steel: "#B7B7CE", fairy: "#D685AD",
};
const TYPE_ID = { normal: "Normal", fire: "Api", water: "Air", electric: "Listrik", grass: "Rumput", ice: "Es", fighting: "Bela diri", poison: "Racun", ground: "Tanah", flying: "Terbang", psychic: "Psikis", bug: "Serangga", rock: "Batu", ghost: "Hantu", dragon: "Naga", dark: "Gelap", steel: "Baja", fairy: "Peri" };
const STAT_LABEL = { hp: "HP", attack: "Serangan", defense: "Pertahanan", "special-attack": "Serangan Khusus", "special-defense": "Pertahanan Khusus", speed: "Kecepatan" };

const art = (p) => p.sprites.other["official-artwork"].front_default || p.sprites.front_default;
const typeColor = (p) => TYPE_COLORS[p.types[0].type.name];
const badge = (t) => `<span class="text-xs font-bold text-white rounded-full px-3 py-1" style="background:${TYPE_COLORS[t]}">${TYPE_ID[t] || cap(t)}</span>`;

const UI = {
  skeleton(n = 8) {
    $("state").classList.add("hidden");
    $("grid").innerHTML = Array.from({ length: n }, () => `<div class="skeleton rounded-3xl aspect-[4/5]"></div>`).join("");
  },
  card(p) {
    const c = typeColor(p);
    return `
      <button data-name="${p.name}" class="poke-card open text-left rounded-3xl p-4 pb-5 relative overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
        style="background:linear-gradient(160deg, ${c}33, ${c}0d 70%), #fff">
        <span class="text-xs font-bold" style="color:${c}">${pad(p.id)}</span>
        <img src="${art(p)}" alt="${esc(cap(p.name))}" loading="lazy" class="w-full aspect-square object-contain my-1" />
        <h3 class="font-display font-extrabold text-lg leading-tight">${esc(cap(p.name))}</h3>
        <div class="mt-2 flex flex-wrap gap-1.5">${p.types.map((t) => badge(t.type.name)).join("")}</div>
      </button>`;
  },
  state(title, text, btn) {
    $("grid").innerHTML = "";
    const s = $("state");
    s.classList.remove("hidden");
    s.innerHTML = `<p class="font-display font-extrabold text-2xl">${title}</p><p class="mt-2 text-navy/70">${text}</p>` +
      (btn ? `<button id="retry" class="mt-5 bg-navy text-white px-6 py-2.5 rounded-xl font-medium">${btn}</button>` : "");
  },
  typeChips(types) {
    $("types").innerHTML = ["semua", ...types].map((t) => {
      const label = t === "semua" ? "Semua tipe" : TYPE_ID[t];
      return `<button data-type="${t}" class="chip shrink-0 px-4 py-2 rounded-full bg-white text-sm font-medium shadow-sm hover:shadow transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy">${label}</button>`;
    }).join("");
  },
  markChip(active) {
    document.querySelectorAll(".chip").forEach((b) => {
      const on = b.dataset.type === active;
      const c = TYPE_COLORS[b.dataset.type] || "#13294B";
      b.style.background = on ? c : "#fff";
      b.style.color = on ? "#fff" : "";
      b.setAttribute("aria-pressed", on);
    });
  },
  modal(p, about, fav) {
    const c = typeColor(p);
    const total = p.stats.reduce((a, s) => a + s.base_stat, 0);
    $("modalBody").innerHTML = `
      <div class="relative p-6 pb-0 rounded-t-3xl" style="background:linear-gradient(180deg, ${c}55, #fff)">
        <button id="closeModal" aria-label="Tutup" class="absolute top-4 right-4 w-10 h-10 rounded-full bg-white shadow font-bold">✕</button>
        <p class="font-bold" style="color:${c}">${pad(p.id)}</p>
        <h2 id="mName" class="font-display font-extrabold text-3xl">${esc(cap(p.name))}</h2>
        <div class="mt-2 flex gap-2">${p.types.map((t) => badge(t.type.name)).join("")}</div>
        <img src="${art(p)}" alt="${esc(cap(p.name))}" class="w-56 h-56 object-contain mx-auto -mb-4 relative" style="filter:drop-shadow(0 12px 12px rgba(0,0,0,.25))" />
      </div>
      <div class="p-6 pt-8">
        <p id="about" class="text-navy/80 leading-relaxed">${esc(about) || "Memuat deskripsi…"}</p>
        <div class="mt-5 grid grid-cols-3 gap-3 text-center">
          <div class="bg-dex rounded-2xl py-3"><p class="text-xs text-navy/60">Tinggi</p><p class="font-bold">${p.height / 10} m</p></div>
          <div class="bg-dex rounded-2xl py-3"><p class="text-xs text-navy/60">Berat</p><p class="font-bold">${p.weight / 10} kg</p></div>
          <div class="bg-dex rounded-2xl py-3"><p class="text-xs text-navy/60">Total stat</p><p class="font-bold">${total}</p></div>
        </div>
        <h3 class="font-display font-extrabold text-lg mt-6 mb-3">Statistik dasar</h3>
        <div class="space-y-2.5">
          ${p.stats.map((s) => `
            <div class="flex items-center gap-3 text-sm">
              <span class="w-36 text-navy/70">${STAT_LABEL[s.stat.name] || cap(s.stat.name)}</span>
              <span class="w-8 font-bold text-right">${s.base_stat}</span>
              <div class="flex-1 h-2.5 bg-dex rounded-full overflow-hidden"><div class="stat-fill h-full rounded-full" style="width:0;background:${c}" data-w="${Math.min(100, (s.base_stat / 160) * 100)}%"></div></div>
            </div>`).join("")}
        </div>
        <h3 class="font-display font-extrabold text-lg mt-6 mb-2">Kemampuan</h3>
        <div class="flex flex-wrap gap-2">${p.abilities.map((a) => `<span class="bg-dex rounded-full px-3 py-1 text-sm">${esc(cap(a.ability.name))}${a.is_hidden ? " (tersembunyi)" : ""}</span>`).join("")}</div>
        <button id="favToggle" class="mt-7 w-full py-3.5 rounded-2xl font-bold text-white transition ${fav ? "bg-signal" : "bg-navy"}">${fav ? "♥ Tersimpan di favorit" : "♡ Simpan ke favorit"}</button>
      </div>`;
    requestAnimationFrame(() => document.querySelectorAll(".stat-fill").forEach((el) => (el.style.width = el.dataset.w)));
  },
  toast(msg) {
    const t = $("toast");
    t.textContent = msg; t.style.opacity = 1;
    clearTimeout(UI._t); UI._t = setTimeout(() => (t.style.opacity = 0), 1800);
  },
};
