
import React, { useState, useMemo } from 'react';
import { Calendar, FileText, Heart, Plus, Bell, Stethoscope, LogOut } from 'lucide-react';
import { MOCK_PATIENTS } from '../constants/data';
import Card from '../components/common/Card';
import { PatientReports, Appointments } from '../components/shared/ReportsAppointments';
import SymptomTracker from '../components/patient/SymptomTracker';
import PrescriptionCreator from '../components/doctor/PrescriptionCreator';
import DoctorNotifications from '../components/doctor/DoctorNotifications';


const DoctorApp = ({ db, currentUserId, handleLogout }) => {
    const initialPatientId = MOCK_PATIENTS.length > 0 ? MOCK_PATIENTS[0].id : null;
    const [selectedPatientId, setSelectedPatientId] = useState(initialPatientId); 
    const selectedPatient = MOCK_PATIENTS.find(p => p.id === selectedPatientId) || MOCK_PATIENTS[0] || { name: "N/A" };
    const [page, setPage] = useState('notifications');
    const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false); 
    const [alertsCount, setAlertsCount] = useState(0);

    if (!selectedPatientId) {
        return <Card title="Erro de Configuração" className="text-center text-red-700">Nenhum paciente mockado encontrado.</Card>;
    }
    
    const renderPatientRecords = useMemo(() => {
        switch (page) {
            case 'reports':
                return <PatientReports targetUserId={selectedPatientId} db={db} />;
            case 'symptoms':
                return <SymptomTracker targetUserId={selectedPatientId} db={db} allowRegistration={false} />; 
            case 'appointments':
                return <Appointments targetUserId={selectedPatientId} db={db} />;
            case 'notifications':
                return <DoctorNotifications targetUserIds={MOCK_PATIENTS} db={db} setAlertsCount={setAlertsCount} />;
            default:
                return <DoctorNotifications targetUserIds={MOCK_PATIENTS} db={db} setAlertsCount={setAlertsCount} />;
        }
    }, [page, selectedPatientId, db]);

    // JSX do DoctorDashboard
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-6 pt-10 lg:p-10 w-full">
            <div className="lg:col-span-1 space-y-6">
                
                <Card title="Perfil do Médico" className="bg-blue-50">
                    <div className="flex justify-between items-start">
                        <div className='flex items-center'>
                            <Stethoscope size={24} className="mr-3 text-blue-600" />
                            <p className="font-semibold text-blue-800">Dr(a). Logado(a)</p>
                        </div>
                        <button 
                            onClick={handleLogout}
                            className='text-xs text-red-500 hover:text-red-700 flex items-center p-1 rounded-full border border-red-300 bg-white hover:bg-red-50 transition-colors'
                            title="Sair / Trocar de Usuário"
                        >
                            <LogOut size={16} className='mr-1'/> Sair
                        </button>
                    </div>
                     <p className="text-xs text-gray-500 mt-2">ID: {currentUserId.substring(0, 10)}...</p>
                </Card>

                <Card title="Prontuários Acessíveis">
                    <p className="text-sm text-gray-600 mb-3 font-medium">Selecione o paciente para visualizar o Prontuário:</p>
                    <select
                        value={selectedPatientId}
                        onChange={(e) => setSelectedPatientId(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800 focus:ring-teal-500 focus:border-teal-500"
                    >
                        {MOCK_PATIENTS.map(p => (
                            <option key={p.id} value={p.id}>{p.name} - {p.treatment}</option>
                        ))}
                    </select>
                </Card>

            </div>

            <div className="lg:col-span-2 space-y-6">
                <Card title={page === 'notifications' ? 'Sistema de Alertas' : `Prontuário de ${selectedPatient.name.split(' ')[0]}`}>
                    {/* Navegação Secundária para o Prontuário */}
                    <div className="flex justify-between items-center mb-6 border-b pb-4 overflow-x-auto">
                        <div className='flex space-x-3'>
                            <button 
                                onClick={() => setPage('notifications')}
                                className={`px-4 py-2 rounded-full font-medium text-sm transition-colors ${page === 'notifications' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                <Bell size={16} className="inline mr-1" /> Notificações 
                                {alertsCount > 0 && (
                                    <span className="ml-1 px-1.5 py-0.5 text-xs font-bold bg-white text-red-600 rounded-full">
                                        {alertsCount}
                                    </span>
                                )}
                            </button>
                            
                            <button 
                                onClick={() => setPage('symptoms')}
                                className={`px-4 py-2 rounded-full font-medium text-sm transition-colors ${page === 'symptoms' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                <Heart size={16} className="inline mr-1" /> Sintomas
                            </button>
                            <button 
                                onClick={() => setPage('reports')}
                                className={`px-4 py-2 rounded-full font-medium text-sm transition-colors ${page === 'reports' ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                <FileText size={16} className="inline mr-1" /> Laudos/Receitas
                            </button>
                            <button 
                                onClick={() => setPage('appointments')}
                                className={`px-4 py-2 rounded-full font-medium text-sm transition-colors ${page === 'appointments' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                <Calendar size={16} className="inline mr-1" /> Agendamentos
                            </button>
                        </div>
                        
                        {page !== 'notifications' && (
                            <button 
                                onClick={() => setIsPrescriptionModalOpen(true)}
                                className="flex items-center bg-green-500 text-white px-4 py-2 rounded-full font-bold text-sm shadow-md hover:bg-green-600 transition-colors ml-4 whitespace-nowrap"
                            >
                                <Plus size={16} className="mr-1" /> Nova Receita
                            </button>
                        )}
                    </div>
                    
                    {renderPatientRecords}
                </Card>
            </div>
            
            {isPrescriptionModalOpen && (
                <PrescriptionCreator 
                    targetUserId={selectedPatientId} 
                    db={db} 
                    onClose={() => setIsPrescriptionModalOpen(false)} 
                />
            )}
        </div>
    );
};


export default DoctorApp;