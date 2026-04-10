import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Users, FolderTree, LogOut } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

function Sidebar() {
  const { logout } = useAuth();

  return (
    <div className="admin-sidebar">
      <div className="sidebar-brand">
        LUXE <span>ADMIN</span>
      </div>
      
      <nav style={{ flex: 1, marginTop: '1rem' }}>
        <NavLink to="/" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <LayoutDashboard size={20} /> Dashboard
        </NavLink>
        <NavLink to="/orders" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <ShoppingBag size={20} /> Orders
        </NavLink>
        <NavLink to="/products" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <FolderTree size={20} /> Products
        </NavLink>
        <NavLink to="/users" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <Users size={20} /> Users
        </NavLink>
      </nav>

      <div style={{ padding: '1rem' }}>
        <button
          className="nav-link"
          onClick={logout}
          style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
