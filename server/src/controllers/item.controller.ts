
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
        // Get search and filter values from URL
        const search = typeof req.query.search === "string"
            ? req.query.search.trim()
            : "";

        const type = typeof req.query.type === "string"
            ? req.query.type
            : "";

        const status = typeof req.query.status === "string"
            ? req.query.status
            : "";
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);

        if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
            res.status(400).json({ message: "Page must be positive and limit must be between 1 and 100." });
            return;
        }

        // Start SQL query
        let sql = "SELECT * FROM items WHERE 1=1";

        const values: (string | number)[] = [];

        // Search by item name, category, or location
        if (search !== "") {
            sql += " AND (item_name LIKE ? OR category LIKE ? OR location LIKE ?)";
            values.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        // Filter by Lost or Found
        if (type !== "") {
            if (type !== "Lost" && type !== "Found") {
                res.status(400).json({
                    message: "Type must be Lost or Found."
                });
                return;
            }

            sql += " AND item_type = ?";
            values.push(type);
        }

        if (status !== "") {
            if (status !== "Open" && status !== "Claimed" && status !== "Returned") {
                res.status(400).json({ message: "Status must be Open, Claimed, or Returned." });
                return;
            }
            sql += " AND status = ?";
            values.push(status);
        }

        const countSql = sql.replace("SELECT *", "SELECT COUNT(*) AS total");
        const [countRows] = await db.execute<(RowDataPacket & { total: number })[]>(countSql, values);
        const total = countRows[0].total;

        // Display newest records first; LIMIT values are validated integers.
        sql += ` ORDER BY item_id DESC LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

        const [rows] = await db.execute<Item[]>(sql, values);

        res.status(200).json({ items: rows, total, page, limit });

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
            "SELECT * FROM items WHERE item_id = ?",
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
            date_reported, item_type, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                item.item_name,
                item.description,
                item.category,
                item.location,
                item.date_reported,
                item.item_type,
                item.status || "Open"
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
        next(error);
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
            `UPDATE items SET
            item_name = ?,
            description = ?,
            category = ?,
            location = ?,
            date_reported = ?,
            item_type = ?,
            status = ?
            WHERE item_id = ?`,
            [
                item.item_name,
                item.description,
                item.category,
                item.location,
                item.date_reported,
                item.item_type,
                item.status || "Open",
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
        next(error);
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
