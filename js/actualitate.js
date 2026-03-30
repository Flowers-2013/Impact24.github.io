function normalize(s){ return String(s||"").toLowerCase().trim(); }

function excerpt(a){
  const t = (a.content && a.content[0]) ? a.content[0] : "";
  return t.length > 140 ? t.slice(0, 140) + "…" : t;
}

function badgeClass(cat){
  const c = normalize(cat);
  if (["politica","cultura","recenzii"].includes(c)) return "badge--purple";
  if (["educatie","magazin"].includes(c)) return "badge--yellow";
  return "badge--blue";
}

function categoryLabel(cat){
  const map = { educatie:"Educație", politica:"Politică", bac:"Bac", cultura:"Cultură", economie:"Economie", recenzii:"Recenzii", magazin:"Magazin" };
  return map[normalize(cat)] || "Știri";
}

function renderItem(a){
  const label = a.categoryLabel || categoryLabel(a.category);
  return `
  <article class="feed-item">
    <a href="article.html?id=${encodeURIComponent(a.id)}">
      <img src="${a.image || "assets/images/hero.jpg"}" alt="">
    </a>
    <div class="feed-body">
      <div class="feed-top">
        <span class="badge ${badgeClass(a.category)}">${label}</span>
        <span class="meta">${a.date || ""}</span>
      </div>
      <a class="feed-title" href="article.html?id=${encodeURIComponent(a.id)}">${a.title}</a>
      <p class="feed-text">${excerpt(a)}</p>
    </div>
  </article>`;
}

async function main(){
  const feed = document.getElementById("feed");
  const res = await fetch("data/articles.json", { cache: "no-store" });
  const all = await res.json();

  // simplu: le afișăm în ordinea din JSON (tu pui cele noi sus)
  if (feed) feed.innerHTML = all.map(renderItem).join("");
}

main().catch(console.error);