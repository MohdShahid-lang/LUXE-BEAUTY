import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, ShoppingBag, FolderTree, IndianRupee } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatPriceInr } from '../utils/currency';

function Dashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState({ users: 0, orders: 0, products: 0, sales: 0 });
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsData, ordersData] = await Promise.all([
          apiRequest('/stats', { token }),
          apiRequest('/orders', { token })
        ]);

        setStats(statsData);
        setOrders(ordersData);
      } catch (err) {
        toast.error(err.message);
      }
    };

    loadDashboard();
  }, [token]);

  const salesChartData = useMemo(() => {
    const groupedByMonth = orders.reduce((accumulator, order) => {
      const label = new Date(order.createdAt).toLocaleString('en-US', { month: 'short' });
      accumulator[label] = (accumulator[label] || 0) + order.totalAmount;
      return accumulator;
    }, {});

    return Object.entries(groupedByMonth).map(([name, sales]) => ({ name, sales }));
  }, [orders]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="grid-cols-4">
        <motion.div className="card stat-card" whileHover={{ y: -5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="stat-title">Total Revenue</div>
              <div className="stat-value">{formatPriceInr(stats.sales)}</div>
            </div>
            <div style={{ padding: '10px', backgroundColor: '#FEFAE0', color: '#D4A373', borderRadius: '8px' }}>
              <IndianRupee size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.875rem', color: '#718096', marginTop: '0.5rem' }}>Live sales from all orders</div>
        </motion.div>

        <motion.div className="card stat-card" whileHover={{ y: -5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="stat-title">Total Orders</div>
              <div className="stat-value">{stats.orders}</div>
            </div>
            <div style={{ padding: '10px', backgroundColor: '#EBF8FF', color: '#3182CE', borderRadius: '8px' }}>
              <ShoppingBag size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.875rem', color: '#718096', marginTop: '0.5rem' }}>Managed directly from the order queue</div>
        </motion.div>

        <motion.div className="card stat-card" whileHover={{ y: -5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="stat-title">Products</div>
              <div className="stat-value">{stats.products}</div>
            </div>
            <div style={{ padding: '10px', backgroundColor: '#FAF5FF', color: '#805AD5', borderRadius: '8px' }}>
              <FolderTree size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.875rem', color: '#718096', marginTop: '0.5rem' }}>Editable from the products dashboard</div>
        </motion.div>

        <motion.div className="card stat-card" whileHover={{ y: -5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="stat-title">Total Users</div>
              <div className="stat-value">{stats.users}</div>
            </div>
            <div style={{ padding: '10px', backgroundColor: '#FFF5F5', color: '#E53E3E', borderRadius: '8px' }}>
              <Users size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.875rem', color: '#718096', marginTop: '0.5rem' }}>Admin-manageable customer list</div>
        </motion.div>
      </div>

      <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Sales Overview</h3>
        <div style={{ flex: 1, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={salesChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#718096' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#718096' }} dx={-10} />
              <Tooltip cursor={{ stroke: '#E2E8F0', strokeWidth: 2 }} />
              <Line type="monotone" dataKey="sales" stroke="#D4A373" strokeWidth={3} dot={{ fill: '#D4A373', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
