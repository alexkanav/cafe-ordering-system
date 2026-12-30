import { useState } from 'react';

import { Header, Footer } from '../../components';
import OrderBoard from './OrderBoard';
import OrderCard from './OrderCard';
import AdminDashboardIcon from  '../../components/icons/AdminDashboardIcon';
import AccountStatus from '../../components/common/AccountStatus';
import { useAuth } from '../../context/AuthContext';

export default function OrderPanel() {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const { user } = useAuth();

  const navLinks =  [{ to: '/admin', icon: AdminDashboardIcon, name: 'Панель' }]

  return (
    <>
      <Header navLinks={navLinks}/>
      <AccountStatus />

      <div className='content'>
        {selectedOrder ? (
          <OrderCard selectedOrder={selectedOrder} setSelectedOrder={setSelectedOrder} />
        ) : (
          <OrderBoard setSelectedOrder={setSelectedOrder} name={user}/>
        )}
      </div>
      <Footer />
    </>
  );
}