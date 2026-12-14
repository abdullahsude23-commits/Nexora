
const {
  useState,
  useEffect,
  useRef
} = React;
const LOGO_BASE64 = "logo.png";
const firebaseConfig = {
  apiKey: "AIzaSyCYzNFr4c7OxuvRgo19DJu11YhWJxdvvpg",
  authDomain: "nexora-2026-f98d8.firebaseapp.com",
  projectId: "nexora-2026-f98d8",
  storageBucket: "nexora-2026-f98d8.firebasestorage.app",
  messagingSenderId: "1088758000757",
  appId: "1:1088758000757:web:dc35ece959de86a219dc3c"
};
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
if (["nexora-syria.com","www.nexora-syria.com"].includes(location.hostname)) {
  const provider = new firebase.appCheck.ReCaptchaEnterpriseProvider("6LecOEcuAAAAAJWu_0y57RexwqWj-WxnlsuAxaZi");
  firebase.appCheck().activate(provider, true);
}
const db = firebase.firestore();
db.settings({
  experimentalForceLongPolling: true
});
const auth = firebase.auth();
