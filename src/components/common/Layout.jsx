// Componentes de interface genéricos (Card, Modal, Alert) e o AuthGate.

import React, { useState } from 'react';
import { LogOut, X, CheckCircle, AlertTriangle, User, Stethoscope, Lock } from 'lucide-react';

// 1. Componente de Alerta 
export const CustomAlert = ({ message, type = 'success', onClose }) => {
    const icon = type === 'success' ? <CheckCircle size={20} className="mr-2" /> : <AlertTriangle size={20} className="mr-2" />;
    const color = type === 'success' ? 'bg-green-50 border-green-400 text-green-800' : 'bg-red-50 border-red-400 text-red-800';

    if (!message) return null;

    return (
        <div className={`p-4 mb-4 border-l-4 rounded-lg ${color} flex justify-between items-center`} role="alert">
            <div className="flex items-center">
                {icon}
                <p className="text-sm font-medium">{message}</p>
            </div>
            {onClose && (
                <button onClick={onClose} className="text-gray-500 hover:text-gray-700 ml-4">
                    <X size={18} />
                </button>
            )}
        </div>
    );
};

// 2. Componente de Container/Card
export const Card = ({ title, children, className = '' }) => (
    <div className={`bg-white p-6 rounded-2xl shadow-xl w-full ${className}`}>
        <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">{title}</h2>
        {children}
    </div>
);

// 3. Componente Modal
export const Modal = ({ title, children, onClose }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl p-6 shadow-2xl max-w-lg w-full m-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3 mb-4 sticky top-0 bg-white">
                <h3 className="text-xl font-bold text-gray-800">{title}</h3>
                <button onClick={onClose} className="text-gray-500 hover:text-red-500 transition-colors">
                    <X size={24} />
                </button>
            </div>
            {children}
        </div>
    </div>
);


// 4. Item da Barra Lateral
export const SidebarItem = ({ icon: Icon, title, isActive, onClick, badge }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center p-3 rounded-xl transition-colors duration-200 justify-between ${isActive
            ? 'bg-teal-500 text-white shadow-lg'
            : 'text-gray-600 hover:bg-gray-100'
            }`}
    >
        <div className="flex items-center">
            <Icon size={20} className="mr-3" />
            <span className="font-medium text-sm">{title}</span>
        </div>
        {badge > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full ml-2">
                {badge}
            </span>
        )}
    </button>
);


// 5. Tela de Login (autenticação)
export const LoginScreen = ({ auth, onLogin }) => {
    const { MOCK_CREDENTIALS } = require('../../constants/data'); 
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedRole, setSelectedRole] = useState(null); // 'médico' ou 'paciente'

    const handleLogin = (e) => {
        e.preventDefault();
        setIsLoading(true);
        setAlertMessage('');

        const credential = MOCK_CREDENTIALS.find(
            c => c.username === username && c.password === password && c.role === selectedRole
        );

        if (credential) {
            onLogin(credential);
        } else {
            setAlertMessage('Credenciais inválidas ou perfil incorreto.');
            setIsLoading(false);
        }
    };

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
        setUsername('');
        setPassword('');
        setAlertMessage('');
        setIsLoading(false);
    };


 // Procura a primeira credencial correspondente para a dica visual
    const primaryHint = mockCredentials.find(c => c.role === selectedRole);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-2xl border border-gray-200">
                <div className="text-center mb-8">
                    <Lock size={36} className="text-teal-500 mx-auto mb-2" />
                    <h1 className="text-3xl font-extrabold text-gray-800">OncoCare</h1>
                    <p className="text-md text-gray-500 mt-1">Telemedicina Oncológica</p>
                </div>

                {selectedRole === null ? (
                    <>
                        <p className="text-center text-lg font-semibold mb-4 text-gray-700">Escolha seu Perfil de Acesso</p>
                        <div className="space-y-4">
                            <button
                                onClick={() => handleRoleSelect('doctor')}
                                className="w-full flex items-center justify-center p-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition duration-200 shadow-md transform hover:scale-[1.02]"
                            >
                                <Stethoscope size={24} className="mr-3" />
                                <span className="font-bold">Acesso Médico</span>
                            </button>
                            <button
                                onClick={() => handleRoleSelect('patient')}
                                className="w-full flex items-center justify-center p-4 bg-teal-500 text-white rounded-xl hover:bg-teal-600 transition duration-200 shadow-md transform hover:scale-[1.02]"
                            >
                                <User size={24} className="mr-3" />
                                <span className="font-bold">Acesso Paciente</span>
                            </button>
                        </div>
                    </>
                ) : (
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className={`text-xl font-bold ${selectedRole === 'doctor' ? 'text-blue-600' : 'text-teal-600'}`}>
                                {selectedRole === 'doctor' ? 'Login Médico' : 'Login Paciente'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => handleRoleSelect(null)}
                                className="text-gray-500 hover:text-gray-700 flex items-center text-sm"
                            >
                                <X size={16} className="mr-1" />
                                Voltar
                            </button>
                        </div>

                        <CustomAlert message={alertMessage} type="error" onClose={() => setAlertMessage('')} />

                        <input
                            type="text"
                            placeholder="Nome de Usuário"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 transition duration-150"
                        />
                        <input
                            type="password"
                            placeholder="Senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 transition duration-150"
                        />
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full p-4 rounded-xl text-white font-bold transition duration-200 shadow-lg ${selectedRole === 'doctor' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-teal-500 hover:bg-teal-600'} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? 'Autenticando...' : 'Acessar'}
                        </button>

                        <div className="mt-6 p-4 bg-gray-100 rounded-xl text-sm">
                            <h4 className="font-semibold mb-2">Credenciais de Demonstração (Senha é 123 para ambos):</h4>
                            <p>Médico: <code className="font-mono text-blue-600">doutor@onco.br</code></p>
                            <p>Paciente: <code className="font-mono text-teal-600">ana.silva</code></p>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};