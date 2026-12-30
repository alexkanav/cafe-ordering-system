import { Header, Footer } from '../components';
import Dashboard from './dashboard/Dashboard';
import ClipboardListIcon from '../components/icons/ClipboardListIcon';
import AccountStatus from '../components/common/AccountStatus';

const navLinks =  [{ to: '/admin/orders', icon: ClipboardListIcon, name: 'Замовлення' }]

export default function AdminPanel() {

  return (
    <>
      <Header navLinks={navLinks} />
      <AccountStatus />

      <div className="content">
        <Dashboard />
      </div>
      <Footer />
    </>
  );
}

