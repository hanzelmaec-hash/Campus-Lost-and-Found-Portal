
import { useEffect, useState } from "react";

import { getDashboardStats } from "../services/api";
import RecentItems from "../components/RecentItems";

import type { DashboardResponse } from "../types/Dashboard";



function Dashboard() {

    const [data, setData] = useState<DashboardResponse | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    // Get dashboard data from the API
    useEffect(() => {

        const fetchDashboard = async () => {

            try {

                setLoading(true);

                const result = await getDashboardStats();

                setData(result);

            } catch (err) {

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load dashboard."
                );

            } finally {

                setLoading(false);

            }
        };

        fetchDashboard();

    }, []);

    // Loading state
    if (loading) {
        return (
            <div className="dashboard-page">
                <p className="message">Loading dashboard...</p>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="dashboard-page">
                <p className="error-message">{error}</p>
            </div>
        );
    }

    if (!data) {
        return <p className="message">No dashboard data available.</p>;
    }

    const stats = data.statistics;

    return (

        <div className="dashboard-page">

            <div className="dashboard-heading">

                <div>
                    <h1>Dashboard</h1>

                    <p>
                        Lupon National Comprehensive High School · Lost Something? Let&apos;s Find It!
                    </p>
                </div>

            </div>

            {/* STATISTICS CARDS */}

            <div className="stats-grid">

                <div className="stats-card">

                    <div className="stats-icon green">
                        <span>📦</span>
                    </div>

                    <div>
                        <p>Total Items</p>
                        <h2>{stats.total_items}</h2>
                    </div>

                </div>

                <div className="stats-card">

                    <div className="stats-icon orange">
                        <span>🔍</span>
                    </div>

                    <div>
                        <p>Lost Items</p>
                        <h2>{stats.lost_items}</h2>
                    </div>

                </div>

                <div className="stats-card">

                    <div className="stats-icon blue">
                        <span>✓</span>
                    </div>

                    <div>
                        <p>Found Items</p>
                        <h2>{stats.found_items}</h2>
                    </div>

                </div>

                <div className="stats-card">

                    <div className="stats-icon yellow">
                        <span>⏳</span>
                    </div>

                    <div>
                        <p>Pending Claims</p>
                        <h2>{stats.pending_claims}</h2>
                    </div>

                </div>

            </div>

            {/* CLAIM STATISTICS */}

            <div className="claim-summary">

                <h2>Claims Overview</h2>

                <div className="claim-summary-grid">

                    <div>
                        <p>Pending</p>
                        <h2>{stats.pending_claims}</h2>
                    </div>

                    <div>
                        <p>Approved</p>
                        <h2>{stats.approved_claims}</h2>
                    </div>

                    <div>
                        <p>Rejected</p>
                        <h2>{stats.rejected_claims}</h2>
                    </div>

                </div>

            </div>

            {/* RECENT ITEMS */}

            <RecentItems />

        </div>

    );
}

export default Dashboard;
