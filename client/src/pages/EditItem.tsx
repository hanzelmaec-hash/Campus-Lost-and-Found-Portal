
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

import { getItemById, updateItem } from "../services/api";
import type { ItemInput } from "../types/item";

function EditItem() {

    const { id } = useParams();
    const navigate = useNavigate();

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
                    status: data.status
                });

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

        setItem({
            ...item,
            [name]: value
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

        try {
            setSaving(true);

            await updateItem(Number(id), item);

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
                        <option value="Claimed">Claimed</option>
                        <option value="Returned">Returned</option>
                    </select>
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
