import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collectionGroup, getDocs } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const status = document.querySelector("#admin-status");
const list = document.querySelector("#admin-list");
try {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  onAuthStateChanged(auth, async user => {
    if (!user) {
      status.textContent = "No hay una sesión iniciada. Configura un inicio de sesión administrativo seguro antes de usar este panel.";
      return;
    }
    const token = await user.getIdTokenResult(true);
    if (token.claims.admin !== true) {
      status.textContent = "Acceso denegado: esta cuenta no tiene el permiso de administrador.";
      return;
    }
    try {
      const snapshot = await getDocs(collectionGroup(db, "wishes"));
      status.textContent = `${snapshot.size} deseo(s) encontrado(s).`;
      snapshot.forEach(item => {
        const li = document.createElement("li");
        li.textContent = `Participante ${item.ref.parent.parent.id} · Uva ${item.id}: ${item.data().text}`;
        list.append(li);
      });
    } catch (error) {
      console.error(error);
      status.textContent = "No se pudieron cargar los deseos. Verifica el índice y las reglas.";
    }
  });
} catch (error) {
  console.error(error);
  status.textContent = "Completa primero firebase-config.js.";
}