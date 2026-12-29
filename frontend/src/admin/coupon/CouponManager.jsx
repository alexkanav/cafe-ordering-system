import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { sendToServer } from '../../utils/api';
import CouponCreateForm from './CouponCreateForm';
import { Spinner } from '../../components';
import './Coupon.css';


export default function CouponManager() {
  const [coupons, setCoupons] = useState(null);

  const [isFetching, setIsFetching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchCoupons = useCallback(async () => {
    try {
      setIsFetching(true);

      const { data } = await sendToServer(
        '/api/admin/coupons',
        null,
        'GET'
      );

      setCoupons(data);
    } catch (error) {
      toast.error(error.message || 'Помилка пошуку купонів');
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const createCoupon = async (coupon_data) => {
    try {
      setIsSubmitting(true);

      const { data } = await sendToServer(
        '/api/admin/coupons',
        coupon_data,
        'POST'
      );

      toast.success(data.message || 'Додано новий купон');

      await fetchCoupons();

    } catch (error) {
      toast.error(error.message || 'Помилка створення купона');
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deactivateCoupon = async (id) => {
    try {
      setDeletingId(id);

      const { data } = await sendToServer(
        `/api/admin/coupons/${id}/deactivate`,
        null,
        'PATCH'
      );

      toast.success(data.message || 'Купон деактивовано');

      await fetchCoupons();

    } catch (error) {
      toast.error(error.message || 'Помилка деактивації купона');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDelete = (id) => {
    const yes = window.confirm(
      `Бажаєте видалити купон #${id} ?`
    );

    if (yes) {
      deactivateCoupon(id);
    }
  };

  return (
    <>
      {isFetching && coupons === null ? (
        <div className="coupon-loading">
          <Spinner />
          <p>Завантажую доступні купони...</p>
        </div>
      ) : (
        coupons !== null && (
          <div className="dashboard-page">
            {coupons.length === 0 ? (
              <p className="no-coupons">
                Немає доступних купонів.
              </p>
            ) : (
              <table className="coupon-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Код</th>
                    <th>Знижка, %</th>
                    <th>Термін дії</th>
                    <th>Дія</th>
                  </tr>
                </thead>

                <tbody>
                  {coupons.map((coupon) => (
                    <tr key={coupon.id}>
                      <td data-label="#">{coupon.id}</td>

                      <td data-label="Код">
                        {coupon.code}
                      </td>

                      <td data-label="Знижка, %">
                        {coupon.discount_value}
                      </td>

                      <td data-label="Термін дії">
                        {coupon.expires_at || 'Безстроковий'}
                      </td>

                      <td data-label="Дія">
                        <button
                          type="button"
                          className="btn-delete"
                          disabled={deletingId !== null}
                          onClick={() => handleDelete(coupon.id)}
                        >
                          {deletingId === coupon.id
                            ? 'Видалення...'
                            : 'Видалити'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )
      )}

      <CouponCreateForm
        createCoupon={createCoupon}
        isSubmitting={isSubmitting}
      />
    </>
  );
}
