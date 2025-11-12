
import React, { useState, useMemo } from 'react';
import { Heart, FileText, Calendar, BookOpen, LogOut } from 'lucide-react';
import SidebarItem from '../components/common/SidebarItem';
import Card from '../components/common/Card';
import SymptomTracker from '../components/patient/SymptomTracker';
import { PatientReports, Appointments } from '../components/shared/ReportsAppointments';
import Guidelines from '../components/shared/Guidelines';

const PatientApp = ({ userId, db, targetPatientId, handleLogout }) => {
    const [page, setPage] = useState('symptoms');

    const renderPage = useMemo(() => {
        const idToUse = targetPatientId || userId; 
        
        switch (page) {
            case 'reports':
                return <PatientReports targetUserId={idToUse} db={db} />;
            case 'symptoms':
                return <SymptomTracker targetUserId={idToUse} db={db} />;
            case 'appointments':
                return <Appointments targetUserId={idToUse} db={db} />;
            case 'guidelines':
                return <Guidelines />;
            default:
                return <Card title="Bem-vindo(a) ao OncoCare"><p className="text-gray-600">Selecione uma opção no menu lateral para iniciar.</p></Card>;
        }
    }, [page, userId, db, targetPatientId]);

    // JSX do PatientApp
    return (
        <div className="min-h-screen bg-gray-50 font-sans antialiased flex flex-col lg:flex-row">
            {/* Sidebar / Navegação */}
            <aside className="lg:w-64 w-full bg-white p-6 shadow-2xl lg:shadow-none lg:fixed lg:h-screen z-10">
                <div className="flex justify-between items-center mb-8 border-b pb-4">
                    <h1 className="text-2xl font-extrabold text-teal-600 flex items-center">
                        <Heart size={28} className="mr-2 fill-current" /> OncoCare
                    </h1>
                </div>

                <nav className="space-y-2 flex lg:flex-col flex-row overflow-x-auto pb-4 lg:pb-0">
                    <SidebarItem
                        icon={Heart}
                        title="Registro de Sintomas"
                        isActive={page === 'symptoms'}
                        onClick={() => setPage('symptoms')}
                    />
                    <SidebarItem
                        icon={FileText}
                        title="Laudos e Receitas"
                        isActive={page === 'reports'}
                        onClick={() => setPage('reports')}
                    />
                    <SidebarItem
                        icon={Calendar}
                        title="Agendamentos"
                        isActive={page === 'appointments'}
                        onClick={() => setPage('appointments')}
                    />
                    <SidebarItem
                        icon={BookOpen}
                        title="Orientações"
                        isActive={page === 'guidelines'}
                        onClick={() => setPage('guidelines')}
                    />
                </nav>
                
                <div className="mt-8 lg:mt-auto lg:absolute lg:bottom-4 w-full lg:w-56 text-center pt-4 border-t">
                    <p className="text-xs text-gray-400">Perfil: Paciente</p>
                    <p className="text-xs text-gray-400">ID: {(targetPatientId || userId).substring(0, 10)}...</p>
                    
                    <button 
                        onClick={handleLogout}
                        className='w-full mt-3 flex items-center justify-center text-red-500 hover:text-red-700 bg-red-50 py-2 rounded-xl transition-colors font-medium text-sm'
                    >
                        <LogOut size={18} className='mr-2'/> Sair / Trocar de Usuário
                    </button>
                </div>
            </aside>

            {/* Conteúdo Principal */}
            <main className="flex-1 lg:ml-64 p-6 pt-10 lg:p-10">
                {renderPage}
            </main>
        </div>
    );
};

export default PatientApp;