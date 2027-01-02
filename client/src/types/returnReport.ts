export type ReturnReportStatus = "Pending" | "Approved" | "Rejected" | "Returned";

export interface ReturnReport {
    report_id: number;
    item_id: number;
    item_name: string;
    returnee_name: string;
    grade_level: string;
    student_id: string;
    contact_number?: string | null;
    report_description: string;
    proof_image: string;
    report_status: ReturnReportStatus;
    created_at: string;
    returned_at?: string | null;
    rejection_reason?: string | null;
    deleted_at?: string | null;
}

export interface ReturnReportInput {
    item_id: number;
    returnee_name: string;
    grade_level: string;
    student_id: string;
    contact_number?: string;
    report_description: string;
    proof_image: string;
}
