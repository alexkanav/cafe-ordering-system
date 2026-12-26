from datetime import date, timedelta, datetime, time

from sqlalchemy import select, func, case, true
from sqlalchemy.orm import Session, aliased

from domain.schemas import SalesSummarySchema, DishOrderStatsSchema
from infrastructure.db.models.users import Order
from utils.enums import AnalyticsInterval


def get_sales_summary(
        db: Session,
        start_date: date,
        end_date: date,
        interval: AnalyticsInterval,
) -> SalesSummarySchema:
    grouping_expression = (
        func.strftime("%H", Order.created_at)
        if interval == AnalyticsInterval.hour
        else func.date(Order.created_at)
    )
    previous_orders = aliased(Order)
    returning_customer = (
            select(func.count(previous_orders.id))
            .where(previous_orders.user_id == Order.user_id)
            .correlate(Order)
            .scalar_subquery() > 1
    )

    stmt = (
        select(
            grouping_expression.label("period"),
            func.coalesce(func.sum(Order.final_cost), 0).label("total_sales"),
            func.count(Order.id).label("total_orders"),
            func.count(func.distinct(Order.user_id)).label("unique_customers"),
            func.count(func.distinct(
                case(
                    (returning_customer, Order.user_id)
                )
            )
            ).label("returning_customers"),
        )
        .where(
            Order.created_at >= datetime.combine(start_date, time.min),
            Order.created_at < datetime.combine(end_date + timedelta(days=1), time.min),
        )
        .group_by(grouping_expression)
        .order_by(grouping_expression)
    )

    rows = db.execute(stmt).all()

    periods = []
    total_sales = []
    total_orders = []
    unique_customers = []
    returning_customers = []
    avg_check_sizes = []

    for row in rows:
        periods.append(
            str(row.period).zfill(2)
            if interval == AnalyticsInterval.hour
            else date.fromisoformat(row.period).strftime("%d-%m")
        )

        sales = float(row.total_sales)
        order_count = row.total_orders

        total_sales.append(sales)
        total_orders.append(order_count)
        unique_customers.append(row.unique_customers)
        returning_customers.append(row.returning_customers)
        avg_check_sizes.append(
            round(sales / order_count, 2) if order_count else 0.0
        )

    return SalesSummarySchema(
        periods=periods,
        total_sales=total_sales,
        total_orders=total_orders,
        unique_customers=unique_customers,
        returning_customers=returning_customers,
        avg_check_sizes=avg_check_sizes,
    )


def get_dishes_statistics(
        db: Session,
        start_date: date,
        end_date: date,
):
    dishes = func.json_each(
        Order.order_details
    ).table_valued(
        "key", "value"
    ).alias("dishes")

    dish_name = func.json_extract(dishes.c.value, "$.name")
    dish_quantity = func.json_extract(dishes.c.value, "$.quantity")

    stmt = (
        select(
            dish_name.label("dish_name"),
            func.sum(dish_quantity).label("quantity"),
        )
        .select_from(Order)
        .join(dishes, true())
        .where(
            Order.created_at >= datetime.combine(start_date, time.min),
            Order.created_at < datetime.combine(end_date + timedelta(days=1), time.min),
        )
        .group_by(dish_name)
        .order_by(func.sum(dish_quantity).desc())
    )
    results = db.execute(stmt).all()

    dish_names = [row.dish_name for row in results]
    quantities = [row.quantity for row in results]

    return DishOrderStatsSchema(
        dishes=dish_names,
        orders=quantities
    )


def get_additions_statistics(
        db: Session,
        start_date: date,
        end_date: date,
):
    dishes = func.json_each(
        Order.order_details
    ).table_valued(
        "key", "value"
    ).alias("dishes")

    additions = func.json_each(
        func.json_extract(
            dishes.c.value, "$.additions"
        )
    ).table_valued(
        "key", "value"
    ).alias("additions")

    stmt = (
        select(
            additions.c.key.label("addition_name"),
            func.sum(
                func.json_extract(
                    additions.c.value, "$.quantity"
                )
            ).label("quantity"),
        )
        .select_from(Order)
        .join(dishes, true())
        .join(additions, true())
        .where(
            Order.created_at >= datetime.combine(start_date, time.min),
            Order.created_at < datetime.combine(end_date + timedelta(days=1), time.min),
        )
        .group_by(
            additions.c.key,
        )
        .order_by(
            func.sum(
                func.json_extract(additions.c.value, "$.quantity")
            ).desc()
        )
    )
    results = db.execute(stmt).all()

    additions_names = [row.addition_name for row in results]
    quantities = [row.quantity for row in results]

    return DishOrderStatsSchema(
        dishes=additions_names,
        orders=quantities
    )
