
const API_URL = `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"
}/admin/business`;

// Safely read API responses
const handleResponse = async (response, defaultMessage) => {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data?.error || data?.message || defaultMessage
        );
    }

    return data;
};

// =====================================================
// DAILY BUSINESS
// =====================================================

export const getDailyBusiness = async (date) => {
    if (!date) {
        throw new Error("Please select a date");
    }

    const response = await fetch(
        `${API_URL}/daily?date=${encodeURIComponent(date)}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    return handleResponse(
        response,
        "Failed to load daily business"
    );
};

// =====================================================
// MONTHLY BUSINESS
// =====================================================

export const getMonthlyBusiness = async (month, year) => {
    if (
        !Number.isInteger(Number(month)) ||
        !Number.isInteger(Number(year)) ||
        month < 1 ||
        month > 12
    ) {
        throw new Error("Invalid month or year");
    }

    const response = await fetch(
        `${API_URL}/monthly?month=${Number(month)}&year=${Number(year)}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    return handleResponse(
        response,
        "Failed to load monthly business"
    );
};

// =====================================================
// YEARLY BUSINESS
// =====================================================

export const getYearlyBusiness = async (year) => {
    if (!Number.isInteger(Number(year))) {
        throw new Error("Invalid year");
    }

    const response = await fetch(
        `${API_URL}/yearly?year=${Number(year)}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    return handleResponse(
        response,
        "Failed to load yearly business"
    );
};

// =====================================================
// OVERALL BUSINESS
// =====================================================

export const getOverallBusiness = async () => {
    const response = await fetch(
        `${API_URL}/overall`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    return handleResponse(
        response,
        "Failed to load overall business"
    );
};
