import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar"; // Asegúrate de que la ruta sea correcta

// Iconos simples (puedes reemplazar con react-icons)
const IconEdit = () => <span>✏️</span>;
const IconDelete = () => <span>🗑️</span>;
const IconToggle = () => <span>🔄</span>;
const IconAdd = () => <span>➕</span>;
const IconClose = () => <span>❌</span>;


function Products() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("todas");
  const [statusFilter, setStatusFilter] = useState("todos"); // "todos", "activos", "inactivos"
  const [suppliers, setSuppliers] = useState([]);
  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    purchasePrice: "",
    stock: "",
    category: "",
    image: "",
    productCode: "", // 🔥 ESTE FALTABA
    batchNumber: "",
    supplier: ""
  });

  // Confirmación de eliminación
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Obtener productos
  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data);
      setFilteredProducts(res.data);
    } catch (error) {
      console.error("Error cargando productos", error.response?.data);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await api.get("/suppliers");
      setSuppliers(res.data);
    } catch (error) {
      console.error("Error cargando proveedores", error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchSuppliers()
  }, []);

  // Filtrar productos cuando cambian los filtros o la lista
  useEffect(() => {
    let filtered = products;

    // Búsqueda por nombre
    if (search) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filtro por categoría
    if (categoryFilter !== "todas") {
      filtered = filtered.filter(p => p.category === categoryFilter);
    }

    // Filtro por estado
    if (statusFilter === "activos") {
      filtered = filtered.filter(p => p.isActive);
    } else if (statusFilter === "inactivos") {
      filtered = filtered.filter(p => !p.isActive);
    }

    setFilteredProducts(filtered);
  }, [search, categoryFilter, statusFilter, products]);

  // Obtener categorías únicas para el filtro
  const categories = ["todas", ...new Set(products.map(p => p.category).filter(Boolean))];

  // Manejar cambios en el formulario
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Abrir modal para crear nuevo producto
  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      purchasePrice: "",
      stock: "",
      category: "",
      image: "",
      productCode: "",
      batchNumber: "",
      supplier: ""
    });
    setShowModal(true);
  };

  // Abrir modal para editar
  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      ...product,
      supplier: product.supplier?._id || ""
    });
    setShowModal(true);
  };

  // Cerrar modal
  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  // Guardar producto (crear o actualizar)
  const handleSubmit = async (e) => {
  e.preventDefault();

  // 🔍 DEBUG (MUY IMPORTANTE)
  console.log("FORM DATA:", formData);

  if (
    !formData.name ||
    !formData.price ||
    !formData.stock ||
    !formData.productCode ||
    !formData.purchasePrice
  ) {
    alert("Faltan campos obligatorios");
    return;
  }

  try {
    const dataToSend = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
      purchasePrice: Number(formData.purchasePrice),
    };

    console.log("ENVIANDO:", dataToSend);

    if (editingProduct) {
      await api.put(`/products/${editingProduct._id}`, dataToSend);
    } else {
      await api.post("/products", dataToSend);
    }

    closeModal();
    fetchProducts();

  } catch (error) {
    console.error("ERROR COMPLETO:", error.response?.data);
    alert(error.response?.data?.message || "Error al guardar");
  }
};

  // Activar / Desactivar producto
  const handleToggle = async (product) => {
    try {
      await api.put(`/products/${product._id}`, {
        ...product,
        isActive: !product.isActive
      });
      fetchProducts();
    } catch (error) {
      console.error("Error cambiando estado", error.response?.data);
    }
  };

  // Eliminar producto
  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      setDeleteConfirm(null);
      fetchProducts();
    } catch (error) {
      console.error("Error eliminando producto", error.response?.data);
      alert("Error al eliminar el producto");
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        {/* Cabecera con título y botón crear */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Gestión de Productos</h2>
          <button
            onClick={openCreateModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition"
          >
            <IconAdd /> Nuevo Producto
          </button>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-white p-4 rounded-xl shadow-md mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Buscar por nombre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === "todas" ? "Todas las categorías" : cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
          >
            <option value="todos">Todos los estados</option>
            <option value="activos">Activos</option>
            <option value="inactivos">Inactivos</option>
          </select>

          <div className="text-sm text-gray-600 flex items-center">
            {filteredProducts.length} producto(s) encontrado(s)
          </div>
        </div>

        {/* Grid de productos */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-md text-center text-gray-500">
            No hay productos que coincidan con los filtros.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <div
                key={product._id}
                className={`bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition ${
                  !product.isActive ? "opacity-70" : ""
                }`}
              >
                {/* Imagen o placeholder */}
                <div className="h-40 bg-gradient-to-br from-blue-100 to-indigo-200 flex items-center justify-center text-indigo-400 text-5xl font-bold">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    product.name.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="p-4 space-y-1">

                  <h3 className="font-bold text-lg text-gray-800 truncate">
                    {product.name}
                  </h3>

                  <p className="text-sm text-gray-600">
                    {product.description || "Sin descripción"}
                  </p>

                  {/* 💰 Precios */}
                  <p className="text-sm text-gray-700">
                    💵 Venta: <span className="font-semibold">${product.price}</span>
                  </p>

                  <p className="text-sm text-gray-700">
                    🏷 Compra: <span className="font-semibold">${product.purchasePrice}</span>
                  </p>

                  {/* 📦 Stock */}
                  <p className="text-sm">
                    📦 Stock:
                    <span className="font-semibold ml-1">
                      {product.stock}
                    </span>
                  </p>

                  {/* 📂 Categoría */}
                  <p className="text-xs text-gray-500">
                    📂 {product.category || "Sin categoría"}
                  </p>

                  {/* 🏷 Código */}
                  <p className="text-xs text-gray-500">
                    🔖 Código: {product.productCode}
                  </p>

                  {/* 📦 Lote */}
                  <p className="text-xs text-gray-500">
                    🧾 Lote: {product.batchNumber || "N/A"}
                  </p>

                  {/* 🏭 Proveedor */}
                  <p className="text-xs text-gray-500">
                    🏭 Proveedor: {product.supplier?.name || "N/A"}
                  </p>

                  {/* 🟢 Estado */}
                  <div className="flex justify-between items-center mt-2">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${product.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                      }`}>
                      {product.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  {/* ⚙️ Acciones */}
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      onClick={() => openEditModal(product)}
                      className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                    >
                      ✏️
                    </button>

                    <button
                      onClick={() => handleToggle(product)}
                      className="p-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200"
                    >
                      🔄
                    </button>

                    <button
                      onClick={() => setDeleteConfirm(product)}
                      className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                    >
                      🗑️
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal para crear/editar producto */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-gray-800">
                    {editingProduct ? "Editar Producto" : "Nuevo Producto"}
                  </h3>
                  <button
                    onClick={closeModal}
                    className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                  >
                    &times;
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Nombre *"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <input
                    type="number"
                    name="purchasePrice"
                    placeholder="Precio de compra *"
                    value={formData.purchasePrice}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-2"
                    required
                  />

                  <input
                    type="text"
                    name="productCode"
                    placeholder="Código de producto *"
                    value={formData.productCode}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                    required
                  />

                  <input
                    type="text"
                    name="batchNumber"
                    placeholder="Número de lote"
                    value={formData.batchNumber}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-2"
                  />

                  <select
                    name="supplier"
                    value={formData.supplier}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="">Seleccionar proveedor</option>

                    {suppliers.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>



                  <textarea
                    name="description"
                    placeholder="Descripción"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      name="price"
                      placeholder="Precio *"
                      value={formData.price}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                      required
                      min="0"
                      step="0.01"
                    />
                    <input
                      type="number"
                      name="stock"
                      placeholder="Stock *"
                      value={formData.stock}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                      required
                      min="0"
                    />
                  </div>

                  <input
                    type="text"
                    name="category"
                    placeholder="Categoría"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />

                  <input
                    type="url"
                    name="image"
                    placeholder="URL de la imagen"
                    value={formData.image}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="flex justify-end gap-2 pt-4">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      {editingProduct ? "Actualizar" : "Crear"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Modal de confirmación para eliminar */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Confirmar eliminación</h3>
              <p className="text-gray-600 mb-6">
                ¿Estás seguro de que deseas eliminar el producto <strong>{deleteConfirm.name}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm._id)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;