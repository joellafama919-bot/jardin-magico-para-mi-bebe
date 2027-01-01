import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, getDocs, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const grid = document.querySelector("#grape-grid");
const wishModal = document.querySelector("#wish-modal");
const listModal = document.querySelector("#list-modal");
const messageModal = document.querySelector("#message-modal");
const wishInput = document.querySelector("#wish-input");
const wishNumber = document.querySelector("#wish-number");
const progressLabel = document.querySelector("#progress-label");
const progressBar = document.querySelector("#progress-bar");
const status = document.querySelector("#modal-status");
const wishList = document.querySelector("#wish-list");
const saveButton = document.querySelector("#save-wish");

let db, uid, selectedNumber = null;
let wishes = {};

function showModal(el) { el.hidden = false; }
function hideModal(el) { el.hidden = true; }
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => hideModal(document.getElementById(button.dataset.close))));
document.querySelector("#list-button").addEventListener("click", () => { renderList(); showModal(listModal); });
document.querySelector("#girl").addEventListener("click", () => showModal(messageModal));
document.querySelector("#girl").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") showModal(messageModal); });

function render() {
  grid.innerHTML = "";
  for (let number = 1; number <= 12; number++) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `grape-button${wishes[number] ? " done" : ""}`;
    button.setAttribute("aria-label", `Uva ${number}${wishes[number] ? ", deseo guardado" : ""}`);
    button.innerHTML = `<span class="grape"></span><span class="grape-number">${number}</span>`;
    button.addEventListener("click", () => openWish(number));
    grid.append(button);
  }
  const count = Object.keys(wishes).length;
  progressLabel.textContent = `${count} de 12 deseos guardados`;
  progressBar.style.width = `${count / 12 * 100}%`;
}

function openWish(number) {
  selectedNumber = number;
  wishNumber.textContent = `Uva número ${number}`;
  wishInput.value = wishes[number]?.text || "";
  status.textContent = wishes[number] ? "Puedes editar tu deseo." : "";
  saveButton.textContent = wishes[number] ? "Actualizar mi deseo ✨" : "Guardar mi deseo ✨";
  showModal(wishModal);
  wishInput.focus();
}

function renderList() {
  wishList.innerHTML = "";
  const entries = Object.entries(wishes).sort((a,b) => Number(a[0])-Number(b[0]));
  if (!entries.length) {
    const li = document.createElement("li");
    li.className = "empty"; li.textContent = "Todavía no hay deseos guardados. ¡Elige tu primera uva!";
    wishList.append(li); return;
  }
  for (const [number, wish] of entries) {
    const li = document.createElement("li");
    li.textContent = `Uva ${number}: ${wish.text}`;
    wishList.append(li);
  }
}

async function startFirebase() {
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("PEGA_")) throw new Error("Falta completar firebase-config.js");
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  db = getFirestore(app);
  const credential = await signInAnonymously(auth);
  uid = credential.user.uid;
  const snapshot = await getDocs(collection(db, "participants", uid, "wishes"));
  snapshot.forEach(item => { wishes[Number(item.id)] = item.data(); });
  render();
}

saveButton.addEventListener("click", async () => {
  const text = wishInput.value.trim();
  if (!text) { status.textContent = "Escribe tu deseo antes de guardarlo."; return; }
  if (!db || !uid) { status.textContent = "No se pudo conectar con Firebase. Revisa la configuración."; return; }
  saveButton.disabled = true;
  status.textContent = "Guardando tu deseo…";
  try {
    const wish = { number: selectedNumber, text, updatedAt: serverTimestamp() };
    await setDoc(doc(db, "participants", uid, "wishes", String(selectedNumber)), wish);
    wishes[selectedNumber] = { number: selectedNumber, text };
    render();
    status.textContent = "Tu deseo quedó guardado en el jardín. 💗";
    setTimeout(() => hideModal(wishModal), 900);
  } catch (error) {
    console.error(error);
    status.textContent = "No se pudo guardar. Revisa las reglas de Firestore y la conexión.";
  } finally {
    saveButton.disabled = false;
  }
});

render();
startFirebase().catch(error => {
  console.error(error);
  progressLabel.textContent = "Conecta Firebase para guardar tus deseos.";
  status.textContent = "Firebase aún no está configurado.";
});