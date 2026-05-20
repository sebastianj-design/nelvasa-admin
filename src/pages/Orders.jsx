import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import emailjs from '@emailjs/browser';

// Mis IDs (puedes guardarlos en variables de entorno si quieres)
const EMAILJS_USER_ID = "_xKYOTILT-RFHZZ7Z";
const EMAILJS_SERVICE_ID = "service_uhf30zj";
const EMAILJS_TEMPLATE_ID = "template_6cbnnlw";


// Iconos simples (puedes reemplazar con react-icons)
const IconMinus = () => <span className="font-bold text-lg">−</span>;
const IconPlus = () => <span className="font-bold text-lg">+</span>;
const IconTrash = () => <span className="text-red-500">🗑️</span>;
const IconShoppingBag = () => <span>🛍️</span>;
const IconHistory = () => <span>📋</span>;

function Orders() {
  // Estados principales
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("efectivo");
  const [orders, setOrders] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [activeView, setActiveView] = useState("pos"); // 'pos' o 'history'

  // Estados para el modal de factura
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  // =========================
  // Cargar datos iniciales
  // =========================
  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data.filter(p => p.isActive));
    } catch (error) {
      console.error("Error cargando productos:", error);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders");
      setOrders(res.data);
    } catch (error) {
      console.error("Error cargando pedidos:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  // =========================
  // Funciones del carrito (POS)
  // =========================
  const addToCart = (product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item._id === product._id);
      if (existing) {
        return prevCart.map(item =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prevCart, { ...product, quantity: 1 }];
      }
    });
  };

  const updateQuantity = (id, newQuantity) => {
    if (newQuantity < 1) {
      setCart(prevCart => prevCart.filter(item => item._id !== id));
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item._id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCart(prevCart => prevCart.filter(item => item._id !== id));
  };

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // =========================
  // Confirmar venta POS
  // =========================
  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Carrito vacío");
    try {
      await api.post("/orders/store", {
        items: cart.map(item => ({
          productId: item._id,
          quantity: item.quantity
        })),
        paymentMethod
      });
      alert("Venta registrada correctamente");
      setCart([]);
      fetchProducts(); // actualizar stock
      fetchOrders();   // actualizar historial
    } catch (error) {
      alert(error.response?.data?.message || "Error en la venta");
    }
  };

  // =========================
  // Cambiar estado de pedido
  // =========================
  const changeStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      fetchOrders();
    } catch (error) {
      alert("Error cambiando estado");
    }
  };

  // =========================
  // Confirmacion de email
  // =========================

  const sendConfirmationEmail = async (order) => {
    if (order.orderType !== "online") {
      alert("Solo se pueden enviar correos para pedidos online");
      return;
    }

    if (!order.customerEmail) {
      alert("El cliente no tiene correo electrónico registrado");
      return;
    }

    // Preparar los datos para la plantilla
    const templateParams = {
      customer_name: order.customerName || "Cliente",
      order_id: order._id.slice(-6), // últimos 6 dígitos
      order_total: order.totalAmount,
      delivery_address: order.address,
      delivery_date: order.deliveryDate
        ? new Date(order.deliveryDate).toLocaleDateString()
        : "No especificada",
      customer_email: order.customerEmail,
    };

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams,
        EMAILJS_USER_ID
      );
      alert("Correo de confirmación enviado al cliente");
    } catch (error) {
      console.error("Error al enviar correo:", error);
      alert("No se pudo enviar el correo. Revisa la consola.");
    }
  };

  // =========================
  // Filtrar pedidos por tipo
  // =========================
  const filteredOrders = filterType === "all"
    ? orders
    : orders.filter(o => o.orderType === filterType);

  // =========================
  // Abrir modal de factura
  // =========================
  const viewInvoice = (order) => {
    setSelectedOrder(order);
    setShowInvoiceModal(true);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      {/* Área principal con scroll */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">

        {/* Tabs de navegación */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveView("pos")}
              className={`py-2 px-1 inline-flex items-center gap-2 border-b-2 font-medium text-sm ${
                activeView === "pos"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <IconShoppingBag /> Punto de Venta
            </button>
            <button
              onClick={() => setActiveView("history")}
              className={`py-2 px-1 inline-flex items-center gap-2 border-b-2 font-medium text-sm ${
                activeView === "history"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <IconHistory /> Historial de Pedidos
            </button>
          </nav>
        </div>

        {/* Vista: Punto de Venta */}
        {activeView === "pos" && (
          <div className="space-y-6">
            {/* Buscador de productos */}
            <input
              type="text"
              placeholder="Buscar producto por nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />

            {/* Grid de productos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {products
                .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
                .map(product => (
                  <div
                    key={product._id}
                    onClick={() => addToCart(product)}
                    className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-4 cursor-pointer border border-gray-100 flex flex-col"
                  >
                    {/* Placeholder visual del producto */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 h-24 rounded-lg mb-3 flex items-center justify-center text-indigo-300 text-4xl font-bold">
                      {product.name.charAt(0).toUpperCase()}
                    </div>
                    <h4 className="font-semibold text-gray-800 truncate">{product.name}</h4>
                    <p className="text-lg font-bold text-gray-900 mt-1">${product.price}</p>
                    <p className={`text-sm mt-1 ${
                      product.stock > 10 ? 'text-green-600' : (product.stock > 0 ? 'text-orange-500' : 'text-red-600')
                    }`}>
                      Stock: {product.stock} {product.stock === 0 && '(Agotado)'}
                    </p>
                  </div>
                ))}
            </div>

            {/* Carrito de compras */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Pedido Actual</h3>

              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">El carrito está vacío. Agrega productos.</p>
              ) : (
                <>
                  {/* Items del carrito */}
                  <div className="space-y-3 mb-4">
                    {cart.map(item => (
                      <div key={item._id} className="flex items-center justify-between gap-2 bg-gray-50 p-2 rounded-lg">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-800 truncate">{item.name}</p>
                          <p className="text-sm text-gray-500">${item.price} c/u</p>
                        </div>

                        {/* Control de cantidad inline */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); updateQuantity(item._id, item.quantity - 1); }}
                            className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                          >
                            <IconMinus />
                          </button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <button
                            onClick={(e) => { e.stopPropagation(); updateQuantity(item._id, item.quantity + 1); }}
                            className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                          >
                            <IconPlus />
                          </button>
                        </div>

                        {/* Precio total y botón eliminar */}
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-gray-900 w-16 text-right">
                            ${item.price * item.quantity}
                          </span>
                          <button
                            onClick={(e) => { e.stopPropagation(); removeFromCart(item._id); }}
                            className="text-gray-400 hover:text-red-500"
                          >
                            <IconTrash />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totales y pago */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center text-xl font-bold text-gray-900 mb-4">
                      <span>Total:</span>
                      <span>${total}</span>
                    </div>

                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg mb-3 bg-white"
                    >
                      <option value="efectivo">💵 Efectivo</option>
                      <option value="tarjeta">💳 Tarjeta</option>
                      <option value="transferencia">🏦 Transferencia</option>
                    </select>

                    <button
                      onClick={handleCheckout}
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-4 rounded-lg shadow-md transition duration-200"
                    >
                      Confirmar Venta
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Vista: Historial de Pedidos */}
        {activeView === "history" && (
          <div className="space-y-6">
            {/* Filtro por tipo */}
            <div className="flex items-center gap-4">
              <label htmlFor="filterType" className="font-medium text-gray-700">Filtrar por:</label>
              <select
                id="filterType"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="p-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Todos los pedidos</option>
                <option value="online">Online</option>
                <option value="store">Tienda</option>
              </select>
            </div>

            {/* Lista de pedidos */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No hay pedidos para mostrar.</p>
              ) : (
                filteredOrders.map(order => (
                  <div key={order._id} className="bg-white rounded-xl shadow-md p-5 border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
                    {/* Cabecera del pedido */}
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                      <div>
                        <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                          {order.orderType === 'online' ? '🛒 Online' : '🏬 Tienda'}
                        </span>
                        <span className="ml-2 text-sm text-gray-500">ID: {order._id.slice(-6)}</span>
                      </div>
                      <div className="text-lg font-bold text-gray-900">${order.totalAmount}</div>
                    </div>

                    {/* Detalles rápidos */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm text-gray-600 mb-4">
                      <div><span className="font-medium">Fecha:</span> {new Date(order.createdAt).toLocaleDateString()}</div>
                      <div><span className="font-medium">Pago:</span> {order.paymentMethod || 'N/A'}</div>
                      <div className="col-span-2"><span className="font-medium">Items:</span> {order.items?.length || 0} producto(s)</div>
                    </div>

                    {/* NUEVO: Dirección y fecha de entrega para pedidos online */}
                    {order.orderType === "online" && (
                      <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm text-gray-700 space-y-2">
                        <div className="flex items-start gap-2">
                          <span className="font-medium">👤 Cliente:</span>
                          <span>{order.customerName || 'No especificado'}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="font-medium">📞 Teléfono:</span>
                          <span>{order.phone || 'No especificado'}</span>
                        </div>
                        {order.customerEmail && (
                          <div className="flex items-start gap-2">
                            <span className="font-medium">📧 Email:</span>
                            <span>{order.customerEmail}</span>
                          </div>
                        )}
                        <div className="flex items-start gap-2">
                          <span className="font-medium">📍 Dirección:</span>
                          <span>{order.address || 'No especificada'}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="font-medium">📅 Entrega:</span>
                          <span>
                            {order.deliveryDate
                              ? new Date(order.deliveryDate).toLocaleDateString()
                              : 'No especificada'}
                          </span>
                        </div>
                        {order.deliveryInstructions && (
                          <div className="flex items-start gap-2">
                            <span className="font-medium">📝 Instrucciones:</span>
                            <span>{order.deliveryInstructions}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Resumen de productos y acciones */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="text-sm text-gray-600">
                        {order.items?.slice(0, 2).map(item => (
                          <span key={item._id} className="mr-3">• {item.name} x{item.quantity}</span>
                        ))}
                        {order.items?.length > 2 && <span>... y {order.items.length - 2} más</span>}
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          value={order.status}
                          onChange={(e) => changeStatus(order._id, e.target.value)}
                          className="p-2 border border-gray-300 rounded-lg text-sm bg-white"
                        >
                          <option value="pendiente">⏳ Pendiente</option>
                          <option value="pagado">✅ Confirmado</option>
                          <option value="enviado">📦 Enviado</option>
                          <option value="entregado">🎉 Entregado</option>
                          <option value="cancelado">❌ Cancelado</option>
                        </select>

                        {/* Botón de enviar correo - solo para pedidos online con email */}
                        {order.orderType === "online" && order.customerEmail && (
                          <button
                            onClick={() => sendConfirmationEmail(order)}
                            className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm font-medium flex items-center gap-1"
                          >
                            ✉️ Confirmar
                          </button>
                        )}

  <button
    onClick={() => viewInvoice(order)}
    className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm font-medium flex items-center gap-1"
  >
    🧾 Ver Factura
  </button>
</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de factura */}
      {showInvoiceModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Cabecera con botón cerrar */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Factura</h2>
                <button
                  onClick={() => setShowInvoiceModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                >
                  &times;
                </button>
              </div>

              {/* Información general */}
              <div className="border-b pb-4 mb-4">
                <p><span className="font-semibold">Pedido ID:</span> {selectedOrder._id}</p>
                <p><span className="font-semibold">Fecha:</span> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                <p><span className="font-semibold">Tipo:</span> {selectedOrder.orderType === 'online' ? '🛒 Online' : '🏬 Tienda'}</p>
                <p><span className="font-semibold">Método de pago:</span> {selectedOrder.paymentMethod || 'N/A'}</p>
                <p><span className="font-semibold">Estado:</span> {selectedOrder.status}</p>
              </div>

              {/* NUEVO: Detalles de entrega solo para pedidos online */}
              {selectedOrder.orderType === "online" && (
                <div className="bg-gray-50 p-3 rounded-lg mb-4 space-y-2">
                  <h3 className="font-semibold text-md mb-2">Detalles del cliente</h3>
                  <p><span className="font-medium">👤 Nombre:</span> {selectedOrder.customerName || 'No especificado'}</p>
                  <p><span className="font-medium">📞 Teléfono:</span> {selectedOrder.phone || 'No especificado'}</p>
                  {selectedOrder.customerEmail && <p><span className="font-medium">📧 Email:</span> {selectedOrder.customerEmail}</p>}
                  <p><span className="font-medium">📍 Dirección:</span> {selectedOrder.address || 'No especificada'}</p>
                  <p><span className="font-medium">📅 Fecha de entrega:</span> {
                    selectedOrder.deliveryDate
                      ? new Date(selectedOrder.deliveryDate).toLocaleDateString()
                      : 'No especificada'
                  }</p>
                  {selectedOrder.deliveryInstructions && (
                    <p><span className="font-medium">📝 Instrucciones:</span> {selectedOrder.deliveryInstructions}</p>
                  )}
                </div>
              )}

              {/* Lista de productos */}
              <h3 className="font-semibold text-lg mb-2">Productos</h3>
              <div className="space-y-2 mb-4">
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <div>
                        <p className="font-medium">{item.name || 'Producto'}</p>
                        <p className="text-sm text-gray-600">Cantidad: {item.quantity} x ${item.price}</p>
                      </div>
                      <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">No hay productos en esta orden.</p>
                )}
              </div>

              {/* Total */}
              <div className="border-t pt-4 flex justify-between items-center text-xl font-bold">
                <span>Total:</span>
                <span>${selectedOrder.totalAmount?.toFixed(2) || '0.00'}</span>
              </div>

              {/* Botones de acción */}
              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => window.print()}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg"
                >
                  Imprimir
                </button>
                <button
                  onClick={() => setShowInvoiceModal(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;