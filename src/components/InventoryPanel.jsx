import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, Plus, Search, Package, Calendar, Phone, MapPin, DollarSign, Zap, User, Filter, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function InventoryPanel() {
  const [packages, setPackages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    hasEquipo: 'todos',
    hasDinero: 'todos',
    dateFrom: '',
    dateTo: ''
  });
  const [formData, setFormData] = useState({
    numero: '',
    fecha: '',
    telefono: '',
    domicilio: '',
    cantidad: '',
    dinero: '',
    equipo: '',
    remitente: ''
  });

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPackages(data || []);
    } catch (error) {
      console.error('Error cargando paquetes:', error);
      alert('Error al cargar los paquetes');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.numero || !formData.fecha) {
      alert('Por favor completa Número de Paquete y Fecha');
      return;
    }

    const dataToSave = {
      numero: formData.numero.trim(),
      fecha: formData.fecha,
      telefono: formData.telefono.trim() || null,
      domicilio: formData.domicilio.trim() || null,
      cantidad: formData.cantidad ? parseInt(formData.cantidad) : null,
      dinero: formData.dinero ? parseFloat(formData.dinero) : null,
      equipo: formData.equipo.trim() || null,
      remitente: formData.remitente.trim() || null
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from('packages')
          .update(dataToSave)
          .eq('id', editingId);

        if (error) throw error;
        setEditingId(null);
      } else {
        const { error } = await supabase
          .from('packages')
          .insert([dataToSave]);

        if (error) throw error;
      }

      fetchPackages();

      setFormData({
        numero: '',
        fecha: '',
        telefono: '',
        domicilio: '',
        cantidad: '',
        dinero: '',
        equipo: '',
        remitente: ''
      });
    } catch (error) {
      console.error('Error guardando paquete:', error);
      alert('Error al guardar el paquete');
    }
  };

  const handleEdit = (pkg) => {
    setFormData(pkg);
    setEditingId(pkg.id);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este paquete?')) return;

    try {
      const { error } = await supabase
        .from('packages')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchPackages();
    } catch (error) {
      console.error('Error eliminando paquete:', error);
      alert('Error al eliminar el paquete');
    }
  };

  const applyFilters = (packagesToFilter) => {
    return packagesToFilter.filter(pkg => {
      // Búsqueda por texto
      const searchMatch = 
        pkg.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.telefono?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.domicilio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.remitente?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!searchMatch) return false;

      // Filtro de equipo
      if (filters.hasEquipo === 'si' && !pkg.equipo) return false;
      if (filters.hasEquipo === 'no' && pkg.equipo) return false;

      // Filtro de dinero
      if (filters.hasDinero === 'si' && !pkg.dinero) return false;
      if (filters.hasDinero === 'no' && pkg.dinero) return false;

      // Filtro de rango de fechas
      if (filters.dateFrom && pkg.fecha < filters.dateFrom) return false;
      if (filters.dateTo && pkg.fecha > filters.dateTo) return false;

      return true;
    });
  };

  const filteredPackages = applyFilters(packages);

  const stats = {
    total: packages.length,
    dineroTotal: packages.reduce((sum, p) => sum + (parseFloat(p.dinero) || 0), 0).toFixed(2),
    cantidadTotal: packages.reduce((sum, p) => sum + (parseInt(p.cantidad) || 0), 0),
    conEquipo: packages.filter(p => p.equipo).length,
    conDinero: packages.filter(p => p.dinero).length
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilters({
      hasEquipo: 'todos',
      hasDinero: 'todos',
      dateFrom: '',
      dateTo: ''
    });
  };

  const hasActiveFilters = searchTerm || filters.hasEquipo !== 'todos' || filters.hasDinero !== 'todos' || filters.dateFrom || filters.dateTo;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-8 h-8 md:w-10 md:h-10 text-blue-400" />
            <h1 className="text-3xl md:text-5xl font-bold text-white">Control de Paquetería</h1>
          </div>
          <p className="text-slate-400 text-lg">Gestiona tu inventario en tiempo real desde la nube</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-semibold mb-1">Total Paquetes</p>
                <p className="text-4xl font-bold">{stats.total}</p>
              </div>
              <Package className="w-12 h-12 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-semibold mb-1">Dinero Total</p>
                <p className="text-4xl font-bold">${stats.dineroTotal}</p>
              </div>
              <DollarSign className="w-12 h-12 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-semibold mb-1">Cantidad Total</p>
                <p className="text-4xl font-bold">{stats.cantidadTotal}</p>
              </div>
              <Zap className="w-12 h-12 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-semibold mb-1">Con Equipo</p>
                <p className="text-4xl font-bold">{stats.conEquipo}</p>
              </div>
              <Zap className="w-12 h-12 opacity-20" />
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl shadow-2xl p-6 md:p-8 mb-8 border border-slate-700">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 flex items-center gap-2">
            {editingId ? (
              <>
                <Edit2 className="w-6 h-6 text-blue-400" />
                Editar Paquete
              </>
            ) : (
              <>
                <Plus className="w-6 h-6 text-green-400" />
                Agregar Nuevo Paquete
              </>
            )}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <label className="text-slate-300 text-sm font-semibold mb-2 block">Nº de Paquete *</label>
              <div className="flex items-center">
                <Package className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  name="numero"
                  placeholder="PKG-001"
                  value={formData.numero}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-slate-300 text-sm font-semibold mb-2 block">Fecha *</label>
              <div className="flex items-center">
                <Calendar className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="date"
                  name="fecha"
                  value={formData.fecha}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-slate-300 text-sm font-semibold mb-2 block">Teléfono</label>
              <div className="flex items-center">
                <Phone className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="tel"
                  name="telefono"
                  placeholder="+34 666 777 888"
                  value={formData.telefono}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-slate-300 text-sm font-semibold mb-2 block">Domicilio</label>
              <div className="flex items-center">
                <MapPin className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  name="domicilio"
                  placeholder="Calle Principal, 123"
                  value={formData.domicilio}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-slate-300 text-sm font-semibold mb-2 block">Cantidad</label>
              <input
                type="number"
                name="cantidad"
                placeholder="0"
                value={formData.cantidad}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>

            <div className="relative">
              <label className="text-slate-300 text-sm font-semibold mb-2 block">Dinero</label>
              <div className="flex items-center">
                <DollarSign className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="number"
                  step="0.01"
                  name="dinero"
                  placeholder="0.00"
                  value={formData.dinero}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-slate-300 text-sm font-semibold mb-2 block">Equipo Electrónico</label>
              <div className="flex items-center">
                <Zap className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  name="equipo"
                  placeholder="iPhone 15, MacBook..."
                  value={formData.equipo}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-slate-300 text-sm font-semibold mb-2 block">Remitente/Cliente</label>
              <div className="flex items-center">
                <User className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  name="remitente"
                  placeholder="Nombre del cliente"
                  value={formData.remitente}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleSubmit}
              className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg"
            >
              <Plus size={20} />
              {editingId ? 'Guardar Cambios' : 'Agregar Paquete'}
            </button>

            {editingId && (
              <button
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    numero: '',
                    fecha: '',
                    telefono: '',
                    domicilio: '',
                    cantidad: '',
                    dinero: '',
                    equipo: '',
                    remitente: ''
                  });
                }}
                className="flex-1 bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 rounded-lg transition"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>

        {/* Búsqueda y Filtros */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-4 text-slate-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por número, teléfono, domicilio o nombre del cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-lg"
            />
          </div>

          {/* Botón de Filtros */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 bg-slate-800 border border-slate-700 text-slate-300 rounded-lg hover:bg-slate-700 transition"
            >
              <Filter size={18} />
              Filtros Avanzados
            </button>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-4 py-3 bg-red-900 border border-red-700 text-red-300 rounded-lg hover:bg-red-800 transition"
              >
                <X size={18} />
                Limpiar Filtros
              </button>
            )}
          </div>

          {/* Panel de Filtros */}
          {showFilters && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="text-slate-300 text-sm font-semibold mb-2 block">Tiene Equipo Electrónico</label>
                  <select
                    name="hasEquipo"
                    value={filters.hasEquipo}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    <option value="todos">Todos</option>
                    <option value="si">Sí, tiene equipo</option>
                    <option value="no">No, sin equipo</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 text-sm font-semibold mb-2 block">Tiene Dinero</label>
                  <select
                    name="hasDinero"
                    value={filters.hasDinero}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    <option value="todos">Todos</option>
                    <option value="si">Sí, con dinero</option>
                    <option value="no">No, sin dinero</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 text-sm font-semibold mb-2 block">Desde</label>
                  <input
                    type="date"
                    name="dateFrom"
                    value={filters.dateFrom}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="text-slate-300 text-sm font-semibold mb-2 block">Hasta</label>
                  <input
                    type="date"
                    name="dateTo"
                    value={filters.dateTo}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tabla */}
        <div className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
          {loading ? (
            <div className="p-8 text-center">
              <p className="text-slate-400 text-lg">Cargando paquetes...</p>
            </div>
          ) : filteredPackages.length === 0 ? (
            <div className="p-12 text-center">
              <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg">No hay paquetes que coincidan con tu búsqueda</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-900 border-b border-slate-700">
                  <tr>
                    <th className="px-4 py-4 text-left text-slate-300 font-bold text-sm">Nº Paquete</th>
                    <th className="px-4 py-4 text-left text-slate-300 font-bold text-sm">Fecha</th>
                    <th className="px-4 py-4 text-left text-slate-300 font-bold text-sm hidden md:table-cell">Cliente</th>
                    <th className="px-4 py-4 text-left text-slate-300 font-bold text-sm hidden lg:table-cell">Teléfono</th>
                    <th className="px-4 py-4 text-left text-slate-300 font-bold text-sm hidden lg:table-cell">Domicilio</th>
                    <th className="px-4 py-4 text-center text-slate-300 font-bold text-sm">Cant.</th>
                    <th className="px-4 py-4 text-right text-slate-300 font-bold text-sm">Dinero</th>
                    <th className="px-4 py-4 text-center text-slate-300 font-bold text-sm hidden sm:table-cell">Equipo</th>
                    <th className="px-4 py-4 text-center text-slate-300 font-bold text-sm">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPackages.map((pkg, index) => (
                    <tr key={pkg.id} className="border-b border-slate-700 hover:bg-slate-700 transition">
                      <td className="px-4 py-4">
                        <span className="text-blue-400 font-semibold">{pkg.numero}</span>
                      </td>
                      <td className="px-4 py-4 text-slate-300">{pkg.fecha}</td>
                      <td className="px-4 py-4 text-slate-300 hidden md:table-cell">
                        {pkg.remitente ? (
                          <span className="text-slate-200 font-medium">{pkg.remitente}</span>
                        ) : (
                          <span className="text-slate-500 italic">Sin nombre</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-300 hidden lg:table-cell">{pkg.telefono || '-'}</td>
                      <td className="px-4 py-4 text-slate-300 hidden lg:table-cell">{pkg.domicilio || '-'}</td>
                      <td className="px-4 py-4 text-center text-slate-300">{pkg.cantidad || '-'}</td>
                      <td className="px-4 py-4 text-right font-bold">
                        {pkg.dinero ? (
                          <span className="text-green-400">${pkg.dinero}</span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center hidden sm:table-cell">
                        {pkg.equipo ? (
                          <span className="bg-orange-900 text-orange-200 px-2 py-1 rounded text-sm">{pkg.equipo}</span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center flex justify-center gap-3">
                        <button
                          onClick={() => handleEdit(pkg)}
                          className="text-blue-400 hover:text-blue-300 transition hover:scale-125"
                          title="Editar"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(pkg.id)}
                          className="text-red-400 hover:text-red-300 transition hover:scale-125"
                          title="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {packages.length > 0 && (
            <div className="bg-slate-900 px-6 py-4 border-t border-slate-700">
              <p className="text-slate-300">
                Mostrando <span className="font-bold text-blue-400">{filteredPackages.length}</span> de <span className="font-bold text-blue-400">{packages.length}</span> paquetes
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}