/* Firebase wiring: content sync + admin auth.
   Config is the public web config for project our-love-story-alaa. */
(function () {
  const cfg = {
    apiKey: "AIzaSyAPJPpxT_eMpl1KVEpNy4hSA79M0q40wnI",
    authDomain: "our-love-story-alaa.firebaseapp.com",
    projectId: "our-love-story-alaa",
    storageBucket: "our-love-story-alaa.firebasestorage.app",
    messagingSenderId: "180036371282",
    appId: "1:180036371282:web:c6988bd8230552fb61308b"
  };
  const BOOK = "book";
  const DOC = "content";

  let db = null;
  let auth = null;
  if (typeof firebase !== "undefined") {
    try {
      if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(cfg);
      db = firebase.firestore();
      auth = firebase.auth();
    } catch (e) {
      console.warn("firebase init failed", e);
    }
  }

  function merge(target, source) {
    Object.keys(source || {}).forEach(function (k) {
      const v = source[k];
      const isObj = v && typeof v === "object" && !Array.isArray(v);
      const tIsObj = target[k] && typeof target[k] === "object" && !Array.isArray(target[k]);
      if (isObj && tIsObj) merge(target[k], v);
      else target[k] = v;
    });
    return target;
  }

  window.FB = {
    ready: !!db,
    merge: merge,
    async loadContent() {
      if (!db) return null;
      const snap = await db.collection(BOOK).doc(DOC).get();
      return snap.exists ? snap.data() : null;
    },
    async saveContent(patch) {
      if (!db) throw new Error("Firebase مش متاح");
      await db.collection(BOOK).doc(DOC).set(patch, { merge: true });
    },
    signIn(email, pw) {
      if (!auth) throw new Error("Firebase مش متاح");
      return auth.signInWithEmailAndPassword(email, pw);
    },
    signOut() {
      if (auth) return auth.signOut();
    },
    onAuth(cb) {
      if (auth) auth.onAuthStateChanged(cb);
      else cb(null);
    },
    currentUser() {
      return auth ? auth.currentUser : null;
    }
  };
})();
