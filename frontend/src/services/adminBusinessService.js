const API_URL = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/admin/business`;


// =====================================================
// DAILY BUSINESS
// =====================================================

export const getDailyBusiness = async (date) => {

    const response = await fetch(
        `${API_URL}/daily?date=${date}`,
        {
            method: "GET",

            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Failed to load daily business"
        );
    }

    return data;
};


// =====================================================
// MONTHLY BUSINESS
// =====================================================

export const getMonthlyBusiness = async (
    month,
    year
) => {

    const response = await fetch(
        `${API_URL}/monthly?month=${month}&year=${year}`,
        {
            method: "GET",

            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Failed to load monthly business"
        );
    }

    return data;
};


// =====================================================
// YEARLY BUSINESS
// =====================================================

export const getYearlyBusiness = async (year) => {

    const response = await fetch(
        `${API_URL}/yearly?year=${year}`,
        {
            method: "GET",

            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Failed to load yearly business"
        );
    }

    return data;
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

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Failed to load overall business"
        );
    }

    return data;
};