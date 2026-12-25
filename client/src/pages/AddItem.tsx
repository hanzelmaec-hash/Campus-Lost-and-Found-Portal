import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { createItem } from "../services/api";
import type { ItemInput } from "../types/item";

function AddItem() {

    const navigate = useNavigate();
    const formData = new FormData();

    // Store form information
    const [item, setItem] = useState<ItemInput>({
        item_name: "",
        description: "",
        category: "",
        location: "",
        date_reported: new Date().toISOString().split("T")[0],
        item_type: "Lost",
        status: "Open",
        returner_name: "",
        returner_school_id: "",
        returner_year_level: "",
        returner_course: "",
        returner_contact_number: "",
        proof_image:  null
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [proofImage, setProofImage] = useState<string | null>(null);

    // Update form values
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setItem({
            ...item,
            [name]: value
        });

    };

    // Submit form
    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setError("");

        // Client-side validation
        if (
            !item.item_name.trim() ||
            !item.description.trim() ||
            !item.category.trim() ||
            !item.location.trim() ||
            !item.date_reported
        ) {
            setError("Please complete all required fields.");
            return;
        }

        try {
            setLoading(true);

            await createItem({ ...item, proof_image: proofImage || null });

            alert("Item successfully reported!");

            navigate("/items");

        } catch (err) {

            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to save item.");
            }

        } finally {
            setLoading(false);
        }

        formData.append("item_name", item.item_name);

        if  (proofImage) {
           if (proofImage) formData.append("proof_image", proofImage);
        }
    };

    return (
        <div className="form-page">

            <div className="form-heading">
                <h1>Report an Item</h1>
                <p>Provide information about the lost or found item.</p>
            </div>

            <form onSubmit={handleSubmit} className="item-form">

                <div className="form-group">
                    <label>Item Name</label>

                    <input
                        type="text"
                        name="item_name"
                        placeholder="Enter item name"
                        value={item.item_name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>

                    <textarea
                        name="description"
                        placeholder="Describe the item..."
                        value={item.description}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-row">

                    <div className="form-group">
                        <label>Category</label>

                        <select
                            name="category"
                            value={item.category}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Category</option>
                            <option value="Electronics">Electronics</option>
                            <option value="ID">ID / Identification</option>
                            <option value="Clothing">Clothing</option>
                            <option value="Accessories">Accessories</option>
                            <option value="School Supplies">School Supplies</option>
                            <option value="Others">Others</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Location</label>

                        <input
                            type="text"
                            name="location"
                            placeholder="Where was it lost/found?"
                            value={item.location}
                            onChange={handleChange}
                            required
                        />
                    </div>

                </div>

                <div className="form-row">

                    <div className="form-group">
                        <label>Date Reported</label>

                        <input
                            type="date"
                            name="date_reported"
                            value={item.date_reported}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Item Type</label>

                        <select
                            name="item_type"
                            value={item.item_type}
                            onChange={handleChange}
                        >
                            <option value="Lost">Lost Item</option>
                            <option value="Found">Found Item</option>
                        </select>
                    </div>

                </div>

                <h3>{item.item_type === "Lost" ? "Owner Details" : "Returner Details"}</h3>

                <div className="form-row">

                    <div className="form-group">
                        <label>Name</label>

                        <input
                            type="text"
                            name="returner_name"
                            placeholder={item.item_type === "Lost" ? "Who lost the item?" : "Who turned in the item?"}
                            value={item.returner_name ?? ""}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>School ID</label>

                        <input
                            type="text"
                            name="returner_school_id"
                            placeholder="e.g. 2023-1234"
                            value={item.returner_school_id ?? ""}
                            onChange={handleChange}
                        />
                    </div>

                </div>

                                <div className="form-row">

                <div className="form-group">
                    <label>Year Level</label>

                    <select
                        name="returner_year_level"
                        value={item.returner_year_level ?? ""}
                        onChange={handleChange}
                    >
                        <option value="">Select Year Level</option>
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Course</label>

                    <input
                        type="text"
                        name="returner_course"
                        placeholder="e.g. BSIT"
                        value={item.returner_course ?? ""}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                        <label>Contact Number</label>

                    <input
                        type="text"
                        name="returner_contact_number"
                        placeholder="e.g. 09123456789"
                        value={item.returner_contact_number ?? ""}
                        onChange={handleChange}
                    />
                </div>

                </div>

                {/* Proof Image on its own row */}
                <div className="form-group">
                    <label>Proof image sample (Optional)</label>

                    <input
                        type="file"
                        accept="image/png, image/jpeg"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return setProofImage(null);

                            if (file.size > 2 * 1024 * 1024) {
                                alert("Image must be 2 MB or smaller.");
                                e.target.value = "";
                                return setProofImage(null);
                            }

                            const reader = new FileReader();
                            reader.onload = () => setProofImage(reader.result as string);
                            reader.readAsDataURL(file);
                        }}
                    />
                    <small>
                        Upload a photo as proof. PNG or JPEG, up to 4 MB
                    </small>
                </div>

                {error && (
                    <div className="form-error">
                        {error}
                    </div>
                )}

                <div className="form-actions">

                    <Link to="/items" className="cancel-button">
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        className="submit-button"
                        disabled={loading}
                    >
                        {loading ? "Saving..." : "Submit Item"}
                    </button>

                </div>

            </form>

        </div>
    );
}

export default AddItem;