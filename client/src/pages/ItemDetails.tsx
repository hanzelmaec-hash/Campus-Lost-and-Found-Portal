
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { getItemById } from "../services/api";
import type { Item } from "../types/item";

function ItemDetails() {

    const { id } = useParams();

    const [item, setItem] = useState<Item | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

            <div className="details-heading">

                <div>
                    <h1>Item Details</h1>
                    <p>Complete information about this item.</p>
                </div>

                <Link to="/items" className="cancel-button">
                    Back to Items
                </Link>

            </div>

            <div className="details-card">

                <div className="details-title">

                    <div>
                        <h2>{item.item_name}</h2>
                        <p>Item ID: {item.item_id}</p>
                    </div>

                    <span className={
                        item.item_type === "Lost"
                            ? "lost-label"
                            : "found-label"
                    }>
                        {item.item_type}
                    </span>

                </div>

                <hr />

                <div className="details-grid">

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
                        <p>{item.date_reported.substring(0, 10)}</p>
                    </div>

                    <div className="detail-group">
                        <label>Status</label>
                        <p>{item.status}</p>
                    </div>

                </div>

                <div className="detail-group">
                    <label>Description</label>
                    <p>{item.description}</p>
                </div>

                <div className="details-actions">

                    {item.item_type === "Found" && item.status === "Open" && (
                        <Link
                            to={`/items/${item.item_id}/claim`}
                            className="claim-button"
                        >
                            Submit a Claim
                        </Link>
                    )}

                    <Link
                        to={`/items/${item.item_id}/edit`}
                        className="submit-button"
                    >
                        Edit Item
                    </Link>

                </div>

            </div>

        </div>

    );
}

export default ItemDetails;
