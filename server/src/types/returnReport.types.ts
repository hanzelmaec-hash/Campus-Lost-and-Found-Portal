import { RowDataPacket } from "mysql2";
import { z } from "zod";

export interface ReturnReport extends RowDataPacket {
    report_id: number;
    item_id: number;
    item_name: string;
    returnee_name: string;
    student_id: string;
    grade_level: string;
    contact_number?: string | null;
    report_description: string;
    proof_image: string;
    report_status: "Pending" | "Approved" | "Rejected" | "Returned";
    created_at: string;
    returned_at?: string | null;
    rejection_reason?: string | null;
}

export const returnReportSchema = z.object({
    item_id: z.number().int().positive("Invalid item ID."),
    returnee_name: z.string().trim().min(1, "Returnee name is required.").max(150),
    grade_level: z.string().trim().min(1, "Grade level is required.").max(30),
    student_id: z.string().trim().regex(/^\d{12}$/, "LRN must contain exactly 12 digits."),
    contact_number: z.string().trim().regex(/^09\d{9}$/, "Enter a valid 11-digit Philippine mobile number.").optional().or(z.literal("")),
    report_description: z.string().trim().max(2000).optional().default(""),
    proof_image: z.string()
        .max(5_000_000, "The proof image must be 3.75 MB or smaller.")
        .regex(/^data:image\/(jpeg|png);base64,/, "Upload a JPG or PNG proof photo.")
});

export const returnReportStatusSchema = z.object({
    report_status: z.enum(["Approved", "Rejected", "Returned"]),
    rejection_reason: z.string().trim().max(1000, "Rejection reason must be 1000 characters or fewer.").optional().nullable()
});
