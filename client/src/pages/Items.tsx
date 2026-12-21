
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getItems, deleteItem } from "../services/api";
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


    // DELETE ITEM
    const handleDelete = async (id: number) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmDelete) return;

        try {

            await deleteItem(id);

            alert("Item successfully deleted!");

            const data = await getItems({ search, type, status, page, limit: 10 });

            setItems(data.items);
            setTotal(data.total);

        } catch (err) {

            alert(
                err instanceof Error
                    ? err.message
                    : "Unable to delete item."
            );

        }
    };


    return (

        <div className="items-page">

            {/* PAGE HEADING */}

            <div className="page-heading">

                <div>
                    <h1>Items Management</h1>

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
                    <option value="">All Statuses</option>
                    <option value="Open">Open</option>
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


            {/* ITEMS TABLE */}

            {!loading && !error && items.length > 0 && (

                <div className="table-container">

                    <table>

                        <thead>

                            <tr>
                                <th>Item Name</th>
                                <th>Category</th>
                                <th>Location</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>

                        </thead>


                        <tbody>

                            {items.map((item) => (

                                <tr key={item.item_id}>

                                    <td>
                                        {item.item_name}
                                    </td>

                                    <td>
                                        {item.category}
                                    </td>

                                    <td>
                                        {item.location}
                                    </td>


                                    {/* CLICKABLE ITEM TYPE */}

                                    <td>

                                        {item.item_type === "Found" ? (

                                            <Link
                                                to={`/items/${item.item_id}`}
                                                className="found-label clickable-label"
                                                title="Click to view found item"
                                            >
                                                Found
                                            </Link>

                                        ) : (

                                            <span className="lost-label">
                                                Lost
                                            </span>

                                        )}

                                    </td>


                                    {/* ITEM STATUS */}

                                    <td>
                                        {item.status}
                                    </td>


                                    {/* ACTION BUTTONS */}

                                    <td>

                                        <div className="action-buttons">

                                            <Link
                                                to={`/items/${item.item_id}`}
                                            >
                                                View
                                            </Link>

                                            <Link
                                                to={`/items/${item.item_id}/edit`}
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                onClick={() =>
                                                    handleDelete(item.item_id)
                                                }
                                                className="delete-button"
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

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
