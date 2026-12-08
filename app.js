const STORAGE_KEY = "civ6-leader-tier-v1";
const TIER_IDS = ["hang", "top", "elite", "npc", "done"];

const chart = document.getElementById("chart");
const pool = document.getElementById("pool");
const hint = document.getElementById("hint");
const statusEl = document.getElementById("status");
const search = document.getElementById("search");
const loading = document.getElementById("loading");
const noMatch = document.getElementById("no-match");
const resetBtn = document.getElementById("reset");
const exportBtn = document.getElementById("export");

let selectedId = null;
let suppressClick = false;

function zoneList(id) {
  return document.querySelector(`.drop[data-zone="${id}"]`);
}

function cardElement(id) {
  return document.querySelector(`.card[data-id="${id}"]`);
}

function readSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return data && typeof data.placement === "object" && data.placement ? data.placement : {};
  } catch {
    return {};
  }
}

function persist() {
  const placement = {};
  for (const id of TIER_IDS) {
    placement[id] = [...zoneList(id).querySelectorAll(".card")].map((card) => card.dataset.id);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ placement }));
}

function sortPool() {
  const cards = [...pool.querySelectorAll(".card")];
  cards.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name, "zh-CN"));
  for (const card of cards) pool.appendChild(card);
}

function updateCounts() {
  for (const id of TIER_IDS) {
    const count = zoneList(id).querySelectorAll(".card").length;
    document.querySelector(`[data-count="${id}"]`).textContent = String(count);
  }
  document.getElementById("pool-count").textContent = String(pool.querySelectorAll(".card").length);
}

function paintSelection() {
  document.body.classList.toggle("has-selection", Boolean(selectedId));
  for (const card of document.querySelectorAll(".card")) {
    card.classList.toggle("selected", card.dataset.id === selectedId);
  }
  if (!selectedId) {
    hint.textContent = "拖拽卡片调整层级。触屏可先点选领袖，再点目标分层；点「领袖池」可放回。";
    return;
  }
  const card = cardElement(selectedId);
  const name = card ? card.dataset.name : "";
  hint.textContent = `已选中「${name}」。点一个分层放入，或再点一次取消。`;
}

function clearSelection() {
  selectedId = null;
  paintSelection();
}

function moveCard(id, dest) {
  const card = cardElement(id);
  if (!card) return;
  if (dest === "pool") {
    pool.appendChild(card);
    sortPool();
  } else {
    const list = zoneList(dest);
    if (!list || card.parentElement === list) {
      clearSelection();
      return;
    }
    list.appendChild(card);
  }
  clearSelection();
  persist();
  updateCounts();
  applyFilter();
}

function cardMatches(card, query) {
  if (!query) return true;
  const hay = `${card.dataset.name} ${card.dataset.civ} ${card.dataset.en}`.toLowerCase();
  return hay.includes(query.toLowerCase());
}

function applyFilter() {
  const query = search.value.trim();
  let shown = 0;
  for (const card of pool.querySelectorAll(".card")) {
    const match = cardMatches(card, query);
    card.classList.toggle("is-hidden", !match);
    if (match) shown += 1;
  }
  const placed = query
    ? [...document.querySelectorAll(".drop .card")].filter((card) => cardMatches(card, query))
    : [];
  if (!query || shown > 0) {
    noMatch.hidden = true;
    return;
  }
  noMatch.hidden = false;
  noMatch.textContent = placed.length
    ? `「${placed.map((card) => card.dataset.name).join("、")}」已经在分层里`
    : "没有找到这位领袖";
}

function createCard(leader) {
  const card = document.createElement("div");
  card.className = "card";
  card.dataset.id = leader.id;
  card.dataset.name = leader.name;
  card.dataset.civ = leader.civ;
  card.dataset.en = leader.en || "";
  card.title = `${leader.name} · ${leader.civ}`;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `${leader.name}，${leader.civ}`);

  const img = document.createElement("img");
  img.className = "avatar";
  img.src = leader.avatar;
  img.alt = "";
  img.width = 256;
  img.height = 256;
  img.draggable = false;

  const name = document.createElement("span");
  name.className = "name";
  name.textContent = leader.name;

  const civ = document.createElement("span");
  civ.className = "civ";
  civ.textContent = leader.civ;

  card.append(img, name, civ);
  return card;
}

function render(list) {
  pool.replaceChildren();
  for (const leader of list) pool.appendChild(createCard(leader));
  sortPool();

  const saved = readSaved();
  const used = new Set();
  for (const tierId of TIER_IDS) {
    const ids = Array.isArray(saved[tierId]) ? saved[tierId] : [];
    const listEl = zoneList(tierId);
    for (const id of ids) {
      if (used.has(id)) continue;
      const card = cardElement(id);
      if (!card) continue;
      listEl.appendChild(card);
      used.add(id);
    }
  }
  updateCounts();
}

function sortableOptions() {
  return {
    group: "civ6",
    animation: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 160,
    draggable: ".card",
    ghostClass: "card-ghost",
    chosenClass: "card-chosen",
    dragClass: "card-drag",
    forceFallback: true,
    fallbackOnBody: true,
    fallbackClass: "card-fallback",
    fallbackTolerance: 5,
    delay: 180,
    delayOnTouchOnly: true,
    touchStartThreshold: 8,
    emptyInsertThreshold: 28,
    scroll: true,
    bubbleScroll: true,
    onStart() {
      clearSelection();
    },
    onEnd(evt) {
      const moved = evt.from !== evt.to || evt.oldIndex !== evt.newIndex;
      if (moved) {
        suppressClick = true;
        window.setTimeout(() => {
          suppressClick = false;
        }, 0);
      }
      if (evt.to && evt.to.dataset.zone === "pool") sortPool();
      persist();
      updateCounts();
      applyFilter();
    },
  };
}

function initSortable() {
  for (const id of TIER_IDS) new Sortable(zoneList(id), sortableOptions());
  new Sortable(pool, sortableOptions());
}

function setStatus(message) {
  statusEl.textContent = message;
  if (!message) return;
  window.setTimeout(() => {
    if (statusEl.textContent === message) statusEl.textContent = "";
  }, 2600);
}

async function exportImage() {
  exportBtn.disabled = true;
  exportBtn.textContent = "导出中…";
  statusEl.textContent = "";
  const clone = chart.cloneNode(true);
  clone.classList.add("export-root");
  clone.querySelectorAll(".no-export").forEach((node) => node.remove());
  clone.querySelectorAll(".card").forEach((card) => card.classList.remove("selected"));
  const note = document.createElement("p");
  note.className = "export-note";
  note.textContent = "文明VI领袖分层";
  clone.appendChild(note);

  const holder = document.createElement("div");
  holder.className = "export-holder";
  holder.appendChild(clone);
  document.body.appendChild(holder);
  try {
    const url = await htmlToImage.toPng(clone, {
      pixelRatio: 2,
      backgroundColor: "#f3efe8",
      skipFonts: true,
      cacheBust: true,
    });
    const link = document.createElement("a");
    link.href = url;
    link.download = "文明VI领袖分层.png";
    link.click();
    setStatus("图片已开始下载。");
  } catch (error) {
    console.error(error);
    setStatus("导出失败，请换个浏览器再试。");
  } finally {
    holder.remove();
    exportBtn.disabled = false;
    exportBtn.textContent = "导出图片";
  }
}

function resetAll() {
  if (!confirm("确定清空全部分层，并把领袖放回领袖池？")) return;
  localStorage.removeItem(STORAGE_KEY);
  for (const card of [...document.querySelectorAll(".card")]) pool.appendChild(card);
  sortPool();
  clearSelection();
  search.value = "";
  applyFilter();
  updateCounts();
  setStatus("已重置。");
}

document.addEventListener("click", (event) => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  const card = event.target.closest(".card");
  if (card) {
    event.stopPropagation();
    selectedId = selectedId === card.dataset.id ? null : card.dataset.id;
    paintSelection();
    return;
  }
  const zone = event.target.closest("[data-zone]");
  if (zone && selectedId) {
    moveCard(selectedId, zone.dataset.zone);
    return;
  }
  if (selectedId && !event.target.closest("button, input, a")) clearSelection();
});

resetBtn.addEventListener("click", resetAll);
exportBtn.addEventListener("click", exportImage);
search.addEventListener("input", applyFilter);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") clearSelection();
});

async function main() {
  try {
    const response = await fetch("data/leaders.json");
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    const list = Array.isArray(data.leaders) ? data.leaders : [];
    render(list);
    initSortable();
    loading.remove();
    paintSelection();
  } catch (error) {
    console.error(error);
    loading.textContent = "领袖数据加载失败。";
  }
}

main();
