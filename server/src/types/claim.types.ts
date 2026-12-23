import { RowDataPacket } from "mysql2";
import { z } from "zod";

export interface Claim extends RowDataPacket {
    claim_id: number;
    item_id: number;
    claimant_name: string;
    student_id: string;
    contact_number: string;
    claim_description: string;
    claim_status: "Pending" | "Approved" | "Rejected";
    proof_image?: string;
    item_name?: string;
}

export interface ClaimInput {
    item_id: number;
    claimant_name: string;
    student_id: string;
    contact_number: string;
    claim_description: string;
    claim_status?: "Pending" | "Approved" | "Rejected";
    proof_image?: string;
}

export const claimSchema = z.object({
    item_id: z.number().int().positive("Invalid item ID."),
    claimant_name: z.string().trim().min(1, "Claimant name is required."),
    student_id: z.string().trim().min(1, "Student ID is required.").regex(
        /^\d{4}-\d{4}$/,
        "Student ID must follow the format 0000-0000 (for example, 2026-0001)."
    ),
    contact_number: z.string().trim().regex(
        /^09\d{9}$/,
        "Enter a valid 11-digit Philippine mobile number."
    ),
    claim_description: z.string().trim().min(1, "Please provide proof of ownership."),
    claim_status: z.enum(["Pending", "Approved", "Rejected"]).optional(),
    proof_image: z.string()
        .max(3_000_000, "The image must be 3 MB or smaller.")
        .regex(/^data:image\/(jpeg|png);base64,/, "Upload a JPG or PNG image.")
        .optional()
});