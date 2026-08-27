import { useState } from "react";

import {
    getDailyBusiness,
    getMonthlyBusiness,
    getYearlyBusiness,
    getOverallBusiness
} from "../services/adminBusinessService";

import CustomModal from "../components/CustomModal";

import "./AdminBusiness.css";


function AdminBusiness() {

    const [business, setBusiness] = useState(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [reportType, setReportType] = useState("");

    const [modalOpen, setModalOpen] = useState(false);

    const [modalType, setModalType] = useState("");

    const [selectedDate, setSelectedDate] = useState("");

    const [selectedMonth, setSelectedMonth] = useState(
        new Date().getMonth() + 1
    );

    const [selectedYear, setSelectedYear] = useState(
        new Date().getFullYear()
    );


    // =====================================================
    // OPEN REPORT MODAL
    // =====================================================

    const openModal = (type) => {

        // IMPORTANT:
        // Remove previous report immediately
        setBusiness(null);

        setReportType("");

        setError("");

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
    // DAILY BUSINESS
    // =====================================================

    const handleDailyBusiness = async () => {

        if (!selectedDate) {

            setError("Please select a date");

            return;
        }


        try {

            setLoading(true);

            setError("");

            const data =
                await getDailyBusiness(
                    selectedDate
                );


            setBusiness(data);

            setReportType("daily");

            closeModal();

        } catch (err) {

            console.error(
                "Daily business error:",
                err
            );

            setError(
                err.message ||
                "Unable to load daily business"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // MONTHLY BUSINESS
    // =====================================================

    const handleMonthlyBusiness = async () => {

        if (!selectedMonth || !selectedYear) {

            setError(
                "Please select month and year"
            );

            return;
        }


        try {

            setLoading(true);

            setError("");

            const data =
                await getMonthlyBusiness(
                    Number(selectedMonth),
                    Number(selectedYear)
                );


            setBusiness(data);

            setReportType("monthly");

            closeModal();

        } catch (err) {

            console.error(
                "Monthly business error:",
                err
            );

            setError(
                err.message ||
                "Unable to load monthly business"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // YEARLY BUSINESS
    // =====================================================

    const handleYearlyBusiness = async () => {

        if (!selectedYear) {

            setError(
                "Please enter a year"
            );

            return;
        }


        try {

            setLoading(true);

            setError("");

            const data =
                await getYearlyBusiness(
                    Number(selectedYear)
                );


            setBusiness(data);

            setReportType("yearly");

            closeModal();

        } catch (err) {

            console.error(
                "Yearly business error:",
                err
            );

            setError(
                err.message ||
                "Unable to load yearly business"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // OVERALL BUSINESS
    // =====================================================

    const handleOverallBusiness = async () => {

        // Clear previous report
        setBusiness(null);

        setReportType("");

        setError("");


        try {

            setLoading(true);

            const data =
                await getOverallBusiness();


            setBusiness(data);

            setReportType("overall");

        } catch (err) {

            console.error(
                "Overall business error:",
                err
            );

            setError(
                err.message ||
                "Unable to load overall business"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (

            <div className="admin-business">

                <div className="business-loading">

                    Loading report...

                </div>

            </div>
        );
    }


    return (

        <div className="admin-business">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="business-page-header">

                <div>

                    <h2>
                        Business Overview
                    </h2>

                    <p>
                        Monitor your ShopSphere business performance
                    </p>

                </div>

            </div>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="business-error">

                    {error}

                </div>
            )}


            {/* =================================================
                REPORT BUTTONS
            ================================================= */}

            <div className="business-filter-buttons">

                <button
                    className={
                        reportType === "daily"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        openModal("daily")
                    }
                >
                    Daily
                </button>


                <button
                    className={
                        reportType === "monthly"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        openModal("monthly")
                    }
                >
                    Monthly
                </button>


                <button
                    className={
                        reportType === "yearly"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        openModal("yearly")
                    }
                >
                    Yearly
                </button>


                <button
                    className={
                        reportType === "overall"
                            ? "active"
                            : ""
                    }
                    onClick={
                        handleOverallBusiness
                    }
                >
                    Overall
                </button>

            </div>


            {/* =================================================
                NO REPORT SELECTED
            ================================================= */}

            {!business && !error && (

                <div className="empty-report">

                    <h3>
                        Select a Business Report
                    </h3>

                    <p>
                        Choose Daily, Monthly, Yearly
                        or Overall to view the report.
                    </p>

                </div>
            )}


            {/* =================================================
                DAILY REPORT
            ================================================= */}

            {reportType === "daily" &&
             business && (

                <div className="report-container">


                    <div className="report-heading">

                        <h2>
                            Daily Business Report
                        </h2>

                        <p>
                            Date: {selectedDate}
                        </p>

                    </div>


                    {/* DAILY REVENUE */}

                    <div className="business-summary">

                        <div className="business-summary-card">

                            <span>
                                Daily Revenue
                            </span>

                            <h2>

                                ₹{" "}

                                {Number(
                                    business.totalRevenue ?? 0
                                ).toLocaleString(
                                    "en-IN"
                                )}

                            </h2>

                        </div>

                    </div>


                    {/* DAILY DETAILS */}

                    <div className="business-section">

                        <h2>
                            Daily Details
                        </h2>

                        <div className="business-list">

                            <div className="business-row">

                                <span>
                                    Date
                                </span>

                                <strong>
                                    {selectedDate}
                                </strong>

                            </div>


                            <div className="business-row">

                                <span>
                                    Daily Revenue
                                </span>

                                <strong>

                                    ₹{" "}

                                    {Number(
                                        business.totalRevenue ?? 0
                                    ).toLocaleString(
                                        "en-IN"
                                    )}

                                </strong>

                            </div>

                        </div>

                    </div>


                    {/* DAILY CATEGORY SALES */}

                    <div className="business-section">

                        <h2>
                            Daily Category Sales
                        </h2>

                        {business.categorySales &&
                         Object.keys(
                             business.categorySales
                         ).length > 0 ? (

                            <div className="business-list">

                                {Object.entries(
                                    business.categorySales
                                ).map(
                                    ([category, quantity]) => (

                                        <div
                                            className="business-row"
                                            key={category}
                                        >

                                            <span>
                                                {category}
                                            </span>

                                            <strong>
                                                {quantity}
                                            </strong>

                                        </div>

                                    )
                                )}

                            </div>

                        ) : (

                            <div className="no-business">

                                No sales for this date.

                            </div>

                        )}

                    </div>

                </div>
            )}


            {/* =================================================
                MONTHLY REPORT
            ================================================= */}

            {reportType === "monthly" &&
             business && (

                <div className="report-container">


                    <div className="report-heading">

                        <h2>
                            Monthly Business Report
                        </h2>

                        <p>
                            Month: {selectedMonth} / {selectedYear}
                        </p>

                    </div>


                    {/* MONTHLY REVENUE */}

                    <div className="business-summary">

                        <div className="business-summary-card">

                            <span>
                                Monthly Revenue
                            </span>

                            <h2>

                                ₹{" "}

                                {Number(
                                    business.totalRevenue ?? 0
                                ).toLocaleString(
                                    "en-IN"
                                )}

                            </h2>

                        </div>

                    </div>


                    {/* MONTHLY DETAILS */}

                    <div className="business-section">

                        <h2>
                            Monthly Details
                        </h2>

                        <div className="business-list">

                            <div className="business-row">

                                <span>
                                    Month
                                </span>

                                <strong>
                                    {selectedMonth}
                                </strong>

                            </div>


                            <div className="business-row">

                                <span>
                                    Year
                                </span>

                                <strong>
                                    {selectedYear}
                                </strong>

                            </div>


                            <div className="business-row">

                                <span>
                                    Monthly Revenue
                                </span>

                                <strong>

                                    ₹{" "}

                                    {Number(
                                        business.totalRevenue ?? 0
                                    ).toLocaleString(
                                        "en-IN"
                                    )}

                                </strong>

                            </div>

                        </div>

                    </div>


                    {/* MONTHLY CATEGORY SALES */}

                    <div className="business-section">

                        <h2>
                            Monthly Category Sales
                        </h2>

                        {business.categorySales &&
                         Object.keys(
                             business.categorySales
                         ).length > 0 ? (

                            <div className="business-list">

                                {Object.entries(
                                    business.categorySales
                                ).map(
                                    ([category, quantity]) => (

                                        <div
                                            className="business-row"
                                            key={category}
                                        >

                                            <span>
                                                {category}
                                            </span>

                                            <strong>
                                                {quantity}
                                            </strong>

                                        </div>

                                    )
                                )}

                            </div>

                        ) : (

                            <div className="no-business">

                                No sales for this month.

                            </div>

                        )}

                    </div>

                </div>
            )}


            {/* =================================================
                YEARLY REPORT
            ================================================= */}

            {reportType === "yearly" &&
             business && (

                <div className="report-container">


                    <div className="report-heading">

                        <h2>
                            Yearly Business Report
                        </h2>

                        <p>
                            Year: {selectedYear}
                        </p>

                    </div>


                    {/* YEARLY REVENUE */}

                    <div className="business-summary">

                        <div className="business-summary-card">

                            <span>
                                Yearly Revenue
                            </span>

                            <h2>

                                ₹{" "}

                                {Number(
                                    business.totalRevenue ?? 0
                                ).toLocaleString(
                                    "en-IN"
                                )}

                            </h2>

                        </div>

                    </div>


                    {/* YEARLY DETAILS */}

                    <div className="business-section">

                        <h2>
                            Yearly Details
                        </h2>

                        <div className="business-list">

                            <div className="business-row">

                                <span>
                                    Year
                                </span>

                                <strong>
                                    {selectedYear}
                                </strong>

                            </div>


                            <div className="business-row">

                                <span>
                                    Yearly Revenue
                                </span>

                                <strong>

                                    ₹{" "}

                                    {Number(
                                        business.totalRevenue ?? 0
                                    ).toLocaleString(
                                        "en-IN"
                                    )}

                                </strong>

                            </div>

                        </div>

                    </div>


                    {/* YEARLY CATEGORY SALES */}

                    <div className="business-section">

                        <h2>
                            Yearly Category Sales
                        </h2>

                        {business.categorySales &&
                         Object.keys(
                             business.categorySales
                         ).length > 0 ? (

                            <div className="business-list">

                                {Object.entries(
                                    business.categorySales
                                ).map(
                                    ([category, quantity]) => (

                                        <div
                                            className="business-row"
                                            key={category}
                                        >

                                            <span>
                                                {category}
                                            </span>

                                            <strong>
                                                {quantity}
                                            </strong>

                                        </div>

                                    )
                                )}

                            </div>

                        ) : (

                            <div className="no-business">

                                No sales for this year.

                            </div>

                        )}

                    </div>

                </div>
            )}


            {/* =================================================
                OVERALL REPORT
            ================================================= */}

            {reportType === "overall" &&
             business && (

                <div className="report-container">


                    <div className="report-heading">

                        <h2>
                            Overall Business Report
                        </h2>

                        <p>
                            Complete business performance
                        </p>

                    </div>


                    {/* OVERALL SUMMARY */}

                    <div className="business-summary">


                        {/* TOTAL BUSINESS */}

                        <div className="business-summary-card">

                            <span>
                                Total Business
                            </span>

                            <h2>

                                ₹{" "}

                                {Number(
                                    business.totalBusiness ?? 0
                                ).toLocaleString(
                                    "en-IN"
                                )}

                            </h2>

                        </div>


                        {/* TOTAL REVENUE */}

                        <div className="business-summary-card">

                            <span>
                                Total Revenue
                            </span>

                            <h2>

                                ₹{" "}

                                {Number(
                                    business.totalRevenue ?? 0
                                ).toLocaleString(
                                    "en-IN"
                                )}

                            </h2>

                        </div>

                    </div>


                    {/* OVERALL DETAILS */}

                    <div className="business-section">

                        <h2>
                            Overall Details
                        </h2>

                        <div className="business-list">

                            <div className="business-row">

                                <span>
                                    Total Business
                                </span>

                                <strong>

                                    ₹{" "}

                                    {Number(
                                        business.totalBusiness ?? 0
                                    ).toLocaleString(
                                        "en-IN"
                                    )}

                                </strong>

                            </div>


                            <div className="business-row">

                                <span>
                                    Total Revenue
                                </span>

                                <strong>

                                    ₹{" "}

                                    {Number(
                                        business.totalRevenue ?? 0
                                    ).toLocaleString(
                                        "en-IN"
                                    )}

                                </strong>

                            </div>

                        </div>

                    </div>


                    {/* OVERALL CATEGORY SALES */}

                    <div className="business-section">

                        <h2>
                            Overall Category Sales
                        </h2>

                        {business.categorySales &&
                         Object.keys(
                             business.categorySales
                         ).length > 0 ? (

                            <div className="business-list">

                                {Object.entries(
                                    business.categorySales
                                ).map(
                                    ([category, quantity]) => (

                                        <div
                                            className="business-row"
                                            key={category}
                                        >

                                            <span>
                                                {category}
                                            </span>

                                            <strong>
                                                {quantity}
                                            </strong>

                                        </div>

                                    )
                                )}

                            </div>

                        ) : (

                            <div className="no-business">

                                No overall sales available.

                            </div>

                        )}

                    </div>

                </div>
            )}


            {/* =================================================
                DAILY MODAL
            ================================================= */}

            <CustomModal
                isOpen={
                    modalOpen &&
                    modalType === "daily"
                }
                onClose={closeModal}
                title="Daily Business"
            >

                <div className="modal-form">

                    <label>
                        Select Date
                    </label>

                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) =>
                            setSelectedDate(
                                e.target.value
                            )
                        }
                    />


                    <button
                        onClick={
                            handleDailyBusiness
                        }
                    >
                        Get Daily Report
                    </button>

                </div>

            </CustomModal>


            {/* =================================================
                MONTHLY MODAL
            ================================================= */}

            <CustomModal
                isOpen={
                    modalOpen &&
                    modalType === "monthly"
                }
                onClose={closeModal}
                title="Monthly Business"
            >

                <div className="modal-form">

                    <label>
                        Select Month
                    </label>

                    <select
                        value={selectedMonth}
                        onChange={(e) =>
                            setSelectedMonth(
                                Number(e.target.value)
                            )
                        }
                    >

                        <option value={1}>
                            January
                        </option>

                        <option value={2}>
                            February
                        </option>

                        <option value={3}>
                            March
                        </option>

                        <option value={4}>
                            April
                        </option>

                        <option value={5}>
                            May
                        </option>

                        <option value={6}>
                            June
                        </option>

                        <option value={7}>
                            July
                        </option>

                        <option value={8}>
                            August
                        </option>

                        <option value={9}>
                            September
                        </option>

                        <option value={10}>
                            October
                        </option>

                        <option value={11}>
                            November
                        </option>

                        <option value={12}>
                            December
                        </option>

                    </select>


                    <label>
                        Select Year
                    </label>

                    <input
                        type="number"
                        value={selectedYear}
                        onChange={(e) =>
                            setSelectedYear(
                                Number(e.target.value)
                            )
                        }
                    />


                    <button
                        onClick={
                            handleMonthlyBusiness
                        }
                    >
                        Get Monthly Report
                    </button>

                </div>

            </CustomModal>


            {/* =================================================
                YEARLY MODAL
            ================================================= */}

            <CustomModal
                isOpen={
                    modalOpen &&
                    modalType === "yearly"
                }
                onClose={closeModal}
                title="Yearly Business"
            >

                <div className="modal-form">

                    <label>
                        Enter Year
                    </label>

                    <input
                        type="number"
                        value={selectedYear}
                        onChange={(e) =>
                            setSelectedYear(
                                Number(e.target.value)
                            )
                        }
                    />


                    <button
                        onClick={
                            handleYearlyBusiness
                        }
                    >
                        Get Yearly Report
                    </button>

                </div>

            </CustomModal>

        </div>
    );
}


export default AdminBusiness;