import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

// 1) AICI pui config-ul tău din Firebase Console -> Project settings -> Your apps (Web)
const firebaseConfig = {
  apiKey: "AIzaSyA5tmxHBkDbNJfMDZBKh-jzgTFwdKzC38I",
  authDomain: "impact24-8f73e.firebaseapp.com",
  projectId: "impact24-8f73e",
  storageBucket: "impact24-8f73e.firebasestorage.app",
  messagingSenderId: "1057298984258",
  appId: "1:1057298984258:web:c362fa97bb81ae67802cdb"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// UI elements
const form = document.getElementById("commentForm");
const statusEl = document.getElementById("commentStatus");
const listEl = document.getElementById("commentsList");
const refreshBtn = document.getElementById("refreshComments");

function setStatus(msg, type = "note") {
  if (!statusEl) return;
  statusEl.className = type === "error" ? "error" : type === "success" ? "success" : "note";
  statusEl.textContent = msg;
}

function getArticleId() {
  // setat în page-article.js după încărcarea articolului
  return window.__IMPACT24_ARTICLE_ID__ || new URL(location.href).searchParams.get("id");
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadComments() {
  const articleId = getArticleId();
  if (!articleId) {
    setStatus("Nu pot încărca comentariile: lipsește id-ul articolului.", "error");
    return;
  }

  setStatus("Se încarcă comentariile…");
  if (listEl) listEl.innerHTML = "";

  try {
    const q = query(
  collection(db, "comments"),
  where("articleId", "==", String(articleId)),
  limit(50)
);

    const snap = await getDocs(q);

    if (snap.empty) {
      setStatus("Nu există comentarii încă. Fii primul!", "note");
      return;
    }

    setStatus(`Comentarii: ${snap.size}`, "note");

    snap.forEach(doc => {
      const c = doc.data();

      const name = escapeHtml(c.name || "Anonim");
      const msg = escapeHtml(c.message || "");
      const created = c.createdAt?.toDate ? c.createdAt.toDate() : null;
      const createdTxt = created ? created.toLocaleString("ro-RO") : "—";

      const item = document.createElement("div");
      item.className = "comment-item";
      item.innerHTML = `
        <div class="comment-item__head">
          <span class="comment-item__name">${name}</span>
          <span>${createdTxt}</span>
        </div>
        <p class="comment-item__msg">${msg}</p>
      `;
      listEl.appendChild(item);
    });

  } catch (err) {
    console.error(err);
    setStatus("Eroare la încărcarea comentariilor. Verifică Firestore Rules / config.", "error");
  }
}

async function saveComment(payload) {
  await addDoc(collection(db, "comments"), {
    articleId: String(payload.articleId),
    name: payload.name,
    email: payload.email || "",
    message: payload.message,
    createdAt: serverTimestamp()
  });
}

if (refreshBtn) {
  refreshBtn.addEventListener("click", () => loadComments());
}

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const articleId = getArticleId();
    if (!articleId) {
      setStatus("Nu pot salva: lipsește id-ul articolului.", "error");
      return;
    }

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (name.length < 2 || message.length < 3) {
      setStatus("Completează un nume valid și un mesaj (minim 3 caractere).", "error");
      return;
    }

    try {
      setStatus("Se trimite comentariul…");
      await saveComment({ articleId, name, email, message });
      form.reset();
      setStatus("Comentariu trimis și salvat online ✅", "success");
      await loadComments();
    } catch (err) {
      console.error(err);
      setStatus("Eroare la salvare. Verifică dacă Firestore e setat și config e corect.", "error");
    }
  });
}

// încărcăm inițial comentariile (după un mic delay ca să apuce să seteze articleId)
setTimeout(() => loadComments(), 250);