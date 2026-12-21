
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { createItem } from "../services/api";
import type { ItemInput } from "../types/item";

function AddItem() {

    const navigate = useNavigate();

    // Store form information
    const [item, setItem] = useState<ItemInput>({
        item_name: "",
        description: "",
        category: "",
        location: "",
        date_reported: new Date().toISOString().split("T")[0],
        item_type: "Lost",
        status: "Open"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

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

            await createItem(item);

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
