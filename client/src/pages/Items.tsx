import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getItems } from "../services/api";
import type { Item } from "../types/item";

function Items() {

    const [items, setItems] = useState<Item[]>([]);

    const [search, setSearch] = useState("");
    const [type, setType] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // GET ITEMS FROM API
    useEffect(() => {

        const fetchItems = async () => {

            try {

                setLoading(true);
                setError("");

                const data = await getItems({ search, type, status, page, limit: 10 });

                setItems(data.items);
                setTotal(data.total);

            } catch (err) {

                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );

            } finally {

                setLoading(false);

            }
        };

        fetchItems();

    }, [search, type, status, page]);


    return (

        <div className="items-page">

            {/* PAGE HEADING */}

            <div className="page-heading">

                <div>
                    <h1>Item Management</h1>

                    <p>
                        Manage reported lost and found items.
                    </p>
                </div>

                <Link to="/items/new" className="add-button">
                    + Report Item
                </Link>

            </div>


            {/* SEARCH AND FILTER */}

            <div className="filter-section">

                <input
                    type="text"
                    placeholder="Search name, category, or location..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />

                <select
                    value={type}
                    onChange={(e) => { setType(e.target.value); setPage(1); }}
                >

                    <option value="">All Types</option>
                    <option value="Lost">Lost</option>
                    <option value="Found">Found</option>

                </select>

                <select
                    value={status}
                    onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                >
                    <option value="">All Status</option>
                    <option value="Open">Open</option>
                    <option value="Awaiting Owner">Awaiting Owner</option>
                    <option value="Claimed">Claimed</option>
                    <option value="Returned">Returned</option>
                </select>

            </div>


            {/* LOADING */}

            {loading && (
                <p className="message">
                    Loading items...
                </p>
            )}


            {/* ERROR */}

            {!loading && error && (
                <p className="error-message">
                    {error}
                </p>
            )}


            {/* EMPTY STATE */}

            {!loading && !error && items.length === 0 && (
                <p className="message">
                    No items found.
                </p>
            )}


            {/* ITEM CARDS */}

            {!loading && !error && items.length > 0 && (

                <div className="management-card-grid item-card-grid">
                    {items.map((item) => (
                        <article className="management-card item-card" key={item.item_id}>
                            <div className="item-card-image">
                                {item.proof_image ? (
                                    <img src={item.proof_image} alt={item.item_name} />
                                ) : (
                                    <span className="item-image-placeholder" aria-hidden="true">▧</span>
                                )}
                            </div>
                            <div className="management-card-body">
                                <div className="card-badge-row">
                                    <span className={item.item_type === "Lost" ? "lost-label" : "found-label"}>{item.item_type}</span>
                                    <span className="category-badge">{item.category}</span>
                                </div>
                                <h2>{item.item_name}</h2>
                                <p className="item-location">{item.location}</p>
                                <p className="item-status-line">Status <span className={`item-status-badge ${item.status.toLowerCase().replaceAll(" ", "-")}`}>{item.status === "Claimed" ? "Claimed" : item.status === "Returned" ? "Returned" : item.status === "Awaiting Owner" ? "Found - Awaiting Owner" : item.return_report_status === "Pending" ? "Lost - Pending Verification" : item.return_report_status === "Approved" ? "Found - Awaiting Owner" : item.item_type}</span></p>
                                <div className="management-card-actions">
                                    <Link className="card-view-button" to={`/items/${item.item_id}`}>View</Link>
                                    {item.item_type === "Found" && item.status === "Open" && (
                                        <Link className="card-secondary-button" to={`/items/${item.item_id}/claim`}>Submit a Claim</Link>
                                    )}
                                    {item.item_type === "Lost" && item.status !== "Returned" && !item.return_report_status && (
                                        <Link className="card-secondary-button" to={`/items/${item.item_id}/return-report`}>Report Found</Link>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

            )}


            {/* TOTAL ITEMS */}

            {!loading && !error && (

                <p className="item-count">
                    Total matching items: {total}
                </p>

            )}

            {!loading && !error && total > 0 && (
                <div className="pagination-controls">
                    <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                    <span>Page {page} of {Math.max(1, Math.ceil(total / 10))}</span>
                    <button disabled={page >= Math.ceil(total / 10)} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            )}

        </div>

    );

}

export default Items;
