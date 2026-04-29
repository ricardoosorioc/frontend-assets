"use client";
import { useEffect, useState } from 'react';
import { Trash2, PlusCircle, Lock, LogOut } from 'lucide-react';

export default function Home() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState('');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [newAsset, setNewAsset] = useState({ name: '', type: 'Laptop', status: 'Available' });

  const API_URL = 'https://mi-api-activos-01-deaphafzfbhzcaha.canadacentral-01.azurewebsites.net';

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setToken(savedToken);
      setIsLoggedIn(true);
    }
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      const res = await fetch(`${API_URL}/assets`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setAssets(data);
      } else {
        console.error("Los datos recibidos no son una lista:", data);
        setAssets([]);
      }
      setLoading(false);
    } catch (err) {
      console.error("Error al pedir activos:", err);
      setAssets([]);
      setLoading(false);
    }
  };
  const handleLogin = async (e) => {
    e.preventDefault();

    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);

    try {
      const res = await fetch(`${API_URL}/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      });

      const data = await res.json();

      if (res.ok && data.access_token) {
        localStorage.setItem('token', data.access_token);
        setToken(data.access_token);
        setIsLoggedIn(true);
        fetchAssets();
      } else {
        alert("Error: " + (data.detail || "Credenciales incorrectas"));
      }
    } catch (err) {
      alert("No se pudo conectar con el servidor");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setToken('');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_URL}/assets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newAsset),
      });
      setNewAsset({ name: '', type: 'Laptop', status: 'Available' });
      fetchAssets();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar?")) return;
    try {
      await fetch(`${API_URL}/assets/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchAssets();
    } catch (err) { console.error(err); }
  };

  // LOGIN
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-2xl shadow-2xl w-96">
          <div className="flex justify-center mb-4 text-blue-600">
            <Lock size={48} />
          </div>
          <h2 className="text-2xl font-bold text-center mb-6 text-slate-800">Sistema de Activos</h2>
          <input
            type="text" placeholder="Usuario" className="w-full p-3 border rounded-lg mb-4 text-slate-800"
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password" placeholder="Contraseña" className="w-full p-3 border rounded-lg mb-6 text-slate-800"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition">
            Entrar
          </button>
          <p className="text-center text-xs text-slate-400 mt-4">Demo: admin / admin123</p>
        </form>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-8 bg-slate-50 text-slate-900">
      <div className="max-w-4xl mx-auto">

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-extrabold text-slate-800 border-b-4 border-blue-500">Gestión de Activos - Panel</h1>
          <button onClick={handleLogout} className="flex items-center gap-2 text-slate-500 hover:text-red-600 transition">
            <LogOut size={20} /> Salir
          </button>
        </div>

        {/* FORMULARIO DE CREACIÓN */}
        <section className="bg-white p-6 rounded-xl shadow-sm mb-10 border border-slate-200">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <PlusCircle size={20} className="text-blue-500" /> Registrar Nuevo Activo
          </h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              className="p-2 border rounded-lg"
              placeholder="Nombre del activo (ej: Macbook Pro)"
              value={newAsset.name}
              onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
              required
            />
            <select
              className="p-2 border rounded-lg bg-white"
              value={newAsset.type}
              onChange={(e) => setNewAsset({ ...newAsset, type: e.target.value })}
            >
              <option value="Laptop">Laptop</option>
              <option value="Peripheral">Periférico</option>
              <option value="Mobile">Móvil</option>
            </select>
            <select
              className="p-2 border rounded-lg bg-white"
              value={newAsset.status}
              onChange={(e) => setNewAsset({ ...newAsset, status: e.target.value })}
            >
              <option value="Available">Disponible</option>
              <option value="Assigned">Asignado</option>
              <option value="Repair">En Reparación</option>
            </select>
            <button type="submit" className="bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition">
              Guardar Activo
            </button>
          </form>
        </section>

        {/* TABLA DE ACTIVOS */}
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-slate-100">
          <table className="w-full text-left">
            <thead className="bg-slate-800 text-slate-100 text-sm uppercase">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Activo</th>
                <th className="p-4">Categoría</th>
                <th className="p-4">Estado</th>
                <th className="p-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-slate-400 font-mono text-xs">#{asset.id}</td>
                  <td className="p-4 font-bold text-slate-700">{asset.name}</td>
                  <td className="p-4"><span className="bg-slate-100 px-3 py-1 rounded-full text-xs">{asset.type}</span></td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${asset.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                      {asset.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleDelete(asset.id)}
                      className="text-red-400 hover:text-red-600 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="p-8 text-center text-slate-500">Conectando con Azure...</p>}
        </div>
      </div>
    </main>
  );
}