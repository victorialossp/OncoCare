
import React, { useState } from 'react';
import { db } from './firebase/firebaseConfig'; 
import { useAuth } from './hooks/useAuth';
import { loginWithCredentials, appSignOut } from './firebase/auth'; // Importa as funções de serviço
import PatientApp from './pages/PatientApp';
import DoctorApp from './pages/DoctorApp';
import CustomAlert from './components/common/CustomAlert';
import { Heart, Stethoscope, User, Lock, X } from 'lucide-react';
import { MOCK_CREDENTIALS } from './constants/data'; // AuthGate ainda usa isso para as dicas

// --- Componente: AuthGate ---
// (Agora com o JSX de renderização que estava faltando)
const AuthGate = ({ onLoginAttempt, loginError, onLoginError }) => {
    const [selectedRole, setSelectedRole] = useState(null);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleCredentialSubmit = (e) => {
        e.preventDefault();
        onLoginAttempt(username, password, selectedRole);
    };

    // Filtra as credenciais para exibir dicas com base no perfil selecionado
    const hints = MOCK_CREDENTIALS.filter(c => c.role === selectedRole);
    const primaryHint = hints[0];

    // --- Passo 1: Seleção de Perfil ---
    // (ESTE 'return' ESTAVA FALTANDO)
    if (!selectedRole) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full text-center">
                    <h1 className="text-3xl font-extrabold text-teal-600 mb-2">
                        <Heart size={32} className="inline mr-2 fill-current" /> OncoCare
                    </h1>
                    <p className="text-sm font-semibold text-gray-600 mb-8">Telemedicina Oncológica</p>
                    
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Escolha seu Perfil de Acesso</h2>
                    
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setSelectedRole('doctor')}
                            className="flex-1 p-6 border-4 border-blue-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-blue-50 hover:bg-blue-100"
                        >
                            <Stethoscope size={36} className="mx-auto mb-2 w-full text-blue-600" />
                            <span className="font-bold text-blue-700">Médico</span>
                        </button>
                        
                        <button
                            onClick={() => setSelectedRole('patient')}
                            className="flex-1 p-6 border-4 border-teal-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-teal-50 hover:bg-teal-100"
                        >
                            <User size={36} className="mx-auto mb-2 w-full text-teal-600" />
                            <span className="font-bold text-teal-700">Paciente</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    
    // --- Passo 2: Entrada de Credenciais ---
    // (E ESTE 'return' TAMBÉM ESTAVA FALTANDO)
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <form onSubmit={handleCredentialSubmit} className="bg-white p-8 rounded-2xl shadow-2xl max-w-sm w-full">
                <div className="text-center mb-6">
                    <button onClick={() => setSelectedRole(null)} className="text-sm text-gray-500 hover:text-red-500 mb-2 flex items-center mx-auto">
                        <X size={14} className="mr-1" /> Voltar
                    </button>
                    <h1 className="text-3xl font-extrabold text-teal-600">
                        <Heart size={32} className="inline mr-2 fill-current" /> Acesso
                    </h1>
                    <p className={`text-xl font-bold mt-1 ${selectedRole === 'doctor' ? 'text-blue-600' : 'text-teal-600'}`}>
                        {selectedRole === 'doctor' ? 'Perfil Médico' : 'Perfil Paciente'}
                    </p>
                </div>
                
                {/* Corrigi para usar o 'loginError' e 'onLoginError' */}
                <CustomAlert message={loginError} type="error" onClose={() => onLoginError(null)} />

                <div className="space-y-4">
                    <div className="relative">
                        <User size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Usuário"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
                            required
                        />
                    </div>
                    <div className="relative">
                        <Lock size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="password"
                            placeholder="Senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
                            required
                        />
                    </div>
                    
                    <button
                        type="submit"
                        className="w-full bg-teal-500 text-white py-3 rounded-xl shadow-lg hover:bg-teal-600 transition-colors font-bold text-lg mt-6"
                    >
                        Entrar
                    </button>
                </div>
                
                <div className="mt-6 pt-4 border-t text-sm text-gray-500">
                    <p className="font-semibold mb-1">Dicas de Acesso (Demo):</p>
                    {primaryHint && (
                        <p>{primaryHint.role === 'doctor' ? 'Médico' : 'Paciente'}: <code className='bg-gray-200 px-1 rounded text-xs'>U: {primaryHint.username} / S: {primaryHint.password}</code></p>
                    )}
                </div>
            </form>
        </div>
    );
};


// --- Componente Principal da Aplicação ---
const App = () => {
    // Hook que gerencia o user DO FIREBASE (anônimo ou não)
    const { user, isAuthReady } = useAuth(); 
    
    // Estado do PERFIL DA APLICAÇÃO
    const [userRole, setUserRole] = useState(null);
    const [targetPatientId, setTargetPatientId] = useState(null);
    
    // Estado de UI para o AuthGate
    const [loginInProgress, setLoginInProgress] = useState(false);
    const [loginError, setLoginError] = useState(null);

    // Função que o AuthGate chama
    const handleLoginAttempt = (username, password, selectedRole) => {
      setLoginInProgress(true);
      setLoginError(null);
      try {
        // CHAMA O SERVIÇO
        const profile = loginWithCredentials(username, password, selectedRole);
        
        // SUCESSO: Define o estado da aplicação
        setUserRole(profile.role);
        setTargetPatientId(profile.targetPatientId);
      } catch (error) {
        // ERRO: Define a mensagem de erro para o AuthGate
        setLoginError(error.message);
      } finally {
        setLoginInProgress(false);
      }
    };

    // Função que os dashboards chamam
    const handleLogout = () => {
      setUserRole(null);
      setTargetPatientId(null);
      appSignOut(); // CHAMA O SERVIÇO
    };

    // 1. Tela de Loading (Enquanto o useAuth prepara a sessão anônima)
    if (!isAuthReady || !db || !user || loginInProgress) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                 <div className="text-center p-8 bg-white rounded-xl shadow-xl">
                     <p className="text-lg text-teal-600 font-semibold">Carregando Sistema...</p>
                     <p className="text-sm text-gray-500 mt-2">Inicializando sessão segura.</p>
                 </div>
            </div>
        );
    }

    // 2. Tela de Login (Sessão pronta, mas sem perfil de app)
    if (!userRole) {
        return <AuthGate 
                  onLoginAttempt={handleLoginAttempt} 
                  loginError={loginError}
                  onLoginError={setLoginError} // Para o 'X' do CustomAlert funcionar
               />;
    }

    // 3. Dashboards (Sessão pronta E perfil de app definido)
    if (userRole === 'patient') {
        return <PatientApp 
                  userId={user.uid} 
                  db={db} 
                  targetPatientId={targetPatientId} 
                  handleLogout={handleLogout} 
               />;
    }

    if (userRole === 'doctor') {
        return <DoctorApp 
                  currentUserId={user.uid} 
                  db={db} 
                  handleLogout={handleLogout} 
               />;
    }

    return null;
};

export default App;