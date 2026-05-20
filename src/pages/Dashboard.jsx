import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

// Iconos simples (puedes reemplazar con react-icons)
const IconTotalSales = () => <span className="text-2xl">💰</span>;
const IconOrders = () => <span className="text-2xl">📦</span>;
const IconTodaySales = () => <span className="text-2xl">📅</span>;
const IconAvgOrder = () => <span className="text-2xl">📊</span>;

function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [totalSales, setTotalSales] = useState(0);
  const [todaySales, setTodaySales] = useState(0);
  const [avgOrder, setAvgOrder] = useState(0);
  const [salesByDay, setSalesByDay] = useState([]); // [{day, total}]

  // Obtener pedidos
  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders");
      const ordersData = res.data;
      setOrders(ordersData);

      // Total ventas
      const total = ordersData.reduce((acc, order) => acc + order.totalAmount, 0);
      setTotalSales(total);

      // Ventas del día
      const today = new Date().toDateString();
      const todayTotal = ordersData
        .filter(order => new Date(order.createdAt).toDateString() === today)
        .reduce((acc, order) => acc + order.totalAmount, 0);
      setTodaySales(todayTotal);

      // Promedio por pedido
      setAvgOrder(ordersData.length ? (total / ordersData.length) : 0);

      // Ventas por día (últimos 7 días)
      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toDateString();
      }).reverse();

      const salesByDayData = last7Days.map(dayStr => {
        const dayTotal = ordersData
          .filter(order => new Date(order.createdAt).toDateString() === dayStr)
          .reduce((acc, order) => acc + order.totalAmount, 0);
        return { day: dayStr.slice(0, 3), fullDay: dayStr, total: dayTotal };
      });
      setSalesByDay(salesByDayData);

    } catch (error) {
      console.log(error);
    }
  };

  // Obtener productos para stock bajo
  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data.filter(p => p.isActive));
    } catch (error) {
      console.error("Error cargando productos", error);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  // Productos con stock bajo (< 5)
  const lowStockProducts = products.filter(p => p.stock < 5).slice(0, 5);

  // Encontrar el máximo de ventas por día para escalar las barras
  const maxDaySales = Math.max(...salesByDay.map(d => d.total), 1);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>

        {/* Métricas principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-full text-blue-600">
              <IconTotalSales />
            </div>
            <div>
              <p className="text-sm text-gray-500">Ventas Totales</p>
              <p className="text-2xl font-bold text-gray-800">${totalSales.toFixed(2)}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-full text-green-600">
              <IconOrders />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pedidos Totales</p>
              <p className="text-2xl font-bold text-gray-800">{orders.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4">
            <div className="bg-yellow-100 p-3 rounded-full text-yellow-600">
              <IconTodaySales />
            </div>
            <div>
              <p className="text-sm text-gray-500">Ventas Hoy</p>
              <p className="text-2xl font-bold text-gray-800">${todaySales.toFixed(2)}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4">
            <div className="bg-purple-100 p-3 rounded-full text-purple-600">
              <IconAvgOrder />
            </div>
            <div>
              <p className="text-sm text-gray-500">Promedio por Pedido</p>
              <p className="text-2xl font-bold text-gray-800">${avgOrder.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Gráfico de ventas por día y stock bajo */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Ventas por día (últimos 7 días) */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-5">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Ventas por Día (últimos 7 días)</h2>
            <div className="space-y-3">
              {salesByDay.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="w-10 text-sm font-medium text-gray-600">{item.day}</span>
                  <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${(item.total / maxDaySales) * 100}%` }}
                    ></div>
                  </div>
                  <span className="w-16 text-right text-sm font-semibold text-gray-700">
                    ${item.total}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Productos con stock bajo */}
          <div className="bg-white rounded-xl shadow-md p-5">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Stock Bajo (menos de 5)</h2>
            {lowStockProducts.length === 0 ? (
              <p className="text-gray-500">No hay productos con stock bajo.</p>
            ) : (
              <div className="space-y-3">
                {lowStockProducts.map(product => (
                  <div key={product._id} className="flex justify-between items-center border-b pb-2 last:border-0">
                    <div>
                      <p className="font-medium text-gray-800">{product.name}</p>
                      <p className="text-sm text-gray-500">Stock: {product.stock}</p>
                    </div>
                    <span className="text-sm font-semibold text-red-600">¡Urgente!</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pedidos recientes */}
        <div className="bg-white rounded-xl shadow-md p-5">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Pedidos Recientes</h2>
          <div className="space-y-3">
            {orders.slice(0, 5).map(order => (
              <div key={order._id} className="flex flex-wrap items-center justify-between border-b pb-3 last:border-0">
                <div className="flex items-center gap-4">
                  <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center text-gray-600 font-bold">
                    #{order._id.slice(-2)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Pedido #{order._id.slice(-6)}</p>
                    <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold text-gray-800">${order.totalAmount}</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    order.status === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                    order.status === 'pagado' ? 'bg-blue-100 text-blue-700' :
                    order.status === 'enviado' ? 'bg-indigo-100 text-indigo-700' :
                    order.status === 'entregado' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <p className="text-gray-500 text-center py-4">No hay pedidos recientes.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;