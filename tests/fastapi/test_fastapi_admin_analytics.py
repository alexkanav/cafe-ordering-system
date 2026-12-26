import pytest
from pydantic import ValidationError

from domain.core.errors import NOT_AUTHENTICATED, INSUFFICIENT_ROLE
from utils.enums import UserRole

start_date = "2025-04-01"
end_date = "2025-04-30"
ANALYTICS_SALES_URL = "/api/admin/analytics/sales?startDate={start}&endDate={end}&interval=day"
ANALYTICS_DISHES_URL = "/api/admin/analytics/dishes?startDate={start}&endDate={end}"


@pytest.mark.parametrize("role, expected_status, detail", [
    (UserRole.staff, 200, None),
    (UserRole.client, 403, INSUFFICIENT_ROLE),
    (None, 401, NOT_AUTHENTICATED),
])
def test_analytics_sales__access_by_role__returns_200_or_403_or_401(
        client_by_role,
        role,
        expected_status,
        detail,
):
    client = client_by_role(role)

    response = client.get(ANALYTICS_SALES_URL.format(start=start_date, end=end_date, interval="day"))

    assert response.status_code == expected_status

    data = response.json()

    if expected_status == 200:

        assert data["sales_summary"]["total_sales"] == []

    else:
        assert data == {"detail": detail}


@pytest.mark.parametrize("role, expected_status, detail", [
    (UserRole.staff, 200, None),
    (UserRole.client, 403, INSUFFICIENT_ROLE),
    (None, 401, NOT_AUTHENTICATED),
])
def test_analytics_dishes__access_by_role__returns_200_or_403_or_401(
        client_by_role,
        role,
        expected_status,
        detail,
):
    client = client_by_role(role)

    response = client.get(ANALYTICS_DISHES_URL.format(start=start_date, end=end_date))

    assert response.status_code == expected_status

    data = response.json()

    if expected_status == 200:

        assert data["dish_order_stats"]["dishes"] == []

    else:
        assert data == {"detail": detail}


def test_analytics_sales__invalid_payload__returns_422(authenticated_client):
    client = authenticated_client(role=UserRole.staff)

    response = client.get(ANALYTICS_SALES_URL.format(start="invalid", end="invalid", interval="day"))

    assert response.status_code == 422


def test_analytics_dishes__invalid_payload__returns_422(authenticated_client):
    client = authenticated_client(role=UserRole.staff)

    response = client.get(ANALYTICS_DISHES_URL.format(start="invalid", end="invalid"))

    assert response.status_code == 422


def test_analytics_sales__incorrect_date_order__returns_400(authenticated_client):
    client = authenticated_client(role=UserRole.staff)

    with pytest.raises(ValidationError, match="start_date must be before or equal to end_date"):
        client.get(
            ANALYTICS_SALES_URL.format(
                start=end_date,
                end=start_date,
                interval="day",
            )
        )


def test_analytics_dishes__incorrect_date_order__returns_400(authenticated_client):
    client = authenticated_client(role=UserRole.staff)

    with pytest.raises(ValidationError, match="start_date must be before or equal to end_date"):
        client.get(
            ANALYTICS_DISHES_URL.format(
                start=end_date,
                end=start_date,
            )
        )
