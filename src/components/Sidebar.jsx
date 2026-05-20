import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const location = useLocation();

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: "📊" },
    { path: "/products", label: "Productos", icon: "🛒" },
    { path: "/orders", label: "Pedidos", icon: "📦" },
    { path: "/suppliers", label: "Proveedores", icon: "🏭" }, // ✅ NUEVO
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white h-screen p-6 shadow-xl flex flex-col justify-between">
      
      {/* 🔝 Parte superior */}
      <div>
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <span className="text-3xl">🏪</span>
          <h2 className="text-2xl font-bold">Nelvasa Admin</h2>
        </div>

        {/* Navegación */}
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg scale-[1.02]"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}
              >
                <span className="text-xl">{item.icon}</span>

                <span className="font-medium">{item.label}</span>

                {isActive && (
                  <span className="ml-auto w-2 h-2 bg-white rounded-full"></span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* 🔻 Parte inferior */}
      <div>
        <div className="border-t border-gray-700 pt-4">
          <p className="text-xs text-gray-400 text-center">
            Versión 1.0.0
          </p>
        </div>
      </div>

    </div>
  );
};

export default Sidebar;