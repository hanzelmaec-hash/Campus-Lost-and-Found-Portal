export interface Claim {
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