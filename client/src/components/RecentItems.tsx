import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getItems } from "../services/api";
import type { Item } from "../types/item";

function RecentItems() {

    const [items, setItems] = useState<Item[]>([]);
    const [message, setMessage] = useState("Loading recent items...");

    useEffect(() => {
        getItems({ search: "", type: "", status: "", page: 1, limit: 5 })
            .then((data) => {
                setItems(data.items);
                setMessage(data.items.length === 0 ? "No items reported yet." : "");
            })
            .catch(() => setMessage("Unable to load recent items."));
    }, []);

    return (
        <div className="recent-items">

            <div className="recent-heading">
                <h2>Recent Items</h2>
                <Link to="/items">View all</Link>
            </div>

            {message ? (
                <p>{message}</p>
            ) : (
                <div style={{ overflowX: "auto" }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Location</th>
                                <th>Type</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.item_id}>
                                    <td>
                                        <Link to={`/items/${item.item_id}`}>
                                            {item.item_name}
                                        </Link>
                                    </td>
                                    <td>{item.location}</td>
                                    <td>
                                        <span className={item.item_type === "Lost" ? "lost-label" : "found-label"}>
                                            {item.item_type}
                                        </span>
                                    </td>
                                    <td>{item.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    );
}

export default RecentItems;