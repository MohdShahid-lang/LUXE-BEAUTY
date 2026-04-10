import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

function Users() {
  const { token, user: adminUser, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await apiRequest('/users', { token });
      setUsers(data);
    } catch (err) {
      setError(err.message);
      if (err.message === 'Invalid token' || err.message === 'Access denied') {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userToUpdate, role) => {
    try {
      await apiRequest(`/users/${userToUpdate.id}`, {
        method: 'PUT',
        token,
        body: {
          name: userToUpdate.name,
          email: userToUpdate.email,
          role
        }
      });

      toast.success('User updated');
      fetchUsers();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (userId) => {
    try {
      await apiRequest(`/users/${userId}`, {
        method: 'DELETE',
        token
      });

      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="dashboard-stats"
      style={{ display: 'block', padding: '1rem', background: '#fff', borderRadius: '12px' }}
    >
      <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: 600 }}>User Management</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading ? <p>Loading users...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #eee' }}>
              <th style={{ padding: '1rem' }}>User ID</th>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Role</th>
              <th style={{ padding: '1rem' }}>Joined</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '1rem' }}>#{user.id}</td>
                <td style={{ padding: '1rem' }}>{user.name}</td>
                <td style={{ padding: '1rem' }}>{user.email}</td>
                <td style={{ padding: '1rem' }}>
                  <select
                    value={user.role}
                    onChange={(event) => handleRoleChange(user, event.target.value)}
                    style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td style={{ padding: '1rem' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td style={{ padding: '1rem' }}>
                  <button
                    onClick={() => handleDelete(user.id)}
                    disabled={adminUser?.id === user.id}
                    style={{
                      background: adminUser?.id === user.id ? '#e5e7eb' : '#fee2e2',
                      color: adminUser?.id === user.id ? '#9ca3af' : '#991b1b',
                      border: 'none',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '8px',
                      cursor: adminUser?.id === user.id ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No users found</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </motion.div>
  );
}

export default Users;
