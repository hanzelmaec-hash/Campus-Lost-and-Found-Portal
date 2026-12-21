
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { useNavigate, useParams, Link } from "react-router-dom";

import { createClaim } from "../services/api";
import type { ClaimInput } from "../types/claim";

function SubmitClaim() {

    const { id } = useParams();
    const navigate = useNavigate();

    // Store the student's information
    const [claim, setClaim] = useState<ClaimInput>({
        item_id: Number(id),
        claimant_name: "",
        student_id: "",
        contact_number: "",
        claim_description: "",
        claim_status: "Pending"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Update input values
    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {

        const { name, value } = e.target;

        setClaim({
            ...claim,
            [name]: value
        });
    };

    // Submit the claim
    const handleSubmit = async (
        e: FormEvent<HTMLFormElement>
    ) => {

        e.preventDefault();
        setError("");

        // Check required information
        if (
            !claim.claimant_name.trim() ||
            !claim.student_id.trim() ||
            !claim.contact_number.trim() ||
            !claim.claim_description.trim()
        ) {
            setError("Please complete all required fields.");
            return;
        }

        // Validate contact number
        if (!/^09\d{9}$/.test(claim.contact_number)) {
            setError("Enter a valid 11-digit Philippine mobile number.");
            return;
        }

        // Validate student ID
        if (!/^\d{4}-\d{4}$/.test(claim.student_id)) {
            setError("Student ID must follow the format 0000-0000 (for example, 2026-0001).");
            return;
        }

        try {

            setLoading(true);

            await createClaim(claim);

            alert("Your claim has been submitted successfully!");

            navigate("/items");

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to submit your claim."
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="form-page">

            <div className="form-heading">

                <h1>Submit a Claim</h1>

                <p>
                    Provide your information to claim this found item.
                </p>

            </div>

            <form
                className="item-form"
                onSubmit={handleSubmit}
            >

                <div className="form-group">

                    <label>Full Name</label>

                    <input
                        type="text"
                        name="claimant_name"
                        placeholder="Enter your full name"
                        value={claim.claimant_name}
                        onChange={handleChange}
                        required
                    />

                </div>

                <div className="form-group">

                    <label>Student ID</label>

                    <input
                        type="text"
                        name="student_id"
                        placeholder="Example: 2026-0001"
                        maxLength={9}
                        value={claim.student_id}
                        onChange={handleChange}
                        required
                    />

                </div>

                <div className="form-group">

                    <label>Contact Number</label>

                    <input
                        type="tel"
                        name="contact_number"
                        placeholder="09XXXXXXXXX"
                        value={claim.contact_number}
                        onChange={handleChange}
                        maxLength={11}
                        required
                    />

                </div>

                <div className="form-group">

                    <label>Why are you claiming this item?</label>

                    <textarea
                        name="claim_description"
                        placeholder="Describe the item and provide details that can help verify your ownership..."
                        value={claim.claim_description}
                        onChange={handleChange}
                        required
                    />

                </div>

                {error && (

                    <div className="form-error">
                        {error}
                    </div>

                )}

                <div className="form-actions">

                    <Link
                        to={`/items/${id}`}
                        className="cancel-button"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        className="submit-button"
                        disabled={loading}
                    >

                        {loading ? "Submitting..." : "Submit Claim"}

                    </button>

                </div>

            </form>

        </div>

    );
}

export default SubmitClaim;
