import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const EMPTY_FORM = { name: '', description: '', price: '', stock: '', productType: '' };

export default function ProductsPage() {
  const { session, logout, apiFetch } = useAuth();
  const isAdmin = session.role === 'Admin';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/products');
      if (!res.ok) throw new Error('No se pudo cargar el listado de productos.');
      setProducts(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description ?? '',
      price: product.price,
      stock: product.stock,
      productType: product.productType,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validaciones directas antes de enviar
    if (!form.name.trim() || !form.productType.trim()) {
      setFormError('El nombre y el tipo de producto son obligatorios.');
      return;
    }
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (!price || price <= 0) {
      setFormError('El precio debe ser un número mayor a cero.');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('El stock debe ser un entero mayor o igual a cero.');
      return;
    }

    setSaving(true);
    try {
      const body = JSON.stringify({
        name: form.name.trim(),
        description: form.description.trim() || null,
        price,
        stock,
        productType: form.productType.trim(),
      });

      const res = editingId
        ? await apiFetch(`/products/${editingId}`, { method: 'PUT', body })
        : await apiFetch('/products', { method: 'POST', body });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message ?? 'No se pudo guardar el producto.');
      }

      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`¿Eliminar el producto "${product.name}"?`)) return;
    try {
      const res = await apiFetch(`/products/${product.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('No se pudo eliminar el producto.');
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-base-200">
      <div className="navbar bg-base-100 shadow-md px-4">
        <div className="flex-1">
          <span className="text-xl font-bold">Gestión de Productos</span>
        </div>
        <div className="flex-none gap-3">
          <div className="flex items-center gap-2">
            <span className="badge badge-outline">{session.role}</span>
            <span className="text-sm hidden sm:inline">{session.email}</span>
          </div>
          <button className="btn btn-ghost btn-error btn-sm" onClick={logout}>
            Cerrar sesión
          </button>
        </div>
      </div>

      <main className="max-w-5xl mx-auto p-4 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Productos</h2>
          {isAdmin && (
            <button className="btn btn-primary btn-sm" onClick={openCreate}>
              + Nuevo producto
            </button>
          )}
        </div>

        {error && (
          <div role="alert" className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        <div className="card bg-base-100 shadow-md">
          <div className="card-body p-0 overflow-x-auto">
            {loading ? (
              <div className="flex justify-center p-10">
                <span className="loading loading-spinner loading-lg" />
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Tipo</th>
                    <th className="text-right">Precio</th>
                    <th className="text-right">Stock</th>
                    {isAdmin && <th className="text-right">Acciones</th>}
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={isAdmin ? 6 : 5} className="text-center py-8 opacity-60">
                        No hay productos registrados.
                      </td>
                    </tr>
                  )}
                  {products.map((product) => (
                    <tr key={product.id} className="hover">
                      <td className="font-medium">{product.name}</td>
                      <td className="max-w-xs truncate">{product.description}</td>
                      <td>
                        <span className="badge badge-ghost">{product.productType}</span>
                      </td>
                      <td className="text-right">
                        ${Number(product.price).toFixed(2)}
                      </td>
                      <td className="text-right">{product.stock}</td>
                      {isAdmin && (
                        <td className="text-right">
                          <div className="join">
                            <button
                              className="btn btn-ghost btn-xs join-item"
                              onClick={() => openEdit(product)}
                            >
                              Editar
                            </button>
                            <button
                              className="btn btn-ghost btn-xs text-error join-item"
                              onClick={() => handleDelete(product)}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      <dialog className="modal" open={modalOpen}>
        <div className="modal-box">
          <h3 className="font-bold text-lg mb-4">
            {editingId ? 'Editar producto' : 'Nuevo producto'}
          </h3>

          {formError && (
            <div role="alert" className="alert alert-error text-sm mb-3">
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label className="form-control">
              <div className="label">
                <span className="label-text">Nombre *</span>
              </div>
              <input
                name="name"
                className="input input-bordered"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>

            <label className="form-control">
              <div className="label">
                <span className="label-text">Descripción</span>
              </div>
              <textarea
                name="description"
                className="textarea textarea-bordered"
                rows={2}
                value={form.description}
                onChange={handleChange}
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="form-control">
                <div className="label">
                  <span className="label-text">Precio *</span>
                </div>
                <input
                  name="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="input input-bordered"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="form-control">
                <div className="label">
                  <span className="label-text">Stock *</span>
                </div>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  className="input input-bordered"
                  value={form.stock}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <label className="form-control">
              <div className="label">
                <span className="label-text">Tipo de producto *</span>
              </div>
              <input
                name="productType"
                className="input input-bordered"
                placeholder="Ej. Electrónica, Accesorios..."
                value={form.productType}
                onChange={handleChange}
                required
              />
            </label>

            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setModalOpen(false)}
                disabled={saving}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving && <span className="loading loading-spinner loading-sm" />}
                Guardar
              </button>
            </div>
          </form>
        </div>
        <div className="modal-backdrop" onClick={() => !saving && setModalOpen(false)} />
      </dialog>
    </div>
  );
}
