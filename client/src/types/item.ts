export interface Item {
    item_id: number;
    item_name: string;
    description: string;
    category: string;
    location: string;
    date_reported: string;
    item_type: "Lost" | "Found";
    status: "Open" | "Awaiting Owner" | "Claimed" | "Returned";
    return_report_status?: "Pending" | "Approved" | null;
    returner_school_id?: string;
    returner_name?: string;
    returner_year_level?: string;
    returner_section?: string;
    returner_contact_number?: string;
    proof_image?: string | null;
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
