import { Request, Response, NextFunction } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { Item, ItemInput, itemSchema } from "../types/item.types";


// GET ALL ITEMS
export const getItems = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const search = typeof req.query.search === "string"
            ? req.query.search.trim()
            : "";
        const type = typeof req.query.type === "string" ? req.query.type : "";
        const status = typeof req.query.status === "string" ? req.query.status : "";

        const page = Math.max(1, Math.floor(Number(req.query.page)) || 1);
        const limit = Math.min(100, Math.max(1, Math.floor(Number(req.query.limit)) || 10));
        const offset = (page - 1) * limit;

        let where = " WHERE 1=1";
        const values: string[] = [];

        if (search !== "") {
            where += " AND (item_name LIKE ? OR category LIKE ? OR location LIKE ?)";
            values.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (type !== "") {
            if (type !== "Lost" && type !== "Found") {
                res.status(400).json({ message: "Type must be Lost or Found." });
                return;
            }
            where += " AND item_type = ?";
            values.push(type);
        }

        if (status !== "") {
            where += " AND status = ?";
            values.push(status);
        }

        const [countRows] = await db.execute<RowDataPacket[]>(
            "SELECT COUNT(*) AS total FROM items" + where,
            values
        );

        // limit and offset are safe integers, checked above
        const [rows] = await db.execute<Item[]>(
            `SELECT items.*,
             (SELECT rr.report_status FROM return_reports rr
              WHERE rr.item_id = items.item_id AND rr.deleted_at IS NULL AND rr.report_status IN ('Pending', 'Approved')
              ORDER BY rr.report_id DESC LIMIT 1) AS return_report_status
             FROM items` + where +
            ` ORDER BY item_id DESC LIMIT ${limit} OFFSET ${offset}`,
            values
        );

        res.status(200).json({ items: rows, total: Number(countRows[0].total) });
    } catch (error) {
        next(error);
    }
};
// GET ONE ITEM
export const getItemById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ message: "Invalid item ID." });
            return;
        }

        const [rows] = await db.execute<Item[]>(
            `SELECT items.*,
             (SELECT rr.report_status FROM return_reports rr
              WHERE rr.item_id = items.item_id AND rr.deleted_at IS NULL AND rr.report_status IN ('Pending', 'Approved')
              ORDER BY rr.report_id DESC LIMIT 1) AS return_report_status
             FROM items WHERE item_id = ?`,
            [id]
        );

        if (rows.length === 0) {
            res.status(404).json({ message: "Item not found." });
            return;
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        next(error);
    }
};

// CREATE ITEM
export const createItem = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const validation = itemSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400).json({
                message: "Validation failed.",
                errors: validation.error.flatten().fieldErrors
            });
            return;
        }

        const item: ItemInput = validation.data;

        const [result] = await db.execute<ResultSetHeader>(
            `INSERT INTO items
            (item_name, description, category, location,
            date_reported, item_type, status,
            returner_school_id, returner_name,
            returner_year_level, returner_section, returner_contact_number, proof_image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                item.item_name,
                item.description,
                item.category,
                item.location,
                item.date_reported,
                item.item_type,
                item.status || "Open",
                item.returner_school_id || null,
                item.returner_name || null,
                item.returner_year_level || null,
                item.returner_section || null,
                item.returner_contact_number || null,
                item.proof_image || null
            ]
        );

        const [rows] = await db.execute<Item[]>(
            "SELECT * FROM items WHERE item_id = ?",
            [result.insertId]
        );

        res.status(201).json({
            message: "Item successfully created!",
            item: rows[0]
        });
    } catch (error) {
        console.error("CREATE ITEM ERROR:", error);
        res.status(500).json({ message: (error as Error).message });
    }
};

// UPDATE ITEM
export const updateItem = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ message: "Invalid item ID." });
            return;
        }

        const [existing] = await db.execute<RowDataPacket[]>(
            "SELECT * FROM items WHERE item_id = ?",
            [id]
        );

        if (existing.length === 0) {
            res.status(404).json({ message: "Item not found." });
            return;
        }

        // Keep saved values for anything the form doesn't send.
        // The image is left out because this query doesn't change it.
        const { proof_image, ...savedRow } = existing[0];

        const withoutNulls = (data: object) => Object.fromEntries(
            Object.entries(data).filter(([, value]) => value !== null)
        );

        const savedLrn = existing[0].returner_school_id as string | null;
        const mergedData = { ...withoutNulls(savedRow), ...withoutNulls(req.body) };
        const preserveLegacyLrn = typeof savedLrn === "string" &&
            !/^\d{12}$/.test(savedLrn) &&
            (req.body.returner_school_id === undefined || req.body.returner_school_id === savedLrn);

        if (preserveLegacyLrn) {
            mergedData.returner_school_id = undefined;
        }

        const validation = itemSchema
            .partial({ returner_school_id: true, returner_contact_number: true })
            .safeParse(mergedData);

        if (!validation.success) {
            res.status(400).json({
                message: "Validation failed.",
                errors: validation.error.flatten().fieldErrors
            });
            return;
        }

        const item: ItemInput = {
            ...validation.data,
            returner_school_id: preserveLegacyLrn ? savedLrn : validation.data.returner_school_id
        };

        const previousStatus = existing[0].status as string;
        const workflowStatuses = ["Awaiting Owner", "Claimed", "Returned"];
        if (existing[0].item_type === "Found" && item.item_type === "Found" &&
            previousStatus !== item.status &&
            (workflowStatuses.includes(previousStatus) || workflowStatuses.includes(item.status || "Open"))) {
            res.status(409).json({ message: "Found item handover statuses must be changed through the claim workflow." });
            return;
        }

        const [result] = await db.execute<ResultSetHeader>(
            `UPDATE items SET
            item_name = ?,
            description = ?,
            category = ?,
            location = ?,
            date_reported = ?,
            item_type = ?,
            status = ?,
            returner_school_id = ?,
            returner_name = ?,
            returner_year_level = ?,
            returner_section = ?,
            returner_contact_number = ?
            WHERE item_id = ?`,
            [
                item.item_name,
                item.description,
                item.category,
                item.location,
                item.date_reported,
                item.item_type,
                item.status || "Open",
                item.returner_school_id || null,
                item.returner_name || null,
                item.returner_year_level || null,
                item.returner_section || null,
                item.returner_contact_number || null,
                id
            ]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ message: "Item not found." });
            return;
        }

        const [rows] = await db.execute<Item[]>(
            "SELECT * FROM items WHERE item_id = ?",
            [id]
        );

        res.status(200).json({
            message: "Item successfully updated!",
            item: rows[0]
        });
    } catch (error) {
        console.error("UPDATE ITEM ERROR:", error);
        res.status(500).json({ message: (error as Error).message });
    }
};

// DELETE ITEM
export const deleteItem = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ message: "Invalid item ID." });
            return;
        }

        const [returnReports] = await db.execute<RowDataPacket[]>(
            "SELECT report_id FROM return_reports WHERE item_id = ? LIMIT 1",
            [id]
        );
        if (returnReports.length > 0) {
            res.status(409).json({ message: "This item has found/return report history and cannot be deleted." });
            return;
        }

        const [result] = await db.execute<ResultSetHeader>(
            "DELETE FROM items WHERE item_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ message: "Item not found." });
            return;
        }

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};
