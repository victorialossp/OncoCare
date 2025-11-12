
import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, Timestamp } from 'firebase/firestore';
import { FileText, BookOpen, Clock } from 'lucide-react'; 

import { MOCK_PATIENTS } from '../../constants/data';
import { auth, appId } from '../../firebase/firebaseConfig';
import Card from '../common/Card';
import Modal from "../common/Modal";


function FormalizedRecipe({ report }) {
    // Lógica para separar a prescrição por linhas
    const prescricao = report.details.split('\n').filter(line => line.trim() !== '');

    // JSX
    return (
        <div className="border-4 border-dashed border-red-300 p-4 rounded-xl bg-red-50/50">
            {/* Cabeçalho da Clínica/Hospital */}
            <div className="text-center mb-4 border-b pb-3 border-red-200">
                <h4 className="text-lg font-extrabold text-red-700">Hospital Oncológico Modelo</h4>
                <p className="text-sm text-gray-600">Telemedicina - Receita Eletrônica Certificada</p>
                <p className="text-xs text-gray-500">Validade: 30 dias a partir da emissão</p>
            </div>

            {/* Dados do Paciente */}
            <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
                <p className="text-sm font-semibold text-gray-800">Paciente: Ana Silva (ID 1234)</p>
                <p className="text-xs text-gray-600">Nascimento: **/**/****</p>
            </div>

            {/* Corpo da Prescrição */}
            <div className="mb-6 space-y-3">
                <h5 className="font-bold text-md text-red-600 border-b-2 border-red-100 pb-1">{report.title}</h5>
                {prescricao.map((item, index) => (
                    <p key={index} className="text-sm text-gray-700 font-medium whitespace-pre-wrap">
                        {item}
                    </p>
                ))}
            </div>

            {/* Informações Médicas e Validação */}
            <div className="text-xs text-center border-t pt-3 border-red-200">
                <p className="font-bold text-gray-800">Dr(a). Logado(a) - CRM/UF: 123456/MG</p>
                <p className="text-gray-600">Data de Emissão: {report.date.toLocaleDateString('pt-BR')}</p>
                
                {/* Simulação de Assinatura Digital / Validação */}
                <div className="mt-3 p-2 bg-red-100 rounded-lg">
                    <p className="font-bold text-red-700 mb-1">Assinatura Eletrônica Válida</p>
                    <p className="text-gray-600">Chave Hash: 40b3c6...9f2a</p>
                    {/* Placeholder para QR Code */}
                    <img 
                        src="https://placehold.co/80x80/f87171/ffffff?text=QR+Code" 
                        alt="QR Code de Validação" 
                        className="mx-auto mt-2 rounded-lg" 
                    />
                </div>
            </div>
        </div>
    );
}


// --- Componente Principal 1: PatientReports ---
export const PatientReports = ({ targetUserId, db }) => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState(null); 

    // MOCK: Adicionar dados iniciais
    useEffect(() => {
      if (!db || !targetUserId || reports.length > 0 || loading === false) return;
      
      const mockReports = [
          { title: "Laudo de Biópsia Oncológica", type: 'Laudo', details: "Carcinoma Ductal Invasivo. Necessária Quimioterapia neoadjuvante.", date: Timestamp.fromDate(new Date('2024-10-01')) },
          { title: "Receita: Ondansetrona", type: 'Receita', details: "Uso oral, 8mg, a cada 8 horas, para náuseas durante o ciclo 3.", date: Timestamp.fromDate(new Date('2024-10-15')) },
          { title: "Resultado de Hemograma (Pós-Ciclo 4)", type: 'Laudo', details: "Leucócitos em 3.500/mm³ (dentro do limite aceitável). Continuar monitoramento.", date: Timestamp.fromDate(new Date('2024-11-05')) },
      ];
      
      if (MOCK_PATIENTS.some(p => p.id === targetUserId) || targetUserId === auth.currentUser.uid) {
           mockReports.forEach(async (report) => {
               await addDoc(collection(db, `artifacts/${appId}/users/${targetUserId}/reports`), report).catch(console.error);
           });
      }
    }, [db, targetUserId, reports.length]);

    // Listener de leitura
    useEffect(() => {
      if (!db || !targetUserId) return;
      const reportsCollectionRef = collection(db, `artifacts/${appId}/users/${targetUserId}/reports`);
      const q = query(reportsCollectionRef, orderBy('date', 'desc'));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
          const reportsList = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data(),
              date: doc.data().date.toDate(),
          }));
          setReports(reportsList);
          setLoading(false);
      }, (error) => {
          console.error("Erro ao buscar laudos:", error);
          setLoading(false);
      });

      return () => unsubscribe();
    }, [db, targetUserId]);

    if (loading) return <Card title="Laudos, Resultados e Receitas">Carregando...</Card>;

    // JSX do PatientReports
    return (
        <Card title="Laudos, Resultados e Receitas">
            {/* JSX DE RENDERIZAÇÃO QUE FALTAVA */}
            {reports.length === 0 ? (
                <p className="text-gray-500 italic">Nenhum documento disponível. (Pode haver erro de permissão do Firestore.)</p>
            ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {reports.map(r => (
                        <div key={r.id} className="p-4 bg-white rounded-xl shadow-md border border-gray-100 flex items-start">
                            <div className={`mr-4 p-2 rounded-full ${r.type === 'Laudo' ? 'bg-teal-100 text-teal-600' : 'bg-red-100 text-red-600'}`}>
                                {r.type === 'Laudo' ? <FileText size={20} /> : <BookOpen size={20} />}
                            </div>
                            <div className="flex-1">
                                <h3 className="text-base font-bold text-gray-800">{r.title}</h3>
                                <p className="text-xs text-gray-500 mb-2">
                                    Data: {r.date.toLocaleDateString('pt-BR')} | Tipo: {r.type}
                                </p>
                                <p className="text-sm text-gray-600 line-clamp-2">{r.details}</p>
                            </div>
                            <button 
                                onClick={() => setSelectedReport(r)} 
                                className="ml-4 text-xs text-teal-500 hover:text-teal-700 font-medium"
                            >
                                Visualizar
                            </button>
                        </div>
                    ))}
                </div>
            )}
            
            {/* Modal de Visualização de Laudo/Receita */}
            {selectedReport && (
                <Modal 
                    title={selectedReport.type === 'Receita' ? 'Receita Médica Eletrônica' : 'Detalhes do Laudo'} 
                    onClose={() => setSelectedReport(null)}
                >
                    {selectedReport.type === 'Receita' ? (
                        <FormalizedRecipe report={selectedReport} />
                    ) : (
                        // JSX DO MODAL DE LAUDO 
                        <>
                            <p className="text-gray-700 font-semibold mb-2">Título: {selectedReport.title}</p>
                            <p className="text-sm text-gray-500 mb-4">Data: {selectedReport.date.toLocaleDateString('pt-BR')}</p>
                            <div className="p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
                                <h4 className="font-bold border-b pb-1 mb-2 text-gray-700">Conteúdo Detalhado:</h4>
                                <p className="text-gray-800 text-sm">{selectedReport.details}</p>
                            </div>
                        </>
                    )}
                </Modal>
            )}
        </Card>
    );
};


// --- Componente Principal 2: Appointments ---
export const Appointments = ({ targetUserId, db }) => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    // MOCK: Adicionar dados iniciais
    useEffect(() => {
      if (!db || !targetUserId || appointments.length > 0 || loading === false) return;
      
      // DADOS MOCKADOS 
      const mockAppointments = [
          { date: Timestamp.fromDate(new Date('2024-11-20T10:00:00')), treatment: 'Quimioterapia - Ciclo 5', status: 'Agendada' },
          { date: Timestamp.fromDate(new Date('2024-12-18T14:30:00')), treatment: 'Quimioterapia - Ciclo 6', status: 'Agendada' },
          { date: Timestamp.fromDate(new Date('2024-10-23T08:00:00')), treatment: 'Consulta de Acompanhamento', status: 'Realizada' },
      ];

      if (MOCK_PATIENTS.some(p => p.id === targetUserId) || targetUserId === auth.currentUser.uid) {
          mockAppointments.forEach(async (appt) => {
              await addDoc(collection(db, `artifacts/${appId}/users/${targetUserId}/appointments`), appt).catch(console.error);
          });
      }
    }, [db, targetUserId, appointments.length]);
    
    // Listener de leitura
    useEffect(() => {
      if (!db || !targetUserId) return;
      const apptCollectionRef = collection(db, `artifacts/${appId}/users/${targetUserId}/appointments`);
      const q = query(apptCollectionRef, orderBy('date', 'asc'));

      // LÓGICA DO LISTENER 
      const unsubscribe = onSnapshot(q, (snapshot) => {
          const apptList = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data(),
              date: doc.data().date.toDate(),
          }));
          setAppointments(apptList);
          setLoading(false);
      }, (error) => {
          console.error("Erro ao buscar agendamentos:", error);
          setLoading(false);
      });

      return () => unsubscribe();
    }, [db, targetUserId]);

    if (loading) return <Card title="Agendamento de Sessões">Carregando...</Card>;

    // JSX do Appointments
    return (
        <Card title="Agendamento de Sessões">
            {/* JSX DE RENDERIZAÇÃO */}
            {appointments.length === 0 ? (
                <p className="text-gray-500 italic">Nenhum agendamento encontrado.</p>
            ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {appointments.map(a => {
                        const isUpcoming = a.date > new Date() && a.status === 'Agendada';
                        const bgColor = isUpcoming ? 'bg-teal-50' : 'bg-gray-50';
                        const textColor = isUpcoming ? 'text-teal-800' : 'text-gray-600';

                        return (
                            <div key={a.id} className={`p-4 rounded-xl shadow-md border ${bgColor}`}>
                                <div className="flex justify-between items-center mb-1">
                                    <span className={`font-semibold ${textColor}`}>
                                        {a.treatment}
                                    </span>
                                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${isUpcoming ? 'bg-yellow-400 text-gray-800' : 'bg-green-200 text-green-800'}`}>
                                        {a.status}
                                    </span>
                                </div>
                                <div className="flex items-center text-sm text-gray-600 mt-1">
                                    <Clock size={16} className="mr-2" />
                                    {a.date.toLocaleDateString('pt-BR')} às {a.date.toLocaleTimeString('pt-BR').substring(0, 5)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            <p className="text-sm text-gray-500 mt-6 pt-4 border-t">
                * Para reagendamentos ou novos agendamentos, entre em contato com a equipe de coordenação.
            </p>
        </Card>
    );
};