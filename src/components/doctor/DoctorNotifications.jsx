
import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import { SEVERITY_ALERT_THRESHOLD } from '../../constants/data';
import { appId } from '../../firebase/firebaseConfig';
import Card from '../common/Card';

const DoctorNotifications = ({ db, targetUserIds, setAlertsCount }) => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      if (!db || targetUserIds.length === 0) {
        setLoading(false);
        return;
      }

      const unsubscribes = [];
      let currentAlertsMap = new Map();
      let completedFetches = 0;
      
      targetUserIds.forEach(patient => {
        const symptomsCollectionRef = collection(db, `artifacts/${appId}/users/${patient.id}/symptoms`);
        const q = query(symptomsCollectionRef, orderBy('date', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const patientAlerts = snapshot.docs.map(doc => ({
                id: doc.id,
                patientName: patient.name,
                patientId: patient.id,
                ...doc.data(),
                date: doc.data().date.toDate(),
            })).filter(s => s.severity >= SEVERITY_ALERT_THRESHOLD);
            
            currentAlertsMap.set(patient.id, patientAlerts);
            
            let allAlerts = [];
            currentAlertsMap.forEach(alertsArray => {
                allAlerts = allAlerts.concat(alertsArray);
            });
            
            allAlerts.sort((a, b) => b.date - a.date); // Mais recentes primeiro

            setAlerts(allAlerts);
            setAlertsCount(allAlerts.length); // Atualiza contador no Dashboard

            if (completedFetches < targetUserIds.length) {
                completedFetches++;
            }

            if (completedFetches === targetUserIds.length) {
                setLoading(false);
            }

        }, (error) => {
            console.error(`Erro ao buscar alertas do paciente ${patient.name}:`, error);
            if (completedFetches < targetUserIds.length) {
                completedFetches++;
            }
            if (completedFetches === targetUserIds.length) {
                setLoading(false);
            }
        });
        unsubscribes.push(unsubscribe);
      });

      return () => unsubscribes.forEach(unsub => unsub());
    }, [db, targetUserIds, setAlertsCount]); 

    if (loading) return <Card title="Notificações de Alto Risco">Carregando alertas...</Card>;

    return (
        <Card title="Notificações de Alto Risco" className="col-span-1 lg:col-span-2">
            <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">
                {alerts.length} Alerta(s) de Severidade ≥ 4
            </h3>
            
            {alerts.length === 0 ? (
                <p className="text-gray-500 italic p-4 bg-green-50 rounded-xl flex items-center">
                    <CheckCircle size={20} className="mr-3 text-green-600" />
                    Nenhum sintoma de alto risco registrado recentemente em toda a coorte de pacientes.
                </p>
            ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {alerts.map(a => (
                        <div key={a.id} className="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg shadow-sm">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-bold text-red-800 flex items-center">
                                    <AlertTriangle size={18} className="mr-2" />
                                    {a.patientName.split(' ')[0]} - NOVO ALERTA
                                </span>
                                <span className={`px-2 py-0.5 text-xs font-bold rounded-full bg-red-300 text-red-900`}>
                                    Severidade {a.severity}
                                </span>
                            </div>
                            <p className="text-sm text-gray-800 mb-1">
                                <span className="font-medium">Descrição:</span> {a.description}
                            </p>
                            <p className="text-xs text-gray-500">
                                Registrado em: {a.date.toLocaleDateString('pt-BR')} às {a.date.toLocaleTimeString('pt-BR').substring(0, 5)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};

export default DoctorNotifications;