import React, { useEffect, useState } from 'react';
import { VIEWS } from '../../constants/views';
import { sendToServer } from '../../utils/api';

import Analytics from '../Analytics';
import MenuManagement from '../MenuManagement';
import AdminNotification from '../notification/AdminNotification';
import TrendingIcon from '../../components/icons/TrendingIcon';
import ManagementIcon from '../../components/icons/ManagementIcon';
import BellOutlineIcon from '../../components/icons/BellOutlineIcon';
import './Dashboard.css';


export default function Dashboard() {
  const [activeTab, setActiveTab] = useState(VIEWS.ANALYTICS);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  useEffect(() => {
    const fetchNotificationCount = async () => {
      try {
        const { data } = await sendToServer(
          '/api/admin/notifications/unread/count',
          null,
          'GET'
        );
        setUnreadNotificationsCount(data.unread_notif_count || 0);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchNotificationCount();
  }, []);

  const TABS = {
    [VIEWS.ANALYTICS]: { name: 'Аналітика', icon: <TrendingIcon />, component: <Analytics /> },
    [VIEWS.MANAGEMENT]: { name: 'Керування', icon: <ManagementIcon />, component: <MenuManagement /> },
    [VIEWS.NOTIFICATION]: {
      name: 'Сповіщення',
      icon: <BellOutlineIcon />,
      component: (
        <AdminNotification
          unreadNotificationsCount={unreadNotificationsCount}
          setUnreadNotificationsCount={setUnreadNotificationsCount}
        />
      ),
    },
  };

  return (
    <>
      <div className="dashboard-menu">
        {Object.entries(TABS).map(([key, value]) => (
          <button
            key={key}
            className={`dashboard-menu-btn ${activeTab === key ? 'active' : ''}`}
            onClick={() => setActiveTab(key)}
          >
            <span className="filter-icon-menu">
            {value.icon}
            </span>
            <span>
              {value.name}
            </span>

            {key === VIEWS.NOTIFICATION && unreadNotificationsCount > 0 && (
              <span className="notification-badge">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="dashboard-content">
        {TABS[activeTab].component}
      </div>
    </>
  );
}
