// Usado tanto pelo Paciente quanto pelo Médico 

import { GUIDELINES } from '../../constants/data';
import Card from '../common/Card';

const Guidelines = () => (
    <Card title="Orientações de Tratamento (Pós/Pré Sessão)">
        <div className="space-y-6 max-h-96 overflow-y-auto pr-2">
            {GUIDELINES.map((g, index) => (
                <div key={index} className="p-4 bg-white rounded-xl shadow-md border border-gray-100">
                    <h3 className="text-base font-bold text-teal-600 mb-2">{g.title}</h3>
                    <p className="text-sm text-gray-600">{g.content}</p>
                </div>
            ))}
        </div>
    </Card>
);

export default Guidelines;