import { RowDataPacket } from "mysql2";
import { z } from "zod";

export interface Item extends RowDataPacket {
    item_id: number;
    item_name: string;
    description: string;
    category: string;
    location: string;
    date_reported: string;
    item_type: "Lost" | "Found";
    status: "Open" | "Awaiting Owner" | "Claimed" | "Returned";
    returner_school_id?: string;
    returner_name?: string;
    returner_year_level?: string;
    returner_section?: string;
    returner_contact_number?: string;
}

export interface ItemInput {
    item_name: string;
    description: string;
    category: string;
    location: string;
    date_reported: string;
    item_type: "Lost" | "Found";
    status?: "Open" | "Awaiting Owner" | "Claimed" | "Returned";
    returner_school_id?: string;
    returner_name?: string;
    returner_year_level?: string;
    returner_section?: string;
    returner_contact_number?: string;
    proof_image?: string | null;
}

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
    status: z.enum(["Open", "Awaiting Owner", "Claimed", "Returned"]).optional(),

    returner_school_id: z.string().regex(
        /^\d{12}$/,
        "Learner Reference Number (LRN) must contain exactly 12 digits."
    ),

    returner_name: z.string().trim().max(100).nullish().transform((v) => v ?? undefined),
    returner_year_level: z.string().trim().max(20).nullish().transform((v) => v ?? undefined),
    returner_section: z.string().trim().max(100).nullish().transform((v) => v ?? undefined),
    returner_contact_number: z.string().trim().regex(
        /^09\d{9}$/,
        "Enter a valid 11-digit Philippine mobile number.",
    ),
    proof_image: z.string().max(3_000_000, "The image must be 3 MB or smaller.")
    .regex(/^data:image\/(png|jpeg);base64,/).nullish(),
});
