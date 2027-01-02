import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { useNavigate, useParams, Link } from "react-router-dom";

import { createClaim, getItemById } from "../services/api";
import type { ClaimInput } from "../types/claim";
import type { Item } from "../types/item";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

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
        claim_status: "Pending",
        proof_image: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [item, setItem] = useState<Item | null>(null);
    const [itemLoading, setItemLoading] = useState(true);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const loadItem = async () => {
            try {
                if (!id || !/^\d+$/.test(id)) throw new Error("Invalid item ID.");
                const foundItem = await getItemById(Number(id));
                if (foundItem.item_type !== "Found" || foundItem.status !== "Open") {
                    throw new Error("This item is no longer available for claiming.");
                }
                setItem(foundItem);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Unable to load item.");
            } finally {
                setItemLoading(false);
            }
        };
        loadItem();
    }, [id]);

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

    // Read the chosen photo as text so it can be sent with the claim
    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {

        const input = e.target;
        const file = input.files?.[0];

        setError("");
        setClaim((current) => ({ ...current, proof_image: "" }));

        if (!file) return;

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            setError("Please upload a JPG or PNG image.");
            input.value = "";
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setError("The image must be 2 MB or smaller.");
            input.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            setClaim((current) => ({
                ...current,
                proof_image: reader.result as string
            }));
        };

        reader.onerror = () => setError("Unable to read the image.");

        reader.readAsDataURL(file);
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
        if (!/^\d{12}$/.test(claim.student_id)) {
            setError("Learner Reference Number (LRN) must contain exactly 12 digits.");
            return;
        }

        // Require a proof photo
        if (!claim.proof_image) {
            setError("Please upload a proof photo.");
            return;
        }

        try {

            setLoading(true);

            await createClaim(claim);

            setSuccess(true);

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
                    {item ? `Provide your information to claim ${item.item_name}.` : "Provide your information to claim this found item."}
                </p>

            </div>

            {itemLoading && <p className="message">Loading item...</p>}
            {success && (
                <div className="claim-success" role="status">
                    <strong>Claim submitted successfully.</strong>
                    <span>Your claim is pending review by the administrator.</span>
                    <button type="button" className="submit-button" onClick={() => navigate("/items")}>Back to Items</button>
                </div>
            )}

            {!itemLoading && item && !success && <form
                className="item-form"
                onSubmit={handleSubmit}
            >

                <div className="form-group">
                    <label htmlFor="claim-item-name">Item</label>
                    <input id="claim-item-name" type="text" value={item.item_name} readOnly />
                </div>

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

                    <label>Learner Reference Number (LRN)</label>

                    <input
                        type="text"
                        name="student_id"
                        pattern="[0-9]{12}"
                        maxLength={12}
                        placeholder="Enter 12-digit LRN"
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
                        pattern="[0-9]{11}"
                        maxLength={11}
                        value={claim.contact_number}
                        onChange={handleChange}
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

                <div className="form-group">

                    <label htmlFor="proof_image">Proof Photo</label>

                    <input
                        id="proof_image"
                        type="file"
                        accept="image/jpeg,image/png"
                        onChange={handleImageChange}
                        required
                    />

                        <small>
                        Upload an old photo of you with the item, or its receipt
                        or box. JPG or PNG, up to 2 MB.
                    </small>

                    {claim.proof_image && (
                        <img
                            src={claim.proof_image}
                            alt="Proof preview"
                            style={{ maxWidth: "100%", maxHeight: 240, objectFit: "contain" }}
                        />
                    )}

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

            </form>}

            {!itemLoading && !item && error && <p className="error-message">{error}</p>}

        </div>

    );
}

export default SubmitClaim;
