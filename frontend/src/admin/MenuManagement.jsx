import DishCategoryEditor from './DishCategoryEditor';
import CouponManager from './coupon/CouponManager';
import { Chart, Spinner } from '../components';
import MenuIcon from '../components/icons/MenuIcon';
import CouponsIcon from '../components/icons/CouponsIcon';


export default function MenuManagement() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-filter">
        <div className="filter-heading">
          <div className="filter-icon">
            <MenuIcon />
          </div>
          <div>
            <h3>Оновити меню</h3>
            <p>Додавайте нові страви та оновлюйте існуючі</p>
          </div>
        </div>

        <DishCategoryEditor />

      </div>

      <div className="dashboard-filter">
        <div className="filter-heading">
          <div className="filter-icon">
            <CouponsIcon />
          </div>
          <div>
            <h3>Купони на знижку</h3>
            <p>Створюйте новы купони на знижку</p>
          </div>
        </div>

        <CouponManager />

      </div>
    </div>
  );
}