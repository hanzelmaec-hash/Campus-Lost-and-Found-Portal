import { RowDataPacket } from "mysql2";
import { z } from "zod";

export interface Claim extends RowDataPacket {
    claim_id: number;
    item_id: number;
    claimant_name: string;
    student_id: string;
    contact_number: string;
    claim_description: string;
    claim_status: "Pending" | "Approved" | "Rejected" | "Claimed";
    approved_at?: string | null;
    rejected_at?: string | null;
    claimed_at?: string | null;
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
    student_id: z.string().trim().min(1, "Learner Reference Number (LRN) is required.").regex(
        /^\d{12}$/,
        "Learner Reference Number (LRN) must contain exactly 12 digits."
    ),
    contact_number: z.string().trim().regex(
        /^09\d{9}$/,
        "Enter a valid 11-digit Philippine mobile number."
    ),
    claim_description: z.string().trim().min(1, "Please provide proof of ownership."),
    claim_status: z.enum(["Pending", "Approved", "Rejected"]).optional(),
    proof_image: z.string()
        .max(5_000_000, "The image must be 5 MB or smaller.")
        .regex(/^data:image\/(jpeg|png);base64,/, "Upload a JPG or PNG image.")
});
