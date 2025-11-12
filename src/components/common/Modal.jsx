

import { X } from 'lucide-react';

const Modal = ({ title, children, onClose }) => (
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

export default Modal;