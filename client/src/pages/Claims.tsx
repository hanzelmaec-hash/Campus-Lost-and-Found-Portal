import { useEffect, useState } from "react";

import {
    getClaims,
    updateClaim,
    deleteClaim,
    markClaimAsClaimed,
    getReturnReports,
    updateReturnReportStatus,
    deleteReturnReport
} from "../services/api";

import type { Claim } from "../types/claim";
import type { ReturnReport, ReturnReportStatus } from "../types/returnReport";

function Claims() {

    const [claims, setClaims] = useState<Claim[]>([]);
    const [returnReports, setReturnReports] = useState<ReturnReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    // The claim being viewed (null = closed)
    const [viewing, setViewing] = useState<{ kind: "claim"; data: Claim } | { kind: "return"; data: ReturnReport } | null>(null);

    // Get claims from the database
    const fetchClaims = async () => {

        try {
            setError("");

            const [claimData, returnData] = await Promise.all([getClaims(), getReturnReports()]);
            setClaims(claimData);
            setReturnReports(returnData);

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load claims."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClaims();
    }, []);

    // Hide the success message after 3 seconds
    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(""), 3000);
        return () => clearTimeout(timer);
    }, [notice]);

    // True if another claimant is already approved for the same item
    const isTaken = (claim: Claim) =>
        claims.some(
            (c) =>
                c.item_id === claim.item_id &&
                c.claim_id !== claim.claim_id &&
                (c.claim_status === "Approved" || c.claim_status === "Claimed")
        );

    // Approve or reject a claim
    const handleStatusChange = async (
        claim: Claim,
        status: "Approved" | "Rejected"
    ) => {

        if (claim.claim_status === status) {
            alert(`Claim is already ${status.toLowerCase()}.`);
            return;
        }

        if (status === "Approved" && isTaken(claim)) {
            alert("This item is already claimed by another claimant.");
            return;
        }

        const action = status === "Approved" ? "approve" : "reject";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this claim?`
        );

        if (!confirmed) return;

        try {

            await updateClaim(claim.claim_id, {
                item_id: claim.item_id,
                claimant_name: claim.claimant_name,
                student_id: claim.student_id,
                contact_number: claim.contact_number,
                claim_description: claim.claim_description,
                claim_status: status
            });

            setNotice(`Claim ${status.toLowerCase()}.`);

            await fetchClaims();

        } catch (err) {

            alert(
                err instanceof Error
                    ? err.message
                    : "Unable to update claim."
            );
        }
    };

    // Delete a claim
    const handleDelete = async (id: number) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this claim?"
        );

        if (!confirmed) return;

        try {

            await deleteClaim(id);

            setNotice("Claim deleted.");

            await fetchClaims();

        } catch (err) {

            alert(
                err instanceof Error
                    ? err.message
                    : "Unable to delete claim."
            );
        }
    };

    const handleMarkClaimed = async (claim: Claim) => {
        if (!window.confirm("Has the original owner successfully received this item?")) return;
        try {
            await markClaimAsClaimed(claim.claim_id);
            setNotice("Handover confirmed. The item and claim are marked Claimed.");
            setViewing(null);
            await fetchClaims();
        } catch (err) {
            alert(err instanceof Error ? err.message : "Unable to mark this claim as claimed.");
        }
    };

    const handleReturnStatusChange = async (report: ReturnReport, status: ReturnReportStatus) => {
        const labels: Record<ReturnReportStatus, string> = { Pending: "approve this return report", Approved: "confirm that the owner received the item", Rejected: "reject this return report", Returned: "mark this report returned" };
        let rejectionReason: string | undefined;
        if (status === "Rejected") {
            const reason = window.prompt("Optional rejection reason:");
            if (reason === null) return;
            rejectionReason = reason.trim();
        }
        if (!window.confirm(`Are you sure you want to ${labels[status]}?`)) return;
        try {
            await updateReturnReportStatus(report.report_id, status, rejectionReason);
            setNotice(status === "Returned" ? "Return report completed and item marked Returned." : `Return report ${status.toLowerCase()}.`);
            setViewing(null);
            await fetchClaims();
        } catch (err) {
            alert(err instanceof Error ? err.message : "Unable to update return report.");
        }
    };

    const handleDeleteReturnReport = async (report: ReturnReport) => {
        if (!window.confirm(`Delete Return Report #${report.report_id}? It will be removed from this list while its database history is retained.`)) return;
        try {
            await deleteReturnReport(report.report_id);
            setNotice("Return report removed from the active list.");
            setViewing(null);
            await fetchClaims();
        } catch (err) {
            alert(err instanceof Error ? err.message : "Unable to delete this return report.");
        }
    };

    // POWER SEARCH: every word must match somewhere in the row
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);

    const filteredClaims = claims.filter((claim) => {
        const text = [
            claim.claim_id,
            claim.item_name || `Item #${claim.item_id}`,
            claim.claimant_name,
            claim.student_id,
            claim.contact_number,
            claim.claim_description,
            claim.claim_status
        ].join(" ").toLowerCase();

        return (
            words.every((word) => text.includes(word)) &&
            (statusFilter === "" || claim.claim_status === statusFilter)
        );
    });

    const filteredReturnReports = returnReports.filter((report) => {
        const text = [report.report_id, report.item_name, report.returnee_name, report.student_id,
            report.contact_number, report.report_description, report.report_status].join(" ").toLowerCase();
        return words.every((word) => text.includes(word)) && (statusFilter === "" || report.report_status === statusFilter);
    });
    const totalRecords = claims.length + returnReports.length;
    const filteredTotal = filteredClaims.length + filteredReturnReports.length;

    return (
        <div className="claims-page">

            <div className="page-heading">
                <div>
                    <h1>Claim Management</h1>
                    <p>Review ownership claims and found/return reports.</p>
                </div>
            </div>

            {/* VIEW CLAIM AND EVIDENCE */}
            {viewing && (
                <div
                    style={{
                        position: "fixed", inset: 0, zIndex: 1000, padding: 16,
                        background: "rgba(0, 0, 0, 0.5)",
                        display: "flex", alignItems: "center", justifyContent: "center"
                    }}
                    onClick={() => setViewing(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={viewing.kind === "claim" ? "Item claim details" : "Return Report details"}
                        style={{
                            background: "#fff", color: "#222", borderRadius: 12, padding: 24,
                            width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto",
                            overflowWrap: "anywhere"
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {viewing.kind === "claim" ? <>
                            <h2>Item Claim #{viewing.data.claim_id}</h2>
                            <p><strong>Item:</strong> {viewing.data.item_name || `Item #${viewing.data.item_id}`}</p>
                            <p><strong>Claimant / owner:</strong> {viewing.data.claimant_name}</p>
                            <p><strong>LRN:</strong> {viewing.data.student_id}</p>
                            <p><strong>Contact:</strong> {viewing.data.contact_number}</p>
                            <p><strong>Ownership details:</strong> {viewing.data.claim_description}</p>
                            <p><strong>Claim status:</strong> {viewing.data.claim_status}</p>
                            {viewing.data.item_status && <p><strong>Item status:</strong> {viewing.data.item_status === "Awaiting Owner" ? "Found - Awaiting Owner" : viewing.data.item_status}</p>}
                            {viewing.data.created_at && <p><strong>Submitted:</strong> {new Date(viewing.data.created_at).toLocaleString()}</p>}
                            {viewing.data.approved_at && <p><strong>Approved:</strong> {new Date(viewing.data.approved_at).toLocaleString()}</p>}
                            {viewing.data.rejected_at && <p><strong>Rejected:</strong> {new Date(viewing.data.rejected_at).toLocaleString()}</p>}
                            {viewing.data.claimed_at && <p><strong>Handover confirmed:</strong> {new Date(viewing.data.claimed_at).toLocaleString()}</p>}
                            <p><strong>Ownership proof:</strong></p>
                            {viewing.data.proof_image ? <img src={viewing.data.proof_image} alt="Proof submitted by claimant" style={{ display: "block", maxWidth: "100%", marginBottom: 16 }} /> : <p>No photo was submitted with this claim.</p>}
                        </> : <>
                            <h2>Return Report #{viewing.data.report_id}</h2>
                            <p><strong>Previously lost item:</strong> {viewing.data.item_name} (Item #{viewing.data.item_id})</p>
                            <p><strong>Returnee / finder:</strong> {viewing.data.returnee_name}</p>
                            <p><strong>Grade level:</strong> {viewing.data.grade_level}</p>
                            <p><strong>School ID / LRN:</strong> {viewing.data.student_id}</p>
                            {viewing.data.contact_number && <p><strong>Contact:</strong> {viewing.data.contact_number}</p>}
                            <p><strong>Finder report details:</strong> {viewing.data.report_description || "No additional description provided."}</p>
                            <p><strong>Submitted:</strong> {new Date(viewing.data.created_at).toLocaleString()}</p>
                            <p><strong>Report status:</strong> {viewing.data.report_status}</p>
                            {viewing.data.rejection_reason && <p><strong>Rejection reason:</strong> {viewing.data.rejection_reason}</p>}
                            {viewing.data.returned_at && <p><strong>Returned at:</strong> {new Date(viewing.data.returned_at).toLocaleString()}</p>}
                            <p><strong>Mandatory proof photo:</strong></p>
                            <img src={viewing.data.proof_image} alt="Photo proof attached to return report" style={{ display: "block", maxWidth: "100%", marginBottom: 16 }} />
                        </>}

                        <button className="reject-button" onClick={() => setViewing(null)}>
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* SUCCESS MESSAGE */}
            {notice && (
                <p
                    role="status"
                    style={{
                        background: "#edf5ee",
                        color: "#3f6b4a",
                        padding: "12px 16px",
                        borderRadius: 8
                    }}
                >
                    {notice}
                </p>
            )}

            {/* SEARCH AND FILTER */}
            <div className="filter-section" style={{ display: "flex", gap: 12 }}>

                <input
                    type="text"
                    placeholder="Search item, claimant, student ID, contact..."
                    style={{ flex: 1, minWidth: 0 }}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />

                <select
                    value={statusFilter}
                    style={{ width: 200, flex: "none" }}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Returned">Returned</option>
                    <option value="Claimed">Claimed</option>
                </select>

            </div>

            {/* LOADING */}
            {loading && (
                <p className="message">Loading claims...</p>
            )}

            {/* ERROR */}
            {!loading && error && (
                <p className="error-message">{error}</p>
            )}

            {/* EMPTY STATE */}
            {!loading && !error && totalRecords === 0 && (
                <p className="message">
                    No claims or found/return reports have been submitted yet.
                </p>
            )}

            {/* NO SEARCH RESULTS */}
            {!loading && !error && totalRecords > 0 && filteredTotal === 0 && (
                <p className="message">
                    No submissions match your search.
                </p>
            )}

            {/* CLAIM CARDS */}
            {!loading && !error && (filteredClaims.length > 0 || filteredReturnReports.length > 0) && (

                <div className="management-card-grid claim-card-grid">
                    {filteredClaims.length > 0 && <div className="management-section-label">Item Claims · ownership requests</div>}
                    {filteredClaims.map((claim) => (
                        <article className="management-card claim-card" key={claim.claim_id}>
                            <div className="management-card-body">
                                <div className="card-badge-row">
                                    <span className="claim-id-label">Claim #{claim.claim_id}</span>
                                    <span className={`claim-status ${claim.claim_status.toLowerCase()}`}>{claim.claim_status}</span>
                                </div>
                                <h2>{claim.item_name || `Item #${claim.item_id}`}</h2>
                                {claim.item_status && <p className="return-report-note">Item status: {claim.item_status === "Awaiting Owner" ? "Found - Awaiting Owner" : claim.item_status}</p>}
                                {claim.created_at && <p className="return-report-note">Submitted {new Date(claim.created_at).toLocaleString()}</p>}
                                <div className="claim-info-grid">
                                    <p><span>Claimant</span>{claim.claimant_name}</p>
                                    <p><span>Student ID / LRN</span>{claim.student_id}</p>
                                    <p><span>Contact</span>{claim.contact_number}</p>
                                </div>
                                <div className="claim-description"><span>Description</span><p>{claim.claim_description}</p></div>
                                <div className="management-card-actions">
                                    <button className="card-view-button" onClick={() => setViewing({ kind: "claim", data: claim })}>View</button>
                                    {claim.claim_status === "Pending" && (
                                        <>
                                            <button className="approve-button" disabled={isTaken(claim)} title={isTaken(claim) ? "Item already claimed" : undefined} onClick={() => handleStatusChange(claim, "Approved")}>Approve</button>
                                            <button className="reject-button" onClick={() => handleStatusChange(claim, "Rejected")}>Reject</button>
                                        </>
                                    )}
                                    {claim.claim_status === "Approved" && (
                                        <button className="approve-button" onClick={() => handleMarkClaimed(claim)}>Mark as Claimed</button>
                                    )}
                                    <button className="delete-button" onClick={() => handleDelete(claim.claim_id)}>Delete</button>
                                </div>
                            </div>
                        </article>
                    ))}
                    {filteredReturnReports.length > 0 && <div className="management-section-label">Return Report</div>}
                    {filteredReturnReports.map((report) => (
                        <article className="management-card claim-card return-report-card" key={`return-${report.report_id}`}>
                            <div className="management-card-body">
                                <div className="card-badge-row">
                                    <span className="claim-id-label">Return Report #{report.report_id}</span>
                                    <span className={`claim-status ${report.report_status.toLowerCase()}`}>{report.report_status}</span>
                                </div>
                                <h2>{report.item_name}</h2>
                                <div className="claim-info-grid">
                                    <p><span>Returnee / finder</span>{report.returnee_name}</p>
                                    <p><span>Grade level</span>{report.grade_level}</p>
                                    <p><span>School ID / LRN</span>{report.student_id}</p>
                                    {report.contact_number && <p><span>Contact</span>{report.contact_number}</p>}
                                </div>
                                <div className="claim-description"><span>Finder report details</span><p>{report.report_description || "No additional description provided."}</p></div>
                                {report.rejection_reason && <p className="return-report-note">Rejection reason: {report.rejection_reason}</p>}
                                <p className="return-report-note">Submitted {new Date(report.created_at).toLocaleString()}</p>
                                <div className="management-card-actions">
                                    <button className="card-view-button" onClick={() => setViewing({ kind: "return", data: report })}>View</button>
                                    {report.report_status === "Pending" && <button className="approve-button" onClick={() => handleReturnStatusChange(report, "Approved")}>Approve</button>}
                                    {(report.report_status === "Pending" || report.report_status === "Approved") && <button className="reject-button" onClick={() => handleReturnStatusChange(report, "Rejected")}>Reject</button>}
                                    {report.report_status === "Approved" && <button className="approve-button" onClick={() => handleReturnStatusChange(report, "Returned")}>Mark as Returned</button>}
                                    <button className="delete-button" onClick={() => handleDeleteReturnReport(report)}>Delete</button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {!loading && !error && (
                <p className="item-count">
                    Showing {filteredTotal} of {totalRecords} submissions
                </p>
            )}

        </div>
    );
}

export default Claims;
