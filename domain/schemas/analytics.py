from datetime import date

from pydantic import BaseModel, Field, ConfigDict, model_validator

from utils.enums import AnalyticsInterval


class DateRangeQuerySchema(BaseModel):
    model_config = ConfigDict(validate_by_name=True)

    start_date: date = Field(..., alias="startDate")
    end_date: date = Field(..., alias="endDate")

    @model_validator(mode="after")
    def validate_dates(self):
        if self.start_date > self.end_date:
            raise ValueError(
                "start_date must be before or equal to end_date"
            )
        return self


class AnalyticsQuerySchema(DateRangeQuerySchema):
    interval: AnalyticsInterval


class StatisticsQuerySchema(DateRangeQuerySchema):
    pass


class SalesSummarySchema(BaseModel):
    periods: list[str]
    total_sales: list[float]
    total_orders: list[int]
    unique_customers: list[int]
    returning_customers: list[int]
    avg_check_sizes: list[float]


class DishOrderStatsSchema(BaseModel):
    dishes: list[str]
    orders: list[int]


class SummaryAnalyticsResponseSchema(BaseModel):
    sales_summary: SalesSummarySchema


class DishAnalyticsResponseSchema(BaseModel):
    dish_order_stats: DishOrderStatsSchema
