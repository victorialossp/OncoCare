
import { CheckCircle, AlertTriangle, X } from 'lucide-react';

const CustomAlert = ({ message, type = 'success', onClose }) => {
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

export default CustomAlert;