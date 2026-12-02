// Firebase Authentication + per-user cloud sync.
(function () {
  const config = window.QUREN_FIREBASE_CONFIG;
  if (!config || !window.firebase) {
    console.error("Firebase SDK/config is missing.");
    return;
  }
  if (!firebase.apps.length) firebase.initializeApp(config);
  const auth = firebase.auth();
  const db = firebase.database();
  let currentUser = null;
  let applyingCloudData = false;

  const byId = (id) => document.getElementById(id);
  const status = (message) => {
    const el = byId("authStatus");
    if (el) el.textContent = message;
    if (typeof toast === "function") toast(message);
  };
  const localBookmarks = () => {
    try { return JSON.parse(localStorage.getItem("quran-bookmarks") || "[]"); }
    catch (_) { return []; }
  };
  const saveLocalBookmarks = (items) =>
    localStorage.setItem("quran-bookmarks", JSON.stringify(items));
  const localPage = () => Number(localStorage.getItem("quran-page") || 1);

  async function saveCloudState() {
    if (!currentUser || applyingCloudData) return;
    const page = localPage();
    const bookmarks = localBookmarks();
    await db.ref("users/" + currentUser.uid + "/mushafi").update({
      lastPage: page,
      bookmarks: bookmarks,
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    });
  }

  async function loadCloudState(user) {
    const snap = await db.ref("users/" + user.uid + "/mushafi").once("value");
    const data = snap.val();
    if (!data) {
      await db.ref("users/" + user.uid + "/profile").update({
        email: user.email || "",
        displayName: user.displayName || "",
        createdAt: firebase.database.ServerValue.TIMESTAMP
      });
      await saveCloudState();
      return;
    }
    applyingCloudData = true;
    try {
      const page = Math.max(1, Math.min(604, Number(data.lastPage) || 1));
      localStorage.setItem("quran-page", String(page));
      if (Array.isArray(data.bookmarks)) {
        saveLocalBookmarks(data.bookmarks.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 604));
      }
      if (typeof loadPage === "function") loadPage(page, false);
      if (typeof updateProgress === "function") updateProgress();
      if (typeof renderBookmarks === "function") renderBookmarks();
    } finally {
      applyingCloudData = false;
    }
  }

  function setSignedInUI(user) {
    const loggedIn = !!user;
    if (byId("logoutBtn")) byId("logoutBtn").hidden = !loggedIn;
    if (byId("registerBtn")) byId("registerBtn").hidden = loggedIn;
    if (byId("loginBtn")) byId("loginBtn").hidden = loggedIn;
    if (byId("resetPasswordBtn")) byId("resetPasswordBtn").hidden = loggedIn;
    if (byId("authName")) byId("authName").hidden = loggedIn;
    if (byId("authEmail")) byId("authEmail").hidden = loggedIn;
    if (byId("authPassword")) byId("authPassword").hidden = loggedIn;
  }

  function friendlyError(error) {
    const map = {
      "auth/email-already-in-use": "هذا البريد مسجل بالفعل.",
      "auth/invalid-email": "البريد الإلكتروني غير صحيح.",
      "auth/weak-password": "كلمة المرور ضعيفة؛ استخدم 6 أحرف على الأقل.",
      "auth/user-not-found": "لا يوجد حساب بهذا البريد.",
      "auth/wrong-password": "كلمة المرور غير صحيحة.",
      "auth/invalid-credential": "بيانات الدخول غير صحيحة.",
      "auth/too-many-requests": "محاولات كثيرة. حاول مرة أخرى لاحقًا.",
      "auth/network-request-failed": "تعذر الاتصال بالإنترنت."
    };
    return map[error.code] || error.message || "حدث خطأ غير متوقع.";
  }

  document.addEventListener("DOMContentLoaded", () => {
    byId("registerBtn")?.addEventListener("click", async () => {
      const name = (byId("authName").value || "").trim();
      const email = (byId("authEmail").value || "").trim();
      const password = byId("authPassword").value || "";
      if (!name || !email || password.length < 6) return status("أدخل الاسم والبريد وكلمة مرور من 6 أحرف على الأقل.");
      try {
        const result = await auth.createUserWithEmailAndPassword(email, password);
        await result.user.updateProfile({ displayName: name });
        await db.ref("users/" + result.user.uid + "/profile").set({
          displayName: name, email: email, createdAt: firebase.database.ServerValue.TIMESTAMP
        });
        status("تم إنشاء الحساب بنجاح.");
      } catch (e) { status(friendlyError(e)); }
    });
    byId("loginBtn")?.addEventListener("click", async () => {
      const email = (byId("authEmail").value || "").trim();
      const password = byId("authPassword").value || "";
      if (!email || !password) return status("أدخل البريد الإلكتروني وكلمة المرور.");
      try { await auth.signInWithEmailAndPassword(email, password); }
      catch (e) { status(friendlyError(e)); }
    });
    byId("resetPasswordBtn")?.addEventListener("click", async () => {
      const email = (byId("authEmail").value || "").trim();
      if (!email) return status("اكتب بريدك الإلكتروني أولًا.");
      try { await auth.sendPasswordResetEmail(email); status("أرسلنا رابط استعادة كلمة المرور إلى بريدك."); }
      catch (e) { status(friendlyError(e)); }
    });
    byId("logoutBtn")?.addEventListener("click", async () => {
      try { await auth.signOut(); status("تم تسجيل الخروج."); }
      catch (e) { status(friendlyError(e)); }
    });
  });

  auth.onAuthStateChanged(async (user) => {
    currentUser = user;
    setSignedInUI(user);
    if (!user) { status("أنت تستخدم التطبيق كزائر. سجّل الدخول لمزامنة تقدمك بين أجهزتك."); return; }
    try {
      await loadCloudState(user);
      status("مرحبًا " + (user.displayName || user.email) + " — تمت مزامنة تقدم القراءة والعلامات المرجعية.");
    } catch (e) { status("تم تسجيل الدخول، لكن تعذرت المزامنة: " + friendlyError(e)); }
  });

  // Save after page changes and bookmark changes; local use remains available offline.
  const originalLoadPage = window.loadPage;
  if (typeof originalLoadPage === "function") {
    window.loadPage = function () {
      const result = originalLoadPage.apply(this, arguments);
      if (!applyingCloudData) saveCloudState().catch(e => console.warn("Cloud sync failed", e));
      return result;
    };
  }
  const originalSaveBookmarks = window.saveBookmarks;
  if (typeof originalSaveBookmarks === "function") {
    window.saveBookmarks = function () {
      const result = originalSaveBookmarks.apply(this, arguments);
      if (!applyingCloudData) saveCloudState().catch(e => console.warn("Cloud sync failed", e));
      return result;
    };
  }
  window.addEventListener("online", () => saveCloudState().catch(() => {}));
})();