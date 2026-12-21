
import type { Item } from "./item";

export interface DashboardStatistics {
    total_items: number;
    lost_items: number;
    found_items: number;
    pending_claims: number;
    approved_claims: number;
    rejected_claims: number;
}

export interface DashboardResponse {
    message: string;
    statistics: DashboardStatistics;
    recent_items: Item[];
}
