
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

// CONFIGURAÇÃO GLOBAL DO FIREBASE 
// pelo seu ambiente de build ou definidas globalmente.
const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
export const appId = typeof __app_id !== 'undefined' ? __app_id : 'oncocare-default';

// Inicialização
let db = null;
let auth = null;
let app = null;

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  
  // Log de inicialização (opcional)
  setDoc(doc(db, "log", Date.now().toString()), { action: "AppInit", appId: appId });
  console.log("Firebase inicializado.");

  // Autenticação inicial (anônima ou customizada)
 
  (async () => {
    if (auth.currentUser) return; // Já logado

    if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
      await signInWithCustomToken(auth, __initial_auth_token);
    } else {
      await signInAnonymously(auth);
    }
  })();

} catch (error) {
  console.error("Erro fatal na inicialização do Firebase:", error);
}

// Exportações nomeadas das instâncias
export { db, auth, app };