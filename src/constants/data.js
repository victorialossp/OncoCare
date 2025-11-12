// --- DADOS MOCKADOS E CONSTANTES DE NEGÓCIO ---

export const SEVERITY_ALERT_THRESHOLD = 4; // Sintoma Forte ou Intolerável

export const MOCK_PATIENTS = [
    { id: "patient-1234", name: "Ana Silva (ID 1234)", treatment: "Quimioterapia" },
    { id: "patient-5678", name: "João Santos (ID 5678)", treatment: "Radioterapia" },
    { id: "patient-9012", name: "Maria Oliveira (ID 9012)", treatment: "Acompanhamento" },
];

export const MOCK_CREDENTIALS = [
    { username: "doutor@onco.br", password: "123", role: "doctor", targetUserId: null },
    { username: "ana.silva", password: "123", role: "patient", targetUserId: MOCK_PATIENTS[0].id }, 
    { username: "joao.santos", password: "123", role: "patient", targetUserId: MOCK_PATIENTS[1].id },
];

export const GUIDELINES = [
    { title: "Pré-Quimioterapia: Preparação", content: "Mantenha-se hidratado, faça uma refeição leve e durma bem na noite anterior. Comunique à equipe qualquer sintoma diferente." },
    { title: "Pós-Quimioterapia: Cuidados Essenciais", content: "Monitore a febre. Evite contato com pessoas gripadas. Mantenha a higiene bucal rigorosa para prevenir infecções. O repouso é fundamental." },
    { title: "Radioterapia: Orientações para a Pele", content: "Use roupas de algodão macias. Evite sabonetes perfumados ou loções na área tratada, a menos que sejam recomendadas pelo médico. Proteja-se do sol." },
    { title: "Manejo da Náusea", content: "Coma pequenas porções ao longo do dia. Evite alimentos muito gordurosos ou picantes. Gengibre pode ajudar. Se persistir, use a medicação prescrita." }
];

export const SymptomSeverity = [
    { value: 1, label: 'Leve', color: 'bg-green-100 text-green-700', emoji: '😊' },
    { value: 2, label: 'Moderado', color: 'bg-yellow-100 text-yellow-700', emoji: '😐' },
    { value: 3, label: 'Incômodo', color: 'bg-orange-100 text-orange-700', emoji: '😟' },
    { value: 4, label: 'Forte', color: 'bg-red-100 text-red-700', emoji: '😩' },
    { value: 5, label: 'Intolerável', color: 'bg-purple-100 text-purple-700', emoji: '😫' },
];

export const SYMPTOM_TAGS = [
    { label: 'Náusea', icon: '🤢' },
    { label: 'Fadiga/Cansaço', icon: '😴' },
    { label: 'Dor Localizada', icon: '🤕' },
    { label: 'Dor de Cabeça', icon: '🤯' },
    { label: 'Febre (≥ 37.8°C)', icon: '🌡️' },
    { label: 'Vômito', icon: '🤮' },
    { label: 'Diarreia', icon: '🚽' },
    { label: 'Falta de Ar', icon: '💨' },
];