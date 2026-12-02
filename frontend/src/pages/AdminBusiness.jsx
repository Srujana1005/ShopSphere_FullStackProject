
import { useState, useRef } from "react";

import {
    getDailyBusiness,
    getMonthlyBusiness,
    getYearlyBusiness,
    getOverallBusiness
} from "../services/adminBusinessService";

import CustomModal from "../components/CustomModal";

import "./AdminBusiness.css";

// =====================================================
// DATE HELPERS
// =====================================================

const today = new Date();

const CURRENT_YEAR = today.getFullYear();
const CURRENT_MONTH = today.getMonth() + 1;

const getLocalDate = () => {
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const TODAY = getLocalDate();

const formatCurrency = (amount) => {
    return `₹ ${Number(amount ?? 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
};

const MONTHS = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

function AdminBusiness() {

    const [business, setBusiness] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [reportType, setReportType] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState("");

    const [selectedDate, setSelectedDate] = useState(TODAY);
    const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH);
    const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);

    // Prevent older API responses from replacing newer reports
    const requestId = useRef(0);

    const availableYears = Array.from(
        { length: CURRENT_YEAR - 1999 },
        (_, index) => CURRENT_YEAR - index
    );

    const availableMonths = MONTHS.slice(
        0,
        Number(selectedYear) === CURRENT_YEAR
            ? CURRENT_MONTH
            : 12
    );

    // =====================================================
    // CLEAR PREVIOUS REPORT
    // =====================================================

    const clearReport = () => {
        requestId.current++;

        setBusiness(null);
        setReportType("");
        setError("");
        setLoading(false);
    };

    // =====================================================
    // OPEN MODAL
    // =====================================================

    const openModal = (type) => {
        clearReport();

        setModalType(type);
        setModalOpen(true);
    };

    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const closeModal = () => {
        setModalOpen(false);
        setModalType("");
    };

    // =====================================================
    // RUN REPORT
    // =====================================================

    const runReport = async (apiCall, type) => {

        const currentRequest = ++requestId.current;

        try {
            setLoading(true);
            setError("");
            setBusiness(null);
            setReportType("");

            const data = await apiCall();

            // Ignore an older response
            if (currentRequest !== requestId.current) {
                return;
            }

            setBusiness(data);
            setReportType(type);

            closeModal();

        } catch (err) {

            if (currentRequest !== requestId.current) {
                return;
            }

            console.error(`${type} business error:`, err);

            setError(
                err.message || "Unable to load business report"
            );

        } finally {

            if (currentRequest === requestId.current) {
                setLoading(false);
            }
        }
    };

    // =====================================================
    // DAILY BUSINESS
    // =====================================================

    const handleDailyBusiness = () => {

        if (!selectedDate) {
            setError("Please select a date");
            return;
        }

        if (selectedDate > TODAY) {
            setError("Future dates are not allowed");
            return;
        }

        runReport(
            () => getDailyBusiness(selectedDate),
            "daily"
        );
    };

    // =====================================================
    // MONTHLY BUSINESS
    // =====================================================

    const handleMonthlyBusiness = () => {

        const month = Number(selectedMonth);
        const year = Number(selectedYear);

        if (!month || !year) {
            setError("Please select month and year");
            return;
        }

        if (
            year > CURRENT_YEAR ||
            (year === CURRENT_YEAR && month > CURRENT_MONTH)
        ) {
            setError("Future months are not allowed");
            return;
        }

        runReport(
            () => getMonthlyBusiness(month, year),
            "monthly"
        );
    };

    // =====================================================
    // YEARLY BUSINESS
    // =====================================================

    const handleYearlyBusiness = () => {

        const year = Number(selectedYear);

        if (!year || year > CURRENT_YEAR) {
            setError("Future years are not allowed");
            return;
        }

        runReport(
            () => getYearlyBusiness(year),
            "yearly"
        );
    };

    // =====================================================
    // OVERALL BUSINESS
    // =====================================================

    const handleOverallBusiness = () => {

        setModalOpen(false);
        setModalType("");

        runReport(
            getOverallBusiness,
            "overall"
        );
    };

    // =====================================================
    // CATEGORY SALES
    // =====================================================

    const renderCategorySales = (title, categorySales, emptyMessage) => {

        const entries = Object.entries(categorySales || {});

        return (
            <div className="business-section">

                <h2>{title}</h2>

                {entries.length > 0 ? (

                    <div className="business-list">

                        {entries.map(([category, quantity]) => (

                            <div
                                className="business-row"
                                key={category}
                            >
                                <span>{category}</span>
                                <strong>{quantity}</strong>
                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="no-business">
                        {emptyMessage}
                    </div>

                )}

            </div>
        );
    };

    // =====================================================
    // SUMMARY CARD
    // =====================================================

    const renderSummaryCard = (label, amount) => (

        <div className="business-summary-card">

            <span>{label}</span>
            <h2>{formatCurrency(amount)}</h2>

        </div>
    );

    // =====================================================
    // REPORT DETAILS
    // =====================================================

    const renderDetail = (label, value) => (

        <div className="business-row" key={label}>

            <span>{label}</span>
            <strong>{value}</strong>

        </div>
    );

    // =====================================================
    // REPORT CONTENT
    // =====================================================

    const renderReport = () => {

        if (!business || !reportType) {
            return null;
        }

        let heading = "";
        let subtitle = "";
        let revenueLabel = "";
        let revenue = 0;
        let details = [];
        let categoryTitle = "";
        let emptyMessage = "";

        switch (reportType) {

            case "daily":

                heading = "Daily Business Report";
                subtitle = `Date: ${selectedDate}`;
                revenueLabel = "Daily Revenue";
                revenue = business.totalRevenue;

                details = [
                    ["Date", selectedDate],
                    ["Daily Revenue", formatCurrency(business.totalRevenue)]
                ];

                categoryTitle = "Daily Category Sales";
                emptyMessage = "No sales for this date.";

                break;

            case "monthly":

                heading = "Monthly Business Report";
                subtitle = `${MONTHS[selectedMonth - 1]} ${selectedYear}`;
                revenueLabel = "Monthly Revenue";
                revenue = business.totalRevenue;

                details = [
                    ["Month", MONTHS[selectedMonth - 1]],
                    ["Year", selectedYear],
                    ["Monthly Revenue", formatCurrency(business.totalRevenue)]
                ];

                categoryTitle = "Monthly Category Sales";
                emptyMessage = "No sales for this month.";

                break;

            case "yearly":

                heading = "Yearly Business Report";
                subtitle = `Year: ${selectedYear}`;
                revenueLabel = "Yearly Revenue";
                revenue = business.totalRevenue;

                details = [
                    ["Year", selectedYear],
                    ["Yearly Revenue", formatCurrency(business.totalRevenue)]
                ];

                categoryTitle = "Yearly Category Sales";
                emptyMessage = "No sales for this year.";

                break;

            case "overall":

                heading = "Overall Business Report";
                subtitle = "Complete business performance";
                categoryTitle = "Overall Category Sales";
                emptyMessage = "No overall sales available.";

                break;

            default:
                return null;
        }

        return (

            <div className="report-container">

                <div className="report-heading">

                    <h2>{heading}</h2>
                    <p>{subtitle}</p>

                </div>

                <div className="business-summary">

                    {reportType === "overall" ? (

                        <>
                            {renderSummaryCard(
                                "Total Business",
                                business.totalBusiness
                            )}

                            {renderSummaryCard(
                                "Total Revenue",
                                business.totalRevenue
                            )}
                        </>

                    ) : (

                        renderSummaryCard(
                            revenueLabel,
                            revenue
                        )

                    )}

                </div>

                <div className="business-section">

                    <h2>
                        {reportType === "overall"
                            ? "Overall Details"
                            : `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Details`
                        }
                    </h2>

                    <div className="business-list">

                        {reportType === "overall" ? (

                            <>
                                {renderDetail(
                                    "Total Business",
                                    formatCurrency(business.totalBusiness)
                                )}

                                {renderDetail(
                                    "Total Revenue",
                                    formatCurrency(business.totalRevenue)
                                )}
                            </>

                        ) : (

                            details.map(([label, value]) =>
                                renderDetail(label, value)
                            )

                        )}

                    </div>

                </div>

                {renderCategorySales(
                    categoryTitle,
                    business.categorySales,
                    emptyMessage
                )}

            </div>
        );
    };

    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="admin-business">

            <div className="business-page-header">

                <div>

                    <h2>Business Overview</h2>

                    <p>
                        Monitor your ShopSphere business performance
                    </p>

                </div>

            </div>

            {/* ERROR */}

            {error && (

                <div className="business-error">
                    {error}
                </div>

            )}

            {/* REPORT BUTTONS */}

            <div className="business-filter-buttons">

                <button
                    className={reportType === "daily" ? "active" : ""}
                    onClick={() => openModal("daily")}
                    disabled={loading}
                >
                    Daily
                </button>

                <button
                    className={reportType === "monthly" ? "active" : ""}
                    onClick={() => openModal("monthly")}
                    disabled={loading}
                >
                    Monthly
                </button>

                <button
                    className={reportType === "yearly" ? "active" : ""}
                    onClick={() => openModal("yearly")}
                    disabled={loading}
                >
                    Yearly
                </button>

                <button
                    className={reportType === "overall" ? "active" : ""}
                    onClick={handleOverallBusiness}
                    disabled={loading}
                >
                    Overall
                </button>

            </div>

            {/* LOADING */}

            {loading && (

                <div className="business-loading">
                    Loading report...
                </div>

            )}

            {/* EMPTY STATE */}

            {!loading && !business && !error && !modalOpen && (

                <div className="empty-report">

                    <h3>Select a Business Report</h3>

                    <p>
                        Choose Daily, Monthly, Yearly or Overall
                        to view the report.
                    </p>

                </div>

            )}

            {/* SINGLE REPORT DISPLAY */}

            {!loading && business && reportType && renderReport()}

            {/* DAILY MODAL */}

            <CustomModal
                isOpen={modalOpen && modalType === "daily"}
                onClose={closeModal}
                title="Daily Business"
            >

                <div className="modal-form">

                    <label>Select Date</label>

                    <input
                        type="date"
                        value={selectedDate}
                        max={TODAY}
                        onChange={(e) =>
                            setSelectedDate(e.target.value)
                        }
                    />

                    <button
                        onClick={handleDailyBusiness}
                        disabled={!selectedDate || selectedDate > TODAY}
                    >
                        Get Daily Report
                    </button>

                </div>

            </CustomModal>

            {/* MONTHLY MODAL */}

            <CustomModal
                isOpen={modalOpen && modalType === "monthly"}
                onClose={closeModal}
                title="Monthly Business"
            >

                <div className="modal-form">

                    <label>Select Month</label>

                    <select
                        value={selectedMonth}
                        onChange={(e) =>
                            setSelectedMonth(Number(e.target.value))
                        }
                    >

                        {availableMonths.map((month, index) => (

                            <option
                                key={month}
                                value={index + 1}
                            >
                                {month}
                            </option>

                        ))}

                    </select>

                    <label>Select Year</label>

                    <select
                        value={selectedYear}
                        onChange={(e) => {

                            const year = Number(e.target.value);

                            setSelectedYear(year);

                            if (
                                year === CURRENT_YEAR &&
                                selectedMonth > CURRENT_MONTH
                            ) {
                                setSelectedMonth(CURRENT_MONTH);
                            }

                        }}
                    >

                        {availableYears.map((year) => (

                            <option key={year} value={year}>
                                {year}
                            </option>

                        ))}

                    </select>

                    <button
                        onClick={handleMonthlyBusiness}
                        disabled={loading}
                    >
                        Get Monthly Report
                    </button>

                </div>

            </CustomModal>

            {/* YEARLY MODAL */}

            <CustomModal
                isOpen={modalOpen && modalType === "yearly"}
                onClose={closeModal}
                title="Yearly Business"
            >

                <div className="modal-form">

                    <label>Select Year</label>

                    <select
                        value={selectedYear}
                        onChange={(e) =>
                            setSelectedYear(Number(e.target.value))
                        }
                    >

                        {availableYears.map((year) => (

                            <option key={year} value={year}>
                                {year}
                            </option>

                        ))}

                    </select>

                    <button
                        onClick={handleYearlyBusiness}
                        disabled={loading}
                    >
                        Get Yearly Report
                    </button>

                </div>

            </CustomModal>

        </div>
    );
}

export default AdminBusiness;
