
export interface Item {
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
