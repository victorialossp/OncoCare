
import React, { useState } from 'react';
import { collection, setDoc, doc, Timestamp } from 'firebase/firestore';
import { Clock, Pill } from 'lucide-react';
import { auth, appId } from '../../firebase/firebaseConfig'; 
import Modal from '../common/Modal';
import CustomAlert from '../common/CustomAlert';

const PrescriptionCreator = ({ targetUserId, db, onClose }) => {
    const [medication, setMedication] = useState('');
    const [dosage, setDosage] = useState('');
    const [instructions, setInstructions] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');

    const handleSubmit = async () => {
        // Lógica de validação
        if (!medication || !dosage || !instructions) {
            setAlertMessage('Todos os campos são obrigatórios.');
            return;
        }

        setIsSaving(true);
        setAlertMessage(''); // Limpa alertas antigos
        const recipeTitle = `${medication} - ${dosage}`;
        const recipeDetails = `Uso: ${dosage}\nInstruções: ${instructions}`;
        const targetCollectionRef = collection(db, `artifacts/${appId}/users/${targetUserId}/reports`);

        try {
            const newDocRef = doc(targetCollectionRef);
            await setDoc(newDocRef, {
                title: `Receita: ${recipeTitle}`,
                type: 'Receita',
                details: recipeDetails,
                date: Timestamp.now(),
                prescribedBy: auth.currentUser.uid,
            });

            setAlertMessage('Receita emitida e salva com sucesso!');
            setTimeout(onClose, 1500); // Fecha o modal após 1.5s
        
        } catch (error) {
            // Bloco 'catch' 
            console.error("Erro ao emitir receita:", error);
            setAlertMessage(`Erro ao salvar a receita. Verifique as permissões de escrita do Médico no ID ${targetUserId}.`);
        
        } finally {
            setIsSaving(false);
        }
    };

    // JSX do Modal
    return (
        <Modal title="Emitir Nova Receita Eletrônica" onClose={onClose}>
            <CustomAlert 
                message={alertMessage} 
                type={alertMessage.includes('Erro') ? 'error' : 'success'} 
                onClose={() => setAlertMessage('')} 
            />
            <div className="space-y-4">
                <input
                    type="text"
                    placeholder="Nome da Medicação (Ex: Ondansetrona)"
                    value={medication}
                    onChange={(e) => setMedication(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                    type="text"
                    placeholder="Dosagem (Ex: 8mg, uso oral)"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
                <textarea
                    placeholder="Instruções de Uso (Ex: A cada 8 horas por 5 dias.)"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    rows="4"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                    onClick={handleSubmit}
                    disabled={isSaving}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-lg disabled:bg-gray-400 flex items-center justify-center"
                >
                    {isSaving ? (
                        <>
                            <Clock size={18} className="animate-spin mr-2" />
                            Emitindo...
                        </>
                    ) : (
                        <>
                            <Pill size={20} className="mr-2" />
                            Confirmar e Emitir Receita
                        </>
                    )}
                </button>
                <p className="text-xs text-gray-500 mt-2">* Em ambiente real, a emissão exige Certificado Digital ICP-Brasil.</p>
            </div>
        </Modal>
    );
};

export default PrescriptionCreator;