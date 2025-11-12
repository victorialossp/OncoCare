
const SidebarItem = ({ icon: Icon, title, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center p-3 rounded-xl transition-colors duration-200 ${
      isActive
        ? 'bg-teal-500 text-white shadow-lg'
        : 'text-gray-600 hover:bg-gray-100'
    }`}
  >
    <Icon size={20} className="mr-3" />
    <span className="font-medium text-sm">{title}</span>
  </button>
);

export default SidebarItem;