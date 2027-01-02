import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import { deleteItem, getItemById } from "../services/api";
import type { Item } from "../types/item";

function ItemDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [item, setItem] = useState<Item | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const handleDelete = async () => {
        if (!item || !window.confirm("Are you sure you want to delete this item?")) return;

        try {
            await deleteItem(item.item_id);
            alert("Item successfully deleted!");
            navigate("/items");
        } catch (err) {
            alert(err instanceof Error ? err.message : "Unable to delete item.");
        }
    };


    useEffect(() => {

        const fetchItem = async () => {

            try {

                if (!id || !/^\d+$/.test(id)) {
                    throw new Error("Invalid item ID.");
                }

                const data = await getItemById(Number(id));

                setItem(data);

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

    if (loading) {
        return <p className="message">Loading item details...</p>;
    }

    if (error) {
        return (
            <div>
                <p className="error-message">{error}</p>
                <Link to="/items">Back to Items</Link>
            </div>
        );
    }

    if (!item) {
        return <p className="message">Item not found.</p>;
    }

    return (

        <div className="details-page">

            <div className="details-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>

                <div>
                    <h1>Item Details</h1>
                    <p>Complete information about this item.</p>
                </div>

                <Link to="/items" className="cancel-button">
                    Back to Items
                </Link>

            </div>

            <div className="details-card">

                <div className="details-title" style={{ display: "block" }}>

                    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                        <h2 style={{ margin: 0 }}>{item.item_name}</h2>

                        <span className={item.item_type === "Lost" ? "lost-label" : "found-label"}>
                            {item.item_type}
                        </span>
                    </div>

                    <p style={{ margin: "6px 0 0" }}>Item ID: {item.item_id}</p>

                </div>

                <hr style={{ margin: "20px 0" }} />

                <div className="details-grid" style={{ rowGap: 20 }}>

                    <div className="detail-group">
                        <label>Category</label>
                        <p>{item.category}</p>
                    </div>

                    <div className="detail-group">
                        <label>Location</label>
                        <p>{item.location}</p>
                    </div>

                    <div className="detail-group">
                        <label>Date Reported</label>
                        <p>
                            {new Date(`${item.date_reported.substring(0, 10)}T00:00:00`)
                                .toLocaleDateString("en-US", {
                                    month: "long",
                                    day: "numeric",
                                    year: "numeric"
                                })}
                        </p>
                    </div>

                    <div className="detail-group">
                        <label>Status</label>
                        <p>
                            <span
                                style={{
                                    display: "inline-block",
                                    padding: "4px 12px",
                                    borderRadius: 999,
                                    fontSize: 14,
                                    fontWeight: 600,
                                    background: item.status === "Open" ? "#f8f3e8" : "#edf5ee",
                                    color: item.status === "Open" ? "#7a5c2e" : "#3f6b4a"
                                }}
                            >
                                    {item.status === "Claimed" ? "Claimed" : item.status === "Returned" ? "Returned" : item.status === "Awaiting Owner" ? "Found - Awaiting Owner" : item.return_report_status === "Pending" ? "Lost - Pending Verification" : item.return_report_status === "Approved" ? "Found - Awaiting Owner" : item.status}
                            </span>
                        </p>
                    </div>

                </div>

                <div className="detail-group" style={{ marginTop: 20 }}>
                    <label>Description</label>
                    <p style={{ overflowWrap: "anywhere" }}>{item.description}</p>
                </div>

                <hr style={{ margin: "20px 0" }} />

                <h3 style={{ margin: "0 0 16px" }}>
                    {item.item_type === "Lost" ? "Owner Details" : "Returner Details"}
                </h3>

                <div className="details-grid" style={{ rowGap: 20 }}>

                    <div className="detail-group">
                        <label>Name</label>
                        <p>{item.returner_name || "Not provided"}</p>
                    </div>

                    <div className="detail-group">
                        <label>Learner Reference Number (LRN)</label>
                        <p>{item.returner_school_id || "Not provided"}</p>
                    </div>

                    <div className="detail-group">
                        <label>Year Level</label>
                        <p>{item.returner_year_level || "Not provided"}</p>
                    </div>

                    <div className="detail-group">
                        <label>Section</label>
                        <p>{item.returner_section || "Not provided"}</p>
                    </div>

                    <div className="detail-group">
                        <label>Contact Number</label>
                        <p>{item.returner_contact_number || "Not provided"}</p>
                    </div>

                    <div className="detail-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Proof Image</label>
                    {item.proof_image ? (
                        <img
                            src={item.proof_image}
                            alt="Proof"
                            style={{
                                display: "block",
                                maxWidth: "100%",
                                maxHeight: 300,
                                marginTop: 8,
                                borderRadius: 8
                            }}
                        />
                    ) : (
                        <p>Not provided</p>
                    )}
                </div>

                </div>

                <div className="details-actions" style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 24 }}>

                    <Link to={`/items/${item.item_id}/edit`} className="submit-button">
                        Edit
                    </Link>
                    <button type="button" className="delete-button" onClick={handleDelete}>
                        Delete
                    </button>

                </div>

            </div>

        </div>

    );
}

export default ItemDetails;
