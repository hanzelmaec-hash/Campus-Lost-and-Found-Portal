import { useEffect, useState } from "react";

import {
    getClaims,
    updateClaim,
    deleteClaim
} from "../services/api";

import type { Claim } from "../types/claim";

function Claims() {

    const [claims, setClaims] = useState<Claim[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    // The claim being viewed (null = closed)
    const [viewing, setViewing] = useState<Claim | null>(null);

    // Get claims from the database
    const fetchClaims = async () => {

        try {
            setError("");

            const data = await getClaims();

            setClaims(data);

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
                c.claim_status === "Approved"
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

    return (
        <div className="claims-page">

            <div className="page-heading">
                <div>
                    <h1>Claims Management</h1>
                    <p>Review and manage submitted item claims.</p>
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
                        aria-label="Claim details"
                        style={{
                            background: "#fff", color: "#222", borderRadius: 12, padding: 24,
                            width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto",
                            overflowWrap: "anywhere"
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>Claim #{viewing.claim_id}</h2>
                        <p><strong>Item:</strong> {viewing.item_name || `Item #${viewing.item_id}`}</p>
                        <p><strong>Claimant:</strong> {viewing.claimant_name}</p>
                        <p><strong>Student ID:</strong> {viewing.student_id}</p>
                        <p><strong>Contact:</strong> {viewing.contact_number}</p>
                        <p><strong>Description:</strong> {viewing.claim_description}</p>
                        <p><strong>Status:</strong> {viewing.claim_status}</p>
                        <p><strong>Proof photo:</strong></p>

                        {viewing.proof_image ? (
                            <img
                                src={viewing.proof_image}
                                alt="Proof submitted by claimant"
                                style={{ display: "block", maxWidth: "100%", marginBottom: 16 }}
                            />
                        ) : (
                            <p>No photo was submitted with this claim.</p>
                        )}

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
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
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
            {!loading && !error && claims.length === 0 && (
                <p className="message">
                    No claims have been submitted yet.
                </p>
            )}

            {/* NO SEARCH RESULTS */}
            {!loading && !error && claims.length > 0 && filteredClaims.length === 0 && (
                <p className="message">
                    No claims match your search.
                </p>
            )}

            {/* CLAIMS TABLE */}
            {!loading && !error && filteredClaims.length > 0 && (

                <div className="table-container" style={{ overflowX: "auto" }}>

                    <table>

                        <thead>
                            <tr>
                                <th>Claim ID</th>
                                <th>Item</th>
                                <th>Claimant</th>
                                <th>Student ID</th>
                                <th>Contact</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredClaims.map((claim) => (

                                <tr key={claim.claim_id}>

                                    <td>{claim.claim_id}</td>

                                    <td style={{ whiteSpace: "nowrap" }}>{claim.item_name || `Item #${claim.item_id}`}</td>

                                    <td>{claim.claimant_name}</td>

                                    <td>{claim.student_id}</td>

                                    <td>{claim.contact_number}</td>

                                    <td>{claim.claim_description}</td>

                                    <td>
                                        <span className={
                                            `claim-status ${claim.claim_status.toLowerCase()}`
                                        }>
                                            {claim.claim_status}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="claim-actions" style={{ display: "flex", flexWrap: "nowrap", gap: 8 }}>

                                            <button className="approve-button" onClick={() => setViewing(claim)}>
                                                        View
                                                    </button>


                                                {claim.claim_status === "Pending" && (
                                                    <>
                                                        <button
                                                            className="approve-button"
                                                            disabled={isTaken(claim)}
                                                            title={isTaken(claim) ? "Item already claimed" : undefined}
                                                            onClick={() =>
                                                                handleStatusChange(
                                                                    claim,
                                                                    "Approved"
                                                                )
                                                            }
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="reject-button"
                                                            onClick={() =>
                                                                handleStatusChange(
                                                                    claim,
                                                                    "Rejected"
                                                                )
                                                            }
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}

                                                <button
                                                    className="delete-button"
                                                    onClick={() =>
                                                        handleDelete(claim.claim_id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                        </div>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>
            )}

            {!loading && !error && (
                <p className="item-count">
                    Showing {filteredClaims.length} of {claims.length} claims
                </p>
            )}

        </div>
    );
}

export default Claims;