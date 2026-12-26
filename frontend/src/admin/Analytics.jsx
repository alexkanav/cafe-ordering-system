import React, { useMemo, useState } from 'react';

import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { toast } from 'react-toastify';
import { Chart, Spinner } from '../components';

import { config } from '../config';
import { sendToServer } from '../utils/api';
import CalendarRangeIcon from '../components/icons/CalendarRangeIcon';
import StatisticsIcon from '../components/icons/StatisticsIcon';
import GraphIcon from '../components/icons/GraphIcon';
import DishesIcon from '../components/icons/DishesIcon';
import DayIcon from '../components/icons/DayIcon';
import HourIcon from '../components/icons/HourIcon';
import { formatDate } from '../utils/dateUtils';


export default function Analytics() {
  const [salesData, setSalesData] = useState(null);
  const [dishesData, setDishesData] = useState(null);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date;
  });
  const [endDate, setEndDate] = useState(() => new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [interval, setInterval] = useState("day");

  const fetchSalesSummary = async (startDate, endDate, interval) => {
    try {
      setIsLoading(true);

      const startDateStr = formatDate(startDate);
      const endDateStr = formatDate(endDate);

      const { data } = await sendToServer(
        '/api/admin/analytics/sales',
        { startDate: startDateStr, endDate: endDateStr, interval: interval},
        'GET'
      );

      if (data.sales_summary) {
        setSalesData({
          periods: data.sales_summary.periods,
          totalSales: data.sales_summary.total_sales,
          totalOrders: data.sales_summary.total_orders,
          unique_customers: data.sales_summary.unique_customers,
          returningCustomers: data.sales_summary.returning_customers,
          avgCheckSize: data.sales_summary.avg_check_sizes,
        });
      } else {
        throw new Error('Sales statistics data is incomplete');
      }
    } catch (error) {
      console.error('Error fetching sales statistics:', error);
      toast.error('Помилка завантаження статистики.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDishesStatistics = async (startDate, endDate) => {
    try {
      setIsLoading(true);

      const startDateStr = formatDate(startDate);
      const endDateStr = formatDate(endDate);

      const { data } = await sendToServer(
        '/api/admin/analytics/dishes',
        { startDate: startDateStr, endDate: endDateStr },
        'GET'
      );
      if (data.dish_order_stats) {
        setDishesData({
          dishes: data.dish_order_stats.dishes,
          orders: data.dish_order_stats.orders,
        });
      } else {
        throw new Error("Dish statistics data is incomplete");
      }
    } catch (error) {
      console.error("Error fetching dishes Statistics:", error);
      toast.error("Помилка завантаження статистики.");
        } finally {
    setIsLoading(false);
    }
  };

  const salesSummaryDatasets = useMemo(() => {
    if (!salesData) return null;

    return [
      {
        type: 'bar',
        barPercentage: 1,
        label: 'Дохід, грн.',
        data: salesData.totalSales,
        borderColor: '#ff7f0e',
        yAxisID: 'yLeft',
        backgroundColor: '#ff7f0e',
      },
      {
        type: 'bar',
        barPercentage: 1,
        label: 'Середній чек, грн.',
        data: salesData.avgCheckSize,
        borderColor: '#3360f8',
        yAxisID: 'yRight',
        backgroundColor: '#3360f8',
      }
    ];
  }, [salesData]);

  const visitFrequencyDatasets = useMemo(() => {
    if (!salesData) return null;

    return [
      {
        type: 'line',
        tension: 0.4,
        label: 'Відвідали.',
        data: salesData.totalOrders,
        borderColor: '#ff7f0e',
        yAxisID: 'yLeft',
        backgroundColor: '#ff7f0e',
      },
      {
        type: 'line',
        tension: 0.4,
        label: 'Повернулись.',
        data: salesData.returningCustomers,
        borderColor: '#3360f8',
        yAxisID: 'yLeft',
        backgroundColor: '#3360f8',
      }
    ];
  }, [salesData]);

  const dishesStatsDatasets = useMemo(() => {
    if (!dishesData) return null;

    return [
      {
        label: 'Популярні страви',
        data: dishesData.orders,
        backgroundColor: config.PIE_COLORS,
      }
    ];
  }, [dishesData]);

  return (
    <div className="dashboard-page">
      {/* Date filter */}
      <div className="dashboard-filter">
        <div className="filter-heading">
          <div className="filter-icon">
            <CalendarRangeIcon />
          </div>
          <div>
            <h3>Період аналізу</h3>
            <p>Оберіть дати для отримання статистики</p>
          </div>
        </div>

        <div className="filter-controls">
          <div className="date-field">
            <label>Дата початку</label>
            <DatePicker
              selected={startDate}
              onChange={setStartDate}
              dateFormat="dd-MM-yyyy"
              locale="uk"
              className="date-picker"
              maxDate={endDate}
            />
          </div>

          <div className="date-field">
            <label>Дата завершення</label>
            <DatePicker
              selected={endDate}
              onChange={setEndDate}
              dateFormat="dd-MM-yyyy"
              locale="uk"
              className="date-picker"
              minDate={startDate}
              maxDate={new Date()}
            />
          </div>
        </div>
        <div className="interval-field">
          <span className="interval-label">Розрахункова одиниця</span>

          <div className="dashboard-group">
            <div className="radio-group">
              <label className={interval === "day" ? "active" : ""}>
                <input
                  type="radio"
                  name="interval"
                  checked={interval === "day"}
                  onChange={() => setInterval("day")}
                />
                <DayIcon />
                День
              </label>

              <label className={interval === "hour" ? "active" : ""}>
                <input
                  type="radio"
                  name="interval"
                  checked={interval === "hour"}
                  onChange={() => setInterval("hour")}
                />
                <HourIcon />
                Година
              </label>
            </div>
          </div>
        </div>

        <div className="filter-buttons">
          <button
            type="button"
            className="dashboard-btn sales-btn"
            disabled={isLoading}
            onClick={() => fetchSalesSummary(startDate, endDate, interval)}
          >
            <StatisticsIcon />
            Статистика продажів
          </button>

          <button
            type="button"
            className="dashboard-btn dishes-btn"
            disabled={isLoading}
            onClick={() => fetchDishesStatistics(startDate, endDate)}
          >
            <DishesIcon />
            Популярність страв
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="dashboard-loading">
          <Spinner />
          <p>Завантаження статистики...</p>
        </div>
      )}

      {/* Sales charts */}
      {salesData && (
        <div className="dashboard-section">

          <div className="section-heading">
            <div className="section-title">
              <span className="section-icon orange">
                <GraphIcon />
              </span>

              <div>
                <h2>Продажі та клієнти</h2>
                <p>Фінансові показники та частота відвідувань</p>
              </div>
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <div className="chart-title">
                Дохід та середній чек
              </div>
              <Chart
                chartType="bar"
                labels={salesData.periods}
                datasets={salesSummaryDatasets}
              />
            </div>

            <div className="dashboard-card">
              <div className="chart-title">
                Частота відвідування клієнтів
              </div>
              <Chart
                chartType="line"
                labels={salesData.periods}
                datasets={visitFrequencyDatasets}
              />
            </div>
          </div>
        </div>
      )}

      {/* Dishes chart */}
      {dishesData && (
        <div className="dashboard-section">
          <div className="section-heading">
            <div className="section-title">
              <span className="section-icon purple">
                <DishesIcon />
              </span>

              <div>
                <h2>Популярність страв</h2>
                <p>Розподіл замовлень за стравами</p>
              </div>
            </div>
          </div>

          <div className="dashboard-card dishes-card">
            <Chart
              chartType="pie"
              labels={dishesData.dishes}
              datasets={dishesStatsDatasets}
            />
          </div>
        </div>
      )}
    </div>
  );
}
