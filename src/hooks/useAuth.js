
import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/firebaseConfig';
import { initializeAuthSession } from '../firebase/auth'; 

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    // 1. Garante que temos uma sessão (anônima ou custom)
    initializeAuthSession().then((initialUser) => {
      if (initialUser) {
        setUser(initialUser);
      }
      
      // 2. Ouve por mudanças futuras (como o signOut)
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
          // Usuário está logado
          setUser(user);
        } else {
          // Usuário foi deslogado 
          setUser(null);
          // Reinicializa a sessão anônima para a tela de login
          initializeAuthSession();
        }
        setIsAuthReady(true);
      });

      return () => unsubscribe();
    });
  }, []);

  return { user, isAuthReady };
};