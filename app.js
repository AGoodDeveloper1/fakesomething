// Prevod za en i sr
const texts = {
  en: {
    loginTitle: "Login",
    registerTitle: "Register",
    emailPlaceholder: "Email",
    passwordPlaceholder: "Password",
    loginBtn: "Login",
    registerBtn: "Register",
    toggleLogin: "Don't have an account? Register here",
    toggleRegister: "Already have an account? Login here",
    welcome: "Welcome, ",
    balance: "Your balance: ",
    receiverEmail: "Receiver Email",
    sendAmount: "Amount",
    sendBtn: "Send Fake Money",
    sendSuccess: "✅ Fake money sent!",
    logoutBtn: "Logout",
    nfcSendBtn: "Send via NFC (Demo)",
    nfcReceiveBtn: "Receive via NFC (Demo)",
    simulationNotice: "⚠️ This is a simulation. No real money is transferred."
  },
  sr: {
    loginTitle: "Prijava",
    registerTitle: "Registracija",
    emailPlaceholder: "Email",
    passwordPlaceholder: "Lozinka",
    loginBtn: "Prijavi se",
    registerBtn: "Registruj se",
    toggleLogin: "Nemate nalog? Registrujte se",
    toggleRegister: "Već imate nalog? Prijavite se",
    welcome: "Dobrodošli, ",
    balance: "Vaš saldo: ",
    receiverEmail: "Email primaoca",
    sendAmount: "Iznos",
    sendBtn: "Pošalji lažne pare",
    sendSuccess: "✅ Lažni novac je poslat!",
    logoutBtn: "Odjavi se",
    nfcSendBtn: "Pošalji preko NFC-a (Demo)",
    nfcReceiveBtn: "Primi preko NFC-a (Demo)",
    simulationNotice: "⚠️ Ovo je simulacija. Pravi novac nije uključen."
  }
};

let currentLang = "en";

const elements = {
  languageSelect: document.getElementById("language"),
  authSection: document.getElementById("auth-section"),
  dashboardSection: document.getElementById("dashboard-section"),
  authTitle: document.getElementById("auth-title"),
  emailInput: document.getElementById("email"),
  passwordInput: document.getElementById("password"),
  authBtn: document.getElementById("auth-btn"),
  toggleAuth: document.getElementById("toggle-auth"),
  toggleLink: document.getElementById("toggle-link"),
  authError: document.getElementById("auth-error"),
  welcomeMsg: document.getElementById("welcome-msg"),
  balanceLabel: document.getElementById("balance-label"),
  receiverEmail: document.getElementById("receiver-email"),
  sendAmount: document.getElementById("send-amount"),
  sendBtn: document.getElementById("send-btn"),
  transferMsg: document.getElementById("transfer-msg"),
  logoutBtn: document.getElementById("logout-btn"),
  nfcSendBtn: document.getElementById("nfc-send-btn"),
  nfcReceiveBtn: document.getElementById("nfc-receive-btn")
};

let isLoginMode = true;
let currentUser = null;

function updateLanguageUI() {
  const t = texts[currentLang];
  if (isLoginMode) {
    elements.authTitle.textContent = t.loginTitle;
    elements.authBtn.textContent = t.loginBtn;
    elements.toggleAuth.textContent = t.toggleLogin;
  } else {
    elements.authTitle.textContent = t.registerTitle;
    elements.authBtn.textContent = t.registerBtn;
    elements.toggleAuth.textContent = t.toggleRegister;
  }
  elements.emailInput.placeholder = t.emailPlaceholder;
  elements.passwordInput.placeholder = t.passwordPlaceholder;
  elements.welcomeMsg.textContent = currentUser ? t.welcome + currentUser.email : "";
  elements.balanceLabel.textContent = currentUser ? t.balance : "";
  elements.receiverEmail.placeholder = t.receiverEmail;
  elements.sendAmount.placeholder = t.sendAmount;
  elements.sendBtn.textContent = t.sendBtn;
  elements.transferMsg.textContent = "";
  elements.logoutBtn.textContent = t.logoutBtn;
  elements.nfcSendBtn.textContent = t.nfcSendBtn;
  elements.nfcReceiveBtn.textContent = t.nfcReceiveBtn;
  document.querySelector(".disclaimer").textContent = t.simulationNotice;
}

elements.languageSelect.addEventListener("change", (e) => {
  currentLang = e.target.value;
  updateLanguageUI();
});

elements.toggleLink.addEventListener("click", (e) => {
  e.preventDefault();
  isLoginMode = !isLoginMode;
  elements.authError.textContent = "";
  updateLanguageUI();
});

elements.authBtn.addEventListener("click", async () => {
  const email = elements.emailInput.value.trim();
  const password = elements.passwordInput.value.trim();
  elements.authError.textContent = "";

  if (!email || !password) {
    elements.authError.textContent = currentLang === "en" ? "Please fill all fields." : "Popunite sva polja.";
    return;
  }

  if (isLoginMode) {
    // Login
    try {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      currentUser = userCredential.user;
      await loadUserBalance();
      showDashboard();
    } catch (error) {
      elements.authError.textContent = error.message;
    }
  } else {
    // Register
    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      currentUser = userCredential.user;
      // Set initial balance
      await db.collection("users").doc(currentUser.uid).set({ balance: 1000 });
      await loadUserBalance();
      showDashboard();
    } catch (error) {
      elements.authError.textContent = error.message;
    }
  }
});

async function loadUserBalance() {
  const doc = await db.collection("users").doc(currentUser.uid).get();
  if (doc.exists) {
    currentUser.balance = doc.data().balance;
    updateBalanceUI();
  } else {
    // Create if not exist
    await db.collection("users").doc(currentUser.uid).set({ balance: 1000 });
    currentUser.balance = 1000;
    updateBalanceUI();
  }
}

function updateBalanceUI() {
  const t = texts[currentLang];
  elements.balanceLabel.textContent = t.balance + currentUser.balance;
}

function showDashboard() {
  elements.authSection.classList.add("hidden");
  elements.dashboardSection.classList.remove("hidden");
  elements.authError.textContent = "";
  updateLanguageUI();
}

elements.logoutBtn.addEventListener("click", async () => {
  await auth.signOut();
  currentUser = null;
  elements.authSection.classList.remove("hidden");
  elements.dashboardSection.classList.add("hidden");
  elements.emailInput.value = "";
  elements.passwordInput.value = "";
  elements.authError.textContent = "";
  isLoginMode = true;
  updateLanguageUI();
});

// Send fake money function
elements.sendBtn.addEventListener("click", async () => {
  elements.transferMsg.textContent = "";
  const receiverEmail = elements.receiverEmail.value.trim();
  const amount = Number(elements.sendAmount.value.trim());

  if (!receiverEmail || !amount || amount <= 0) {
    elements.transferMsg.style.color = "red";
    elements.transferMsg.textContent = currentLang === "en" ? "Fill valid email and amount." : "Unesite validan email i iznos.";
    return;
  }

  if (amount > currentUser.balance) {
    elements.transferMsg.style.color = "red";
    elements.transferMsg.textContent = currentLang === "en" ? "Insufficient balance." : "Nemate dovoljno sredstava.";
    return;
  }

  // Find receiver by email
  const usersRef = db.collection("users");
  const querySnapshot = await usersRef.where("email", "==", receiverEmail).get();

  if (querySnapshot.empty) {
    elements.transferMsg.style.color = "red";
    elements.transferMsg.textContent = currentLang === "en" ? "Receiver not found." : "Primalac nije pronađen.";
    return;
  }

  const receiverDoc = querySnapshot.docs[0];
  const receiverId = receiverDoc.id;
  const receiverData = receiverDoc.data();

  try {
    // Update sender balance
    await db.collection("users").doc(currentUser.uid).update({
      balance: currentUser.balance - amount,
    });

    // Update receiver balance
    await db.collection("users").doc(receiverId).update({
      balance: receiverData.balance + amount,
    });

    // Refresh sender balance in UI
    currentUser.balance -= amount;
    updateBalanceUI();

    elements.transferMsg.style.color = "green";
    elements.transferMsg.textContent = texts[currentLang].sendSuccess;

    // Clear inputs
    elements.receiverEmail.value = "";
    elements.sendAmount.value = "";
  } catch (error) {
    elements.transferMsg.style.color = "red";
    elements.transferMsg.textContent = error.message;
  }
});

// NFC Demo (Web NFC API) – radi samo na podržanim uređajima i browserima

async function sendNFC() {
  if (!("NDEFReader" in window)) {
    alert(currentLang === "en" ? "NFC not supported in this browser." : "NFC nije podržan u ovom browseru.");
    return;
  }
  try {
    const ndef = new NDEFReader();
    await ndef.write("FakeMoneyTransfer NFC demo message");
    alert(currentLang === "en" ? "NFC message sent!" : "NFC poruka poslata!");
  } catch (error) {
    alert(error.message);
  }
}

async function receiveNFC() {
  if (!("NDEFReader" in window)) {
    alert(currentLang === "en" ? "NFC not supported in this browser." : "NFC nije podržan u ovom browseru.");
    return;
  }
  try {
    const ndef = new NDEFReader();
    await ndef.scan();
    ndef.onreading = event => {
      const decoder = new TextDecoder();
      for (const record of event.message.records) {
        const text = decoder.decode(record.data);
        alert(currentLang === "en" ? `NFC message received: ${text}` : `NFC poruka primljena: ${text}`);
      }
    };
  } catch (error) {
    alert(error.message);
  }
}

elements.nfcSendBtn.addEventListener("click", sendNFC);
elements.nfcReceiveBtn.addEventListener("click", receiveNFC);

// Provera da li je korisnik već ulogovan pri pokretanju app
auth.onAuthStateChanged(async (user) => {
  if (user) {
    currentUser = user;
    await loadUserBalance();
    showDashboard();
  } else {
    elements.authSection.classList.remove("hidden");
    elements.dashboardSection.classList.add("hidden");
  }
});

// Init
updateLanguageUI();
