
import { RowDataPacket } from "mysql2";

export interface Item extends RowDataPacket {
    item_id: number;
    item_name: string;
    description: string;
    category: string;
    location: string;
    date_reported: string;
    item_type: "Lost" | "Found";
    status: "Open" | "Claimed" | "Returned";
}

export interface ItemInput {
    item_name: string;
    description: string;
    category: string;
    location: string;
    date_reported: string;
    item_type: "Lost" | "Found";
    status?: "Open" | "Claimed" | "Returned";
}

import { z } from "zod";

export const itemSchema = z.object({
    item_name: z.string().trim().min(1, "Item name is required."),
    description: z.string().trim().min(1, "Description is required."),
    category: z.string().trim().min(1, "Category is required."),
    location: z.string().trim().min(1, "Location is required."),
    date_reported: z.string().regex(
        /^\d{4}-\d{2}-\d{2}$/,
        "Date must use YYYY-MM-DD format."
    ),
    item_type: z.enum(["Lost", "Found"]),
    status: z.enum(["Open", "Claimed", "Returned"]).optional()
});



