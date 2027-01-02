import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

import { getItemById, updateItem } from "../services/api";
import type { ItemInput } from "../types/item";

function EditItem() {

    const { id } = useParams();
    const navigate = useNavigate();
    const originalLrn = useRef<string | undefined>(undefined);

    const [item, setItem] = useState<ItemInput>({
        item_name: "",
        description: "",
        category: "",
        location: "",
        date_reported: "",
        item_type: "Lost",
        status: "Open"
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Get existing item information
    useEffect(() => {

        const fetchItem = async () => {

            try {
                if (!id || !/^\d+$/.test(id)) {
                    throw new Error("Invalid item ID.");
                }

                const data = await getItemById(Number(id));

                setItem({
                    item_name: data.item_name,
                    description: data.description,
                    category: data.category,
                    location: data.location,
                    date_reported: data.date_reported.substring(0, 10),
                    item_type: data.item_type,
                    status: data.status,
                    returner_name: data.returner_name ?? "",
                    returner_school_id: data.returner_school_id ?? "",
                    returner_year_level: data.returner_year_level ?? "",
                    returner_section: data.returner_section ?? "",
                    returner_contact_number: data.returner_contact_number ?? ""
                });
                originalLrn.current = data.returner_school_id;

            } catch (err) {

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load item."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchItem();

    }, [id]);

    // Update form values
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        const nextValue = name === "returner_school_id"
            ? value.replace(/\D/g, "").slice(0, 12)
            : value;

        setItem({
            ...item,
            [name]: nextValue
        });
    };

    // Save updated information
    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {

        e.preventDefault();
        setError("");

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

        const lrn = item.returner_school_id ?? "";
        const unchangedLegacyLrn = lrn === originalLrn.current && lrn !== "";
        if (lrn && !/^\d{12}$/.test(lrn) && !unchangedLegacyLrn) {
            setError("Learner Reference Number (LRN) must contain exactly 12 digits.");
            return;
        }

        try {
            setSaving(true);

            await updateItem(Number(id), {
                ...item,
                returner_school_id: item.returner_school_id || undefined,
                returner_contact_number: item.returner_contact_number || undefined
            });

            alert("Item successfully updated!");

            navigate("/items");

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update item."
            );

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading item information...</p>;
    }

    if (error && !item.item_name) {
        return (
            <div>
                <p className="form-error">{error}</p>
                <Link to="/items">Back to Items</Link>
            </div>
        );
    }

    return (
        <div className="form-page">

            <div className="form-heading">
                <h1>Edit Item</h1>
                <p>Update the reported item's information.</p>
            </div>

            <form onSubmit={handleSubmit} className="item-form">

                <div className="form-group">
                    <label>Item Name</label>
                    <input
                        type="text"
                        name="item_name"
                        value={item.item_name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        name="description"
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
                            <option value="Lost">Lost</option>
                            <option value="Found">Found</option>
                        </select>
                    </div>

                </div>

                <div className="form-group">
                    <label>Status</label>
                    <select
                        name="status"
                        value={item.status}
                        onChange={handleChange}
                    >
                        <option value="Open">Open</option>
                        <option value="Awaiting Owner">Awaiting Owner</option>
                        <option value="Claimed">Claimed</option>
                        <option value="Returned">Returned</option>
                    </select>
                </div>

                <h3>{item.item_type === "Lost" ? "Owner Details" : "Returner Details"}</h3>

                <div className="form-row">
                    <div className="form-group">
                        <label>Name</label>
                        <input
                            type="text"
                            name="returner_name"
                            value={item.returner_name ?? ""}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="form-group">
                        <label>Learner Reference Number (LRN)</label>
                        <input
                            type="text"
                            name="returner_school_id"
                            inputMode="numeric"
                            maxLength={12}
                            placeholder="Enter 12-digit LRN"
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
                            <optgroup label="Junior High School">
                                <option value="Grade 7">Grade 7</option>
                                <option value="Grade 8">Grade 8</option>
                                <option value="Grade 9">Grade 9</option>
                                <option value="Grade 10">Grade 10</option>
                            </optgroup>
                            <optgroup label="Senior High School">
                                <option value="Grade 11">Grade 11</option>
                                <option value="Grade 12">Grade 12</option>
                            </optgroup>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Section</label>
                        <input
                            type="text"
                            name="returner_section"
                            placeholder="Enter section name"
                            value={item.returner_section ?? ""}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="form-group">
                        <label>Contact Number</label>
                        <input
                            type="text"
                            name="returner_contact_number"
                            placeholder="e.g. 09123456789"
                            pattern="[0-9]{11}"
                            maxLength={11}
                            value={item.returner_contact_number ?? ""}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                {error && (
                    <div className="form-error">{error}</div>
                )}

                <div className="form-actions">

                    <Link to="/items" className="cancel-button">
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        className="submit-button"
                        disabled={saving}
                    >
                        {saving ? "Updating..." : "Save Changes"}
                    </button>

                </div>

            </form>

        </div>
    );
}

export default EditItem;
