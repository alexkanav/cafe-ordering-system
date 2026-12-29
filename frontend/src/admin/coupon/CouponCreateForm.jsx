import { useState } from "react";
import { toast } from "react-toastify";
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import uk from "date-fns/locale/uk";

import BlankIcon from "../../Components/icons/BlankIcon";
import DateIcon from "../../Components/icons/DateIcon";
import { formatDate } from '../../utils/dateUtils';

registerLocale("uk", uk);


export default function CouponCreateForm({
  createCoupon,
  isSubmitting,
}) {
  const [discount, setDiscount] = useState("");
  const [expiresAt, setExpiresAt] = useState(new Date());
  const [isExpires, setIsExpires] = useState(false);

  const isValidDiscount =
    Number.isInteger(Number(discount)) &&
    Number(discount) >= 1 &&
    Number(discount) <= 99;

  const resetForm = () => {
    setDiscount("");
    setIsExpires(false);
    setExpiresAt(new Date());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidDiscount) {
      toast.warning("Знижка має бути цілим числом від 1 до 99%");
      return;
    }

    if (isExpires && !expiresAt) {
      toast.warning("Оберіть термін дії купона");
      return;
    }

    const couponData = {
      discount_value: Number(discount),
      expires_at: isExpires ? formatDate(expiresAt) : null,
    };

    try {
      await createCoupon(couponData);
      resetForm();
    } catch (error) {
      console.error("Coupon creation failed:", error);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-filter">
        <div>
          <h3>Створити купон</h3>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Discount */}
          <div className="date-field">
            <label className="discount-label">
              <span>Процент знижки:</span>

              <input
                type="number"
                placeholder="Число від 1 до 99"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                min="1"
                max="99"
                step="1"
                required
                disabled={isSubmitting}
              />
            </label>
          </div>

          {/* Expiration type */}
          <div className="interval-field">
            <div className="dashboard-group">
              <div className="radio-group">

                <label className={!isExpires ? "active" : ""}>
                  <input
                    type="radio"
                    name="interval"
                    checked={!isExpires}
                    onChange={() => setIsExpires(false)}
                    disabled={isSubmitting}
                  />

                  <BlankIcon />
                  Безстроковий
                </label>

                <label className={isExpires ? "active" : ""}>
                  <input
                    type="radio"
                    name="interval"
                    checked={isExpires}
                    onChange={() => setIsExpires(true)}
                    disabled={isSubmitting}
                  />

                  <DateIcon />
                  З терміном
                </label>

              </div>
            </div>
          </div>

          {/* Expiration date */}
          {isExpires && (
            <DatePicker
              selected={expiresAt}
              onChange={(date) => setExpiresAt(date)}
              dateFormat="dd-MM-yyyy"
              locale="uk"
              className="date-picker"
              minDate={new Date()}
              disabled={isSubmitting}
              required
            />
          )}

          {/* Submit */}
          <div className="filter-buttons">
            <button
              type="submit"
              className="coupon-btn"
              disabled={!isValidDiscount || isSubmitting}
            >
              {isSubmitting ? "Створення..." : "Створити купон"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
