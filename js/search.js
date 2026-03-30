let __articlesCache = null;

function normalize(s) {
  return String(s || "").toLowerCase().trim();
}

async function getArticles() {
  if (__articlesCache) return __articlesCache;
  const res = await fetch("data/articles.json", { cache: "no-store" });
  __articlesCache = await res.json();
  return __articlesCache;
}

function buildSuggestItem(a, query) {
  // item click: trimite direct către articol
  const btn = document.createElement("button");
  btn.type = "button";
  btn.innerHTML = `<strong>${a.title}</strong><div class="meta">${a.categoryLabel || a.category || ""} • ${a.date || ""}</div>`;
  btn.addEventListener("click", () => {
    window.location.href = `article.html?id=${encodeURIComponent(a.id)}`;
  });
  return btn;
}

async function initSearchSuggest() {
  const input = document.getElementById("searchInput") || document.querySelector(".search__input");
  const box = document.getElementById("searchSuggest");
  if (!input || !box) return;

  const articles = await getArticles();

  function hide() {
    box.hidden = true;
    box.innerHTML = "";
  }

  function show(items) {
    box.hidden = false;
    box.innerHTML = "";
    items.forEach(el => box.appendChild(el));
  }

  input.addEventListener("input", () => {
    const q = normalize(input.value);
    if (q.length < 2) { hide(); return; }

    const matches = articles
      .filter(a => normalize(a.title).includes(q))
      .slice(0, 6);

    if (!matches.length) { hide(); return; }
    show(matches.map(a => buildSuggestItem(a, q)));
  });

  input.addEventListener("blur", () => {
    // delay ca să apuce click pe sugestie
    setTimeout(() => hide(), 140);
  });

  input.addEventListener("focus", () => {
    const q = normalize(input.value);
    if (q.length < 2) return;
    // retrigger
    input.dispatchEvent(new Event("input"));
  });
}

initSearchSuggest().catch(console.error);