
import type { Item, ItemInput } from "../types/item";
import type { Claim, ClaimInput } from "../types/claim";
import type { ReturnReport, ReturnReportInput, ReturnReportStatus } from "../types/returnReport";
import type { DashboardResponse } from "../types/Dashboard";

const API_URL = import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

export interface ItemsQuery {
    search: string;
    type: string;
    status: string;
    page: number;
    limit: number;
}

export interface PaginatedItemsResponse {
    items: Item[];
    total: number;
    page: number;
    limit: number;
}

// Reusable API request function
async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });


        if (!response.ok) {
            const errorData: {
                message?: string;
                errors?: Record<string, string[]>;
            } = await response.json();

            const fieldErrors = errorData.errors
                ? Object.values(errorData.errors).flat()
                : [];

            const errorMessage = [
                errorData.message || "Something went wrong.",
                ...fieldErrors
            ].join(" ");

            throw new Error(errorMessage);
        }

        if (response.status === 204) {
            return undefined as T;
        }

        return await response.json() as T;

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "Cannot connect to the server. Please try again."
            );
        }

        throw error;
    }
}

// GET A SEARCHED, FILTERED, PAGINATED ITEMS PAGE
export const getItems = (filters: ItemsQuery) => {
    const params = new URLSearchParams();

    if (filters.search) params.append("search", filters.search);
    if (filters.type) params.append("type", filters.type);
    if (filters.status) params.append("status", filters.status);
    params.append("page", String(filters.page));
    params.append("limit", String(filters.limit));

    const query = params.toString();

    return apiRequest<PaginatedItemsResponse>(
        `/items${query ? `?${query}` : ""}`
    );
};

// GET ONE ITEM
export const getItemById = (id: number) => {
    return apiRequest<Item>(`/items/${id}`);
};

// CREATE ITEM
export const createItem = (item: ItemInput) => {
    return apiRequest<{ message: string; item: Item }>(
        "/items",
        {
            method: "POST",
            body: JSON.stringify(item)
        }
    );
};

// UPDATE ITEM
export const updateItem = (id: number, item: ItemInput) => {
    return apiRequest<{ message: string; item: Item }>(
        `/items/${id}`,
        {
            method: "PUT",
            body: JSON.stringify(item)
        }
    );
};

// DELETE ITEM
export const deleteItem = (id: number) => {
    return apiRequest<void>(`/items/${id}`, {
        method: "DELETE"
    });
};

export const markClaimAsClaimed = (claimId: number) =>
    apiRequest<{ message: string }>(`/claims/${claimId}/mark-claimed`, { method: "PATCH" });



// GET ALL CLAIMS
export const getClaims = () => {
    return apiRequest<Claim[]>("/claims");
};

// GET ONE CLAIM
export const getClaimById = (id: number) => {
    return apiRequest<Claim>(`/claims/${id}`);
};

// CREATE CLAIM
export const createClaim = (claim: ClaimInput) => {
    return apiRequest<{ message: string; claim_id: number }>(
        "/claims",
        {
            method: "POST",
            body: JSON.stringify(claim)
        }
    );
};

// UPDATE CLAIM
export const updateClaim = (id: number, claim: ClaimInput) => {
    return apiRequest<{ message: string }>(
        `/claims/${id}`,
        {
            method: "PUT",
            body: JSON.stringify(claim)
        }
    );
};

// DELETE CLAIM
export const deleteClaim = (id: number) => {
    return apiRequest<void>(`/claims/${id}`, {
        method: "DELETE"
    });
};

export const getReturnReports = () => apiRequest<ReturnReport[]>("/return-reports");

export const createReturnReport = (report: ReturnReportInput) =>
    apiRequest<{ message: string; report_id: number }>("/return-reports", {
        method: "POST",
        body: JSON.stringify(report)
    });

export const updateReturnReportStatus = (id: number, report_status: ReturnReportStatus, rejection_reason?: string) =>
    apiRequest<{ message: string }>(`/return-reports/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ report_status, rejection_reason })
    });

export const deleteReturnReport = (id: number) =>
    apiRequest<void>(`/return-reports/${id}`, { method: "DELETE" });


// GET DASHBOARD STATISTICS
export const getDashboardStats = () => {
    return apiRequest<DashboardResponse>("/dashboard/stats");
};
