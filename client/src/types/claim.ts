export interface Claim {
    claim_id: number;
    item_id: number;
    claimant_name: string;
    student_id: string;
    contact_number: string;
    claim_description: string;
    claim_status: "Pending" | "Approved" | "Rejected" | "Claimed";
    item_status?: "Open" | "Awaiting Owner" | "Claimed" | "Returned";
    created_at?: string;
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
