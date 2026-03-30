function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function setImage(id, src, alt) {
  const el = document.getElementById(id);
  if (!el) return;
  el.src = src;
  el.alt = alt || "";
}

function safeBadgeClass(cat) {
  const c = String(cat || "").toLowerCase();
  if (c === "politica" || c === "cultura" || c === "recenzii") return "badge--purple";
  if (c === "educatie" || c === "magazin") return "badge--yellow";
  if (c === "economie" || c === "bac") return "badge--blue";
  return "badge--blue";
}

async function loadArticle() {
  const id = getQueryParam("id");
  const hint = document.getElementById("articleHint");
  if (hint) hint.textContent = id ? `Articol #${id}` : "Lipsește id-ul din link.";

  const root = document.getElementById("articleRoot");
  if (root) root.setAttribute("aria-busy", "true");

  try {
    const res = await fetch("data/articles.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Nu pot încărca articles.json");
    const articles = await res.json();

    const article = articles.find(a => String(a.id) === String(id));
    if (!article) {
      setText("articleTitle", "Articolul nu a fost găsit.");
      setText("articleDate", "");
      setText("articleAuthor", "");
      setText("articleCategory", "Impact 24");
      return;
    }

    // meta
    setText("articleTitle", article.title);
    setText("articleDate", article.date || "");
    setText("articleAuthor", article.author || "Impact24");

    // badge categorie
    const badge = document.getElementById("articleCategory");
    if (badge) {
      badge.textContent = article.categoryLabel || article.category || "Știri";
      badge.classList.remove("badge--purple", "badge--yellow", "badge--blue");
      badge.classList.add(safeBadgeClass(article.category));
    }

    // imagine
    setImage("articleImage", article.image || "assets/images/hero.jpg", article.title);

    // conținut
    const body = document.getElementById("articleBody");
    if (body) {
      body.innerHTML = "";

      (article.content || []).forEach(p => {
        const el = document.createElement("p");
        el.textContent = p;
        body.appendChild(el);
      });

      (article.sections || []).forEach(s => {
        const h = document.createElement("h3");
        h.textContent = s.heading || "";
        body.appendChild(h);

        (s.paragraphs || []).forEach(p => {
          const el = document.createElement("p");
          el.textContent = p;
          body.appendChild(el);
        });
      });
    }

    // video (optional)
    const videoWrap = document.getElementById("articleVideoWrap");
    const video = document.getElementById("articleVideo");
    if (article.videoUrl && String(article.videoUrl).trim().length > 0) {
      if (video) video.src = article.videoUrl;
      if (videoWrap) videoWrap.hidden = false;
    } else {
      if (videoWrap) videoWrap.hidden = true;
    }

    // transmite articleId către modulul de comentarii (Firebase)
    window.__IMPACT24_ARTICLE_ID__ = String(article.id);

  } catch (err) {
    console.error(err);
    setText("articleTitle", "Eroare la încărcarea articolului.");
  } finally {
    if (root) root.setAttribute("aria-busy", "false");
  }
}

loadArticle();