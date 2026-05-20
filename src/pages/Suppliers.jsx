import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    phone: "",
    email: "",
    address: "",
    taxId: ""
  });

  const fetchSuppliers = async () => {
    try {
      const res = await api.get("/suppliers");
      setSuppliers(res.data);
    } catch (error) {
      console.error("Error cargando proveedores", error);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!formData.name) {
      return alert("El nombre es obligatorio");
    }

    try {
      await api.post("/suppliers", formData);

      setFormData({
        name: "",
        contact: "",
        phone: "",
        email: "",
        address: "",
        taxId: ""
      });

      fetchSuppliers();

    } catch (error) {
      console.error(error);
      alert("Error al crear proveedor");
    }
  };

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 p-6 space-y-6">
        <h1 className="text-2xl font-bold">Gestión de Proveedores</h1>

        {/* FORMULARIO */}
        <form
          onSubmit={handleCreate}
          className="bg-white p-6 rounded-xl shadow grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            name="name"
            placeholder="Nombre *"
            value={formData.name}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />

          <input
            name="contact"
            placeholder="Persona de contacto"
            value={formData.contact}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <input
            name="phone"
            placeholder="Teléfono"
            value={formData.phone}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <input
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="border p-2 rounded"
            type="email"
          />

          <input
            name="taxId"
            placeholder="RNC / Tax ID"
            value={formData.taxId}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <input
            name="address"
            placeholder="Dirección"
            value={formData.address}
            onChange={handleChange}
            className="border p-2 rounded md:col-span-2"
          />

          <button
            type="submit"
            className="bg-blue-600 text-white py-2 rounded md:col-span-2 hover:bg-blue-700"
          >
            Crear proveedor
          </button>
        </form>

        {/* LISTA */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-lg font-bold mb-4">Lista de proveedores</h2>

          {suppliers.length === 0 ? (
            <p className="text-gray-500">No hay proveedores registrados</p>
          ) : (
            <div className="space-y-4">
              {suppliers.map((s) => (
                <div
                  key={s._id}
                  className="border rounded-lg p-4 hover:shadow transition"
                >
                  <h3 className="font-bold text-lg">{s.name}</h3>

                  <div className="text-sm text-gray-600 space-y-1 mt-2">
                    <p>Contacto: {s.contact || "N/A"}</p>
                    <p>Teléfono: {s.phone || "N/A"}</p>
                    <p>Email: {s.email || "N/A"}</p>
                    <p>RNC: {s.taxId || "N/A"}</p>
                    <p>Dirección: {s.address || "N/A"}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Suppliers;