// ===== Logika utama: state, event, dan alur data =====
const PAGE = 24;
const TYPES = Object.keys(TYPE_COLORS);

const state = { all: [], filtered: [], shown: 0, type: "semua", favs: [], onlyFavs: false, current: null, about: "" };
try { state.favs = JSON.parse(localStorage.getItem("pokeFavs") || "[]"); } catch { state.favs = []; }
const saveFavs = () => { try { localStorage.setItem("pokeFavs", JSON.stringify(state.favs)); } catch {} $("favCount").textContent = state.favs.length; };

async function applyFilters() {
  const q = $("q").value.trim().toLowerCase();
  const [from, to] = $("gen").value.split("-").map(Number);
  UI.skeleton();
  try {
    let list = state.all.filter((p) => p.id > from && p.id <= to);
    if (q) list = list.filter((p) => p.name.includes(q) || String(p.id) === q);
    if (state.onlyFavs) list = list.filter((p) => state.favs.includes(p.id));
    if (state.type !== "semua") {
      const ids = await Api.byType(state.type);
      list = list.filter((p) => ids.has(p.id));
    }
    state.filtered = list;
    state.shown = 0;
    $("grid").innerHTML = "";
    if (!list.length) {
      $("more").classList.add("hidden");
      $("info").textContent = "0 Pokémon";
      return UI.state("Pokémon tidak ditemukan", state.onlyFavs ? "Belum ada favorit. Buka kartu Pokémon lalu simpan." : "Coba kata kunci, tipe, atau generasi lain.");
    }
    $("state").classList.add("hidden");
    await showMore();
  } catch (e) {
    UI.state("Gagal memuat data", "Periksa koneksi internet kamu, lalu coba lagi.", "Coba lagi");
    $("retry").onclick = init;
  }
}

async function showMore() {
  const btn = $("more");
  btn.disabled = true; btn.textContent = "Memuat…";
  const slice = state.filtered.slice(state.shown, state.shown + PAGE);
  try {
    const details = await Promise.all(slice.map((p) => Api.detail(p.id)));
    $("grid").insertAdjacentHTML("beforeend", details.map(UI.card).join(""));
    state.shown += slice.length;
    $("info").textContent = `Menampilkan ${state.shown} dari ${state.filtered.length} Pokémon`;
    btn.classList.toggle("hidden", state.shown >= state.filtered.length);
  } catch {
    UI.toast("Sebagian data gagal dimuat. Coba lagi.");
  }
  btn.disabled = false; btn.textContent = "Muat lebih banyak";
}

function bindModal() { $("closeModal").onclick = closeModal; $("favToggle").onclick = toggleFav; }

async function openModal(name) {
  $("modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  $("modalBody").innerHTML = `<div class="p-16 text-center text-navy/60">Memuat…</div>`;
  try {
    const p = await Api.detail(name);
    state.current = p;
    state.about = "";
    UI.modal(p, "", state.favs.includes(p.id));
    bindModal();
    $("closeModal").focus();
    Api.about(p.id).then((t) => { state.about = t; const el = $("about"); if (el) el.textContent = t || "Tidak ada deskripsi."; }).catch(() => { const el = $("about"); if (el) el.textContent = "Deskripsi tidak tersedia."; });
  } catch {
    $("modalBody").innerHTML = `<div class="p-12 text-center"><p class="font-display font-extrabold text-2xl">Gagal memuat</p><button id="closeModal" class="mt-4 bg-navy text-white px-6 py-2.5 rounded-xl">Tutup</button></div>`;
    $("closeModal").onclick = closeModal;
  }
}
function closeModal() { $("modal").classList.add("hidden"); document.body.style.overflow = ""; }

function toggleFav() {
  const p = state.current;
  const had = state.favs.includes(p.id);
  state.favs = had ? state.favs.filter((i) => i !== p.id) : [...state.favs, p.id];
  saveFavs();
  UI.toast(had ? `${cap(p.name)} dihapus dari favorit` : `${cap(p.name)} disimpan`);
  UI.modal(p, state.about, !had);
  bindModal();
  if (state.onlyFavs) applyFilters();
}

function setFavMode(on) {
  state.onlyFavs = on;
  $("favBtn").classList.toggle("ring-2", on);
  $("favBtn").classList.toggle("ring-white", on);
  applyFilters();
}

async function init() {
  saveFavs();
  UI.typeChips(TYPES); UI.markChip("semua");
  UI.skeleton();
  try { state.all = await Api.all(); } catch { UI.state("Gagal memuat data", "Periksa koneksi internet kamu, lalu coba lagi.", "Coba lagi"); $("retry").onclick = init; return; }
  applyFilters();
}

// ----- event -----
$("searchForm").addEventListener("submit", (e) => { e.preventDefault(); applyFilters(); });
let timer; $("q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(applyFilters, 350); });
$("gen").addEventListener("change", applyFilters);
$("types").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; state.type = b.dataset.type; UI.markChip(state.type); applyFilters(); });
$("grid").addEventListener("click", (e) => { const b = e.target.closest(".open"); if (b) openModal(b.dataset.name); });
$("more").onclick = showMore;
$("favBtn").onclick = () => setFavMode(!state.onlyFavs);
$("backdrop").onclick = closeModal;
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

init();
