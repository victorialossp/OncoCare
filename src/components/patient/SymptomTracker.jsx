
import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, Timestamp, setDoc, doc } from 'firebase/firestore';
import { Plus, X } from 'lucide-react';
import { SymptomSeverity, SYMPTOM_TAGS } from '../../constants/data';
import { auth, appId } from '../../firebase/firebaseConfig'; // Importa auth e appId
import Card from '../common/Card';
import CustomAlert from '../common/CustomAlert';
import Modal from '../common/Modal'; 

const SymptomTracker = ({ targetUserId, db, allowRegistration = true }) => {
  const [symptoms, setSymptoms] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSymptomTags, setSelectedSymptomTags] = useState([]); 
  const [newSymptomDesc, setNewSymptomDesc] = useState('');
  const [newSymptomSeverity, setNewSymptomSeverity] = useState(3);
  const [loading, setLoading] = useState(true);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');

  // Listener de leitura em tempo real
  useEffect(() => {
    if (!db || !targetUserId) return;

    const symptomsCollectionRef = collection(db, `artifacts/${appId}/users/${targetUserId}/symptoms`);
    const q = query(symptomsCollectionRef, orderBy('date', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const symptomsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date.toDate(),
      }));
      setSymptoms(symptomsList);
      setLoading(false);
    }, (error) => {
      console.error("Erro ao buscar sintomas:", error);
      setLoading(false); 
    });

    return () => unsubscribe();
  }, [db, targetUserId]);

  const handleTagToggle = (tag) => {
    setSelectedSymptomTags(prev => 
        prev.includes(tag) 
            ? prev.filter(t => t !== tag) 
            : [...prev, tag]
    );
  };

  const handleRegisterSymptom = async () => {
    if (selectedSymptomTags.length === 0) {
      setAlertMessage('Selecione pelo menos um sintoma.');
      setAlertType('error');
      return;
    }
    const tagsString = selectedSymptomTags.join(', ');
    const finalDescription = `[Tags: ${tagsString}] ${newSymptomDesc ? '- ' + newSymptomDesc : ''}`;
    const targetCollectionRef = collection(db, `artifacts/${appId}/users/${targetUserId}/symptoms`);

    try {
      const newDocRef = doc(targetCollectionRef);
      await setDoc(newDocRef, {
        date: Timestamp.now(),
        severity: newSymptomSeverity,
        description: finalDescription,
        tags: selectedSymptomTags,
      });

      setSelectedSymptomTags([]);
      setNewSymptomDesc('');
      setNewSymptomSeverity(3);
      setIsModalOpen(false);
      setAlertMessage('Sintoma registrado com sucesso!');
      setAlertType('success');
    } catch (error) {
      console.error("Erro ao adicionar sintoma:", error);
      console.log(`DEBUG: UID Atual: ${auth?.currentUser?.uid}. Tentando escrever no Target ID: ${targetUserId}`);
      setAlertMessage(`Erro ao registrar sintoma. (Verifique as permissões: ${error.message}.)`);
      setAlertType('error');
    }
  };

  if (loading) return <Card title="Registro de Sintomas">Carregando...</Card>;

  const currentSeverityData = SymptomSeverity.find(s => s.value === newSymptomSeverity) || SymptomSeverity[2];

  // O JSX do SymptomTracker (return ...)
  return (
    <Card title="Registro Diário de Sintomas" className="col-span-1 lg:col-span-2">
      <CustomAlert message={alertMessage} type={alertType} onClose={() => setAlertMessage('')} />
      
      {allowRegistration && (
          <button
              onClick={() => {
                  setSelectedSymptomTags([]);
                  setNewSymptomDesc('');
                  setNewSymptomSeverity(3);
                  setAlertMessage('');
                  setIsModalOpen(true);
              }}
              className="flex items-center justify-center w-full bg-red-500 text-white py-3 rounded-xl hover:bg-red-600 transition-colors shadow-md mb-6"
          >
              <Plus size={20} className="mr-2" />
              Registrar Novo Sintoma
          </button>
      )}

      <h3 className="text-lg font-semibold mb-3 text-gray-700">Histórico ({symptoms.length})</h3>
    

      {symptoms.length === 0 && !alertMessage ? (
          <p className="text-gray-500 italic">Nenhum sintoma registrado ainda. (Pode haver erro de permissão do Firestore.)</p>
      ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {symptoms.map(s => {
                  const severityData = SymptomSeverity.find(sev => sev.value === s.severity) || SymptomSeverity[2];
                  // Renderiza as tags registradas
                  const tagsList = s.tags && s.tags.length > 0 ? s.tags.join(', ') : '';
                  
                  return (
                      <div key={s.id} className="p-3 bg-white rounded-lg shadow-sm border border-gray-100">
                          <div className="flex justify-between items-center mb-1">
                              <span className="text-sm font-semibold text-gray-800">
                                  {s.date.toLocaleDateString('pt-BR')} às {s.date.toLocaleTimeString('pt-BR').substring(0, 5)}
                              </span>
                              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${severityData.color}`}>
                                  {severityData.label} {severityData.emoji}
                              </span>
                          </div>
                          <p className="text-gray-600 text-sm">
                              {s.description.includes('[Tags:') ? s.description : `[Tags: ${tagsList}] - ${s.description}`}
                          </p>
                      </div>
                  );
              })}
          </div>
      )}

      {isModalOpen && (
          <Modal title="Registrar Sintoma" onClose={() => setIsModalOpen(false)}>
              <div className="space-y-4">

                  {/* SELEÇÃO DE TAGS DE SINTOMA */}
                  <label className="block text-sm font-medium text-gray-700">
                      Selecione os Sintomas Principais (Obrigatório):
                  </label>
                  <div className="flex flex-wrap gap-2 mb-4">
                      {SYMPTOM_TAGS.map(tag => {
                          const isSelected = selectedSymptomTags.includes(tag.label);
                          return (
                              <button
                                  key={tag.label}
                                  onClick={() => handleTagToggle(tag.label)}
                                  type="button"
                                  className={`flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${isSelected
                                      ? 'bg-red-500 text-white shadow-md border-red-700'
                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-300'
                                  }`}
                              >
                                  {tag.icon} <span className="ml-1">{tag.label}</span>
                              </button>
                          );
                      })}
                  </div>

                  {/* Visualização Humanizada da Severidade */}
                  <div className="text-center p-4 rounded-xl border-2 border-dashed border-teal-200 bg-teal-50">
                      <p className="text-6xl mb-2 transition-transform duration-300 transform scale-110">{currentSeverityData.emoji}</p>
                      <p className="font-bold text-gray-700">Severidade Selecionada: <span className={`font-extrabold ${currentSeverityData.color.replace(/bg-\w+-100/g, 'text-red-600')}`}>{currentSeverityData.label}</span></p>
                  </div>

                  <label className="block text-sm font-medium text-gray-700">
                      Nível de Severidade (1=Leve, 5=Intolerável):
                  </label>
                  <div className="flex justify-between items-center">
                      {SymptomSeverity.map(sev => (
                          <button
                              key={sev.value}
                              onClick={() => setNewSymptomSeverity(sev.value)}
                              className={`w-1/5 py-2 rounded-lg text-xs font-semibold border-2 transition-all ${newSymptomSeverity === sev.value
                                  ? `${sev.color.replace('100', '300')} border-teal-500 scale-105`
                                  : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'
                                  }`}
                          >
                              {sev.emoji} {sev.value} - {sev.label.split(' ')[0]}
                          </button>
                      ))}
                  </div>

                  <label className="block text-sm font-medium text-gray-700 mt-4">
                      Descrição Detalhada (Opcional):
                  </label>
                  <textarea
                      value={newSymptomDesc}
                      onChange={(e) => setNewSymptomDesc(e.target.value)}
                      rows="4"
                      placeholder="Ex: Tive febre por 4 horas à tarde. A dor de cabeça aliviou com o medicamento."
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
                  />
                  <button
                      onClick={handleRegisterSymptom}
                      className="w-full bg-teal-500 text-white py-3 rounded-xl hover:bg-teal-600 transition-colors shadow-lg"
                  >
                      Confirmar Registro
                  </button>
              </div>
          </Modal>
      )}

      
    </Card>
  );
};

export default SymptomTracker;