import { useEffect, useMemo, useState } from 'react';
import { Plus, Edit, Trash2, Search, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

const CATEGORY_OPTIONS = ['Skin Care', 'Hair Care', 'Makeup'];

const normalizeCategoryName = (value) => (value || '').trim().toLowerCase();

function Products() {
  const { token, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    imageUrl: '',
    categoryId: ''
  });

  useEffect(() => {
    fetchPageData();
  }, []);

  const fetchPageData = async () => {
    try {
      const [productsData, rawCategories] = await Promise.all([
        apiRequest('/products'),
        apiRequest('/categories')
      ]);

      const categoryMap = new Map(
        rawCategories.map((category) => [normalizeCategoryName(category.name), category])
      );
      const ensuredCategories = [...rawCategories];

      for (const categoryName of CATEGORY_OPTIONS) {
        const normalizedName = normalizeCategoryName(categoryName);

        if (!categoryMap.has(normalizedName)) {
          const createdCategory = await apiRequest('/categories', {
            method: 'POST',
            token,
            body: { name: categoryName }
          });

          categoryMap.set(normalizedName, createdCategory);
          ensuredCategories.push(createdCategory);
        }
      }

      const storefrontCategories = CATEGORY_OPTIONS
        .map((categoryName) => categoryMap.get(normalizeCategoryName(categoryName)))
        .filter(Boolean);

      setProducts(productsData);
      setCategories(storefrontCategories);
    } catch (err) {
      if (err.message === 'Invalid token' || err.message === 'Access denied') {
        logout();
      }
      toast.error(err.message);
    }
  };

  const filteredProducts = useMemo(() => {
    const needle = searchTerm.toLowerCase();

    return products.filter((product) =>
      [product.name, product.category?.name, product.description]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(needle))
    );
  }, [products, searchTerm]);

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      imageUrl: '',
      categoryId: categories[0]?.id || ''
    });
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock ?? 0),
      imageUrl: product.imageUrl || '',
      categoryId: product.categoryId
    });
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      if (!formData.categoryId) {
        toast.error('Please select a category');
        return;
      }

      const payload = {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        stock: Number(formData.stock),
        imageUrl: formData.imageUrl,
        categoryId: formData.categoryId
      };

      if (editingProduct) {
        await apiRequest(`/products/${editingProduct.id}`, {
          method: 'PUT',
          token,
          body: payload
        });
        toast.success('Product updated');
      } else {
        await apiRequest('/products', {
          method: 'POST',
          token,
          body: payload
        });
        toast.success('Product created');
      }

      await fetchPageData();
      setShowForm(false);
      resetForm();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (productId) => {
    try {
      await apiRequest(`/products/${productId}`, {
        method: 'DELETE',
        token
      });
      toast.success('Product deleted');
      fetchPageData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Products</h2>
        <button onClick={openCreateForm} className="btn btn-primary" style={{ backgroundColor: 'var(--admin-accent)', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
          <Plus size={18} /> Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '1rem' }}>
            <input className="admin-input" placeholder="Product name" value={formData.name} onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))} required />
            <input className="admin-input" placeholder="Image URL" value={formData.imageUrl} onChange={(event) => setFormData((current) => ({ ...current, imageUrl: event.target.value }))} />
            <input className="admin-input" type="number" min="0" step="0.01" placeholder="Price" value={formData.price} onChange={(event) => setFormData((current) => ({ ...current, price: event.target.value }))} required />
            <input className="admin-input" type="number" min="0" placeholder="Stock" value={formData.stock} onChange={(event) => setFormData((current) => ({ ...current, stock: event.target.value }))} required />
            <select className="admin-input" value={formData.categoryId} onChange={(event) => setFormData((current) => ({ ...current, categoryId: event.target.value }))}>
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
          <textarea className="admin-input" placeholder="Description" rows="4" value={formData.description} onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))} required />
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="admin-primary-btn" type="submit">{editingProduct ? 'Update Product' : 'Create Product'}</button>
            <button className="admin-secondary-btn" type="button" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--admin-border)', display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', flexGrow: 1, maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-text-light)' }} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--admin-border)', outline: 'none' }}
            />
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#F7FAFC', borderBottom: '1px solid var(--admin-border)', textAlign: 'left' }}>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--admin-text-light)', fontWeight: 500, fontSize: '0.875rem' }}>Product</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--admin-text-light)', fontWeight: 500, fontSize: '0.875rem' }}>Category</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--admin-text-light)', fontWeight: 500, fontSize: '0.875rem' }}>Price</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--admin-text-light)', fontWeight: 500, fontSize: '0.875rem' }}>Stock</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--admin-text-light)', fontWeight: 500, fontSize: '0.875rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(product => (
              <tr key={product.id} style={{ borderBottom: '1px solid var(--admin-border)' }}>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--admin-border)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--admin-text-light)' }}>
                      <ImageIcon size={20} />
                    </div>
                    <span style={{ fontWeight: 500 }}>{product.name}</span>
                  </div>
                </td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <span style={{ backgroundColor: '#EDF2F7', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.85rem', color: '#4A5568' }}>
                    {product.category?.name || 'Uncategorized'}
                  </span>
                </td>
                <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>${product.price.toFixed(2)}</td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <span style={{ color: product.stock > 50 ? 'var(--admin-success)' : 'var(--admin-error)', fontWeight: 500 }}>
                    {product.stock}
                  </span>
                </td>
                <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button onClick={() => openEditForm(product)} style={{ background: 'transparent', border: 'none', color: '#3182CE', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(product.id)} style={{ background: 'transparent', border: 'none', color: 'var(--admin-error)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No products found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;
