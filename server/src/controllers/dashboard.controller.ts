
import { Request, Response, NextFunction } from "express";
import { RowDataPacket } from "mysql2";

// IMPORTANT:
// Use the SAME database import used in your item.controller.ts.
// Adjust this path if your existing import is different.
import { db } from "../config/database";

interface ItemStats extends RowDataPacket {
    total_items: number;
    lost_items: number;
    found_items: number;
}

interface ClaimStats extends RowDataPacket {
    pending_claims: number;
    approved_claims: number;
    rejected_claims: number;
}

interface RecentItem extends RowDataPacket {
    item_id: number;
    item_name: string;
    category: string;
    location: string;
    item_type: string;
    status: string;
    date_reported: string;
}

export const getDashboardStats = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    try {

        // Get item statistics
        const [itemRows] = await db.execute<ItemStats[]>(`
            SELECT
                COUNT(*) AS total_items,
                COALESCE(SUM(item_type = 'Lost'), 0) AS lost_items,
                COALESCE(SUM(item_type = 'Found'), 0) AS found_items
            FROM items
        `);

        // Get claim statistics
        const [claimRows] = await db.execute<ClaimStats[]>(`
            SELECT
                COALESCE(SUM(claim_status = 'Pending'), 0) AS pending_claims,
                COALESCE(SUM(claim_status = 'Approved'), 0) AS approved_claims,
                COALESCE(SUM(claim_status = 'Rejected'), 0) AS rejected_claims
            FROM claims
        `);

        // Get recently reported items
        const [recentItems] = await db.execute<RecentItem[]>(`
            SELECT
                item_id,
                item_name,
                category,
                location,
                item_type,
                status,
                date_reported
            FROM items
            ORDER BY item_id DESC
            LIMIT 5
        `);

        res.status(200).json({
            message: "Dashboard statistics retrieved successfully.",

            statistics: {
                ...itemRows[0],
                ...claimRows[0]
            },

            recent_items: recentItems
        });

    } catch (error) {

        next(error);

    }
};
