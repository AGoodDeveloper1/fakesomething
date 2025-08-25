// OVDE STAVI SVOJ FIREBASE CONFIG

const firebaseConfig = {
  apiKey: "AIzaSyB3cxTmxUQohWETK8W3QX2iJFtQ4jfjiu4",
  authDomain: "fakemoneytransfer.firebaseapp.com",
  databaseURL: "https://fakemoneytransfer-default-rtdb.firebaseio.com",
  projectId: "fakemoneytransfer",
  storageBucket: "fakemoneytransfer.firebasestorage.app",
  messagingSenderId: "160100960079",
  appId: "1:160100960079:web:933a1535c27f874f16e73a",
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
