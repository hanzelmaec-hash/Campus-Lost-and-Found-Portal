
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

    // Get claims from the database
    const fetchClaims = async () => {

        try {
            setLoading(true);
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

    // Approve or reject a claim
    const handleStatusChange = async (
        claim: Claim,
        status: "Approved" | "Rejected"
    ) => {

        const confirmed = window.confirm(
            `Are you sure you want to ${status.toLowerCase()} this claim?`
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

            alert(`Claim ${status.toLowerCase()} successfully!`);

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

            alert("Claim successfully deleted!");

            await fetchClaims();

        } catch (err) {

            alert(
                err instanceof Error
                    ? err.message
                    : "Unable to delete claim."
            );
        }
    };

    return (
        <div className="claims-page">

            <div className="page-heading">
                <div>
                    <h1>Claims Management</h1>
                    <p>Review and manage submitted item claims.</p>
                </div>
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

            {/* CLAIMS TABLE */}
            {!loading && !error && claims.length > 0 && (

                <div className="table-container">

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

                            {claims.map((claim) => (

                                <tr key={claim.claim_id}>

                                    <td>{claim.claim_id}</td>

                                    <td>{claim.item_name || `Item #${claim.item_id}`}</td>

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
                                        <div className="claim-actions">

                                            {claim.claim_status === "Pending" && (
                                                <>
                                                    <button
                                                        className="approve-button"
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
                    Total claims: {claims.length}
                </p>
            )}

        </div>
    );
}

export default Claims;
