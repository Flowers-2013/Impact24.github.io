function qp(name) {
  const url = new URL(location.href);
  return url.searchParams.get(name);
}

function normalize(s) {
  return String(s || "").toLowerCase().trim();
}

function excerptFromArticle(a) {
  const first = (a.content && a.content[0]) ? a.content[0] : "";
  return first.length > 140 ? first.slice(0, 140) + "…" : first;
}

function badgeClass(cat) {
  const c = normalize(cat);
  if (["politica", "cultura", "recenzii"].includes(c)) return "badge--purple";
  if (["educatie", "magazin"].includes(c)) return "badge--yellow";
  return "badge--blue";
}

function categoryLabel(cat) {
  const map = {
    educatie: "Educație",
    politica: "Politică",
    bac: "Bac",
    cultura: "Cultură",
    economie: "Economie",
    recenzii: "Recenzii",
    magazin: "Magazin"
  };
  return map[normalize(cat)] || "Rubrică";
}

function renderItem(a) {
  const cat = a.category || "";
  const label = a.categoryLabel || categoryLabel(cat);
  const cls = badgeClass(cat);

  return `
  <article class="feed-item">
    <a href="article.html?id=${encodeURIComponent(a.id)}">
      <img src="${a.image || "assets/images/hero.jpg"}" alt="">
    </a>
    <div class="feed-body">
      <div class="feed-top">
        <span class="badge ${cls}">${label}</span>
        <span class="meta">${a.date || ""}</span>
      </div>
      <a class="feed-title" href="article.html?id=${encodeURIComponent(a.id)}">${a.title}</a>
      <p class="feed-text">${excerptFromArticle(a)}</p>
    </div>
  </article>`;
}

async function main() {
  const cat = qp("cat");         // ex: politica
  const q = qp("q");             // ex: "inflatie"
  const titleEl = document.getElementById("pageTitle");
  const subEl = document.getElementById("pageSub");
  const countEl = document.getElementById("resultCount");
  const feed = document.getElementById("feed");
  const empty = document.getElementById("empty");

  const res = await fetch("data/articles.json", { cache: "no-store" });
  const all = await res.json();

  let filtered = all.slice();

  // Filtrare categorie
  if (cat) {
    filtered = filtered.filter(a => normalize(a.category) === normalize(cat));
    if (titleEl) titleEl.textContent = categoryLabel(cat);
    if (subEl) subEl.textContent = `Rubrică: ${categoryLabel(cat)} • Impact 24`;
  } else if (q) {
    if (titleEl) titleEl.textContent = "Căutare";
    if (subEl) subEl.textContent = `Rezultate pentru: „${q}”`;
  } else {
    if (titleEl) titleEl.textContent = "Rubrici";
    if (subEl) subEl.textContent = "Alege o rubrică din meniu sau caută un subiect.";
  }

  // Căutare text (în titlu + conținut)
  if (q) {
    const needle = normalize(q);
    filtered = filtered.filter(a => {
      const inTitle = normalize(a.title).includes(needle);
      const inContent = normalize((a.content || []).join(" ")).includes(needle);
      return inTitle || inContent;
    });
  }

  // Sortare: dacă ai date reale în format consistent, putem sortare smart.
  // Deocamdată păstrăm ordinea din JSON.

  if (countEl) countEl.textContent = `${filtered.length} rezultate`;

  if (!filtered.length) {
    if (empty) empty.hidden = false;
    if (feed) feed.innerHTML = "";
    return;
  }

  if (empty) empty.hidden = true;
  if (feed) feed.innerHTML = filtered.map(renderItem).join("");
}

main().catch(console.error);