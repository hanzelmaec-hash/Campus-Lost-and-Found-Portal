
import { Request, Response, NextFunction } from "express";
import { ResultSetHeader } from "mysql2";
import { db } from "../config/database";
import { Claim, ClaimInput, claimSchema } from "../types/claim.types";

// GET ALL CLAIMS
export const getClaims = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const [rows] = await db.execute<Claim[]>(
            `SELECT claims.*, items.item_name
             FROM claims
             INNER JOIN items ON claims.item_id = items.item_id
             ORDER BY claims.claim_id DESC`
        );

        res.status(200).json(rows);

    } catch (error) {
        next(error);
    }
};

// GET ONE CLAIM
export const getClaimById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ message: "Invalid claim ID." });
            return;
        }

        const [rows] = await db.execute<Claim[]>(
            `SELECT claims.*, items.item_name
             FROM claims
             INNER JOIN items ON claims.item_id = items.item_id
             WHERE claims.claim_id = ?`,
            [id]
        );

        if (rows.length === 0) {
            res.status(404).json({ message: "Claim not found." });
            return;
        }

        res.status(200).json(rows[0]);

    } catch (error) {
        next(error);
    }
};

// CREATE CLAIM
export const createClaim = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const validation = claimSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400).json({
                message: "Validation failed.",
                errors: validation.error.flatten().fieldErrors
            });
            return;
        }

        const claim: ClaimInput = validation.data;

        // Check whether the item exists and is available
        const [items] = await db.execute<Claim[]>(
            `SELECT item_id FROM items
             WHERE item_id = ? AND item_type = 'Found'
             AND status = 'Open'`,
            [claim.item_id]
        );

        if (items.length === 0) {
            res.status(400).json({
                message: "This item is not available for claiming."
            });
            return;
        }

        const [result] = await db.execute<ResultSetHeader>(
            `INSERT INTO claims
            (item_id, claimant_name, student_id,
            contact_number, claim_description, claim_status)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                claim.item_id,
                claim.claimant_name,
                claim.student_id,
                claim.contact_number,
                claim.claim_description,
                claim.claim_status || "Pending"
            ]
        );

        res.status(201).json({
            message: "Claim successfully submitted!",
            claim_id: result.insertId
        });

    } catch (error) {
        next(error);
    }
};

// UPDATE CLAIM
export const updateClaim = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ message: "Invalid claim ID." });
            return;
        }

        const validation = claimSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400).json({
                message: "Validation failed.",
                errors: validation.error.flatten().fieldErrors
            });
            return;
        }

        const claim: ClaimInput = validation.data;

        const [items] = await db.execute<Claim[]>(
            "SELECT item_id FROM items WHERE item_id = ? AND item_type = 'Found'",
            [claim.item_id]
        );

        if (items.length === 0) {
            res.status(400).json({ message: "Claims can only be linked to an existing found item." });
            return;
        }

        const [result] = await db.execute<ResultSetHeader>(
            `UPDATE claims SET
            item_id = ?,
            claimant_name = ?,
            student_id = ?,
            contact_number = ?,
            claim_description = ?,
            claim_status = ?
            WHERE claim_id = ?`,
            [
                claim.item_id,
                claim.claimant_name,
                claim.student_id,
                claim.contact_number,
                claim.claim_description,
                claim.claim_status || "Pending",
                id
            ]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ message: "Claim not found." });
            return;
        }

        res.status(200).json({
            message: "Claim successfully updated!"
        });

    } catch (error) {
        next(error);
    }
};

// DELETE CLAIM
export const deleteClaim = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ message: "Invalid claim ID." });
            return;
        }

        const [result] = await db.execute<ResultSetHeader>(
            "DELETE FROM claims WHERE claim_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ message: "Claim not found." });
            return;
        }

        res.status(204).send();

    } catch (error) {
        next(error);
    }
};
