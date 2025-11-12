
import { signInAnonymously, signInWithCustomToken, signOut } from 'firebase/auth';
import { auth } from './firebaseConfig'; 
import { MOCK_CREDENTIALS } from '../constants/data';

// Garante que o Firebase tenha um usuário (anônimo ou customizado)
 
export const initializeAuthSession = async () => {
  // Se já temos um usuário, não faz nada
  if (auth.currentUser) return auth.currentUser;

  try {
    // Tenta logar com token customizado (se injetado)
    if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
      const userCredential = await signInWithCustomToken(auth, __initial_auth_token);
      return userCredential.user;
    } else {
      // Caso contrário, loga anonimamente
      const userCredential = await signInAnonymously(auth);
      return userCredential.user;
    }
  } catch (error) {
    console.error("Erro na inicialização da sessão de auth:", error);
    return null;
  }
};

// Tenta logar o usuário com base nas credenciais mockadas.
export const loginWithCredentials = (username, password, selectedRole) => {
  const user = MOCK_CREDENTIALS.find(
    c => c.username === username && c.password === password && c.role === selectedRole
  );

  if (!user) {
    // Se falhar, lança um erro que o AuthGate pode capturar
    throw new Error(`Credenciais inválidas para o perfil de ${selectedRole === 'doctor' ? 'Médico' : 'Paciente'}.`);
  }

  // Se o usuário do Firebase (anônimo) não estiver pronto, é um erro
  if (!auth.currentUser) {
    throw new Error("Sessão de autenticação não iniciada. Tente recarregar a página.");
  }

  // Retorna o perfil que o App.jsx usará para definir o estado
  return {
    role: user.role,
    targetPatientId: user.targetUserId, // null para o médico
    firebaseUserId: auth.currentUser.uid // O UID da sessão anônima/customizada
  };
};

// Desloga o usuário do Firebase.

export const appSignOut = async () => {
  try {
    await signOut(auth);
    // O onAuthStateChanged no hook useAuth irá detectar isso
    // e o hook tratará de re-logar anonimamente.
  } catch (error) {
    console.error("Erro ao fazer logout:", error);
  }
};