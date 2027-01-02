import { Request, Response, NextFunction } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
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
            `SELECT claims.*, items.item_name, items.status AS item_status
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
            `SELECT claims.*, items.item_name, items.status AS item_status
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

        // A learner may resubmit after a rejection, but cannot create another
        // active claim for the same item while one is pending or approved.
        const [duplicates] = await db.execute<RowDataPacket[]>(
            `SELECT claim_id FROM claims
             WHERE item_id = ? AND student_id = ?
             AND claim_status IN ('Pending', 'Approved', 'Claimed')
             LIMIT 1`,
            [claim.item_id, claim.student_id]
        );

        if (duplicates.length > 0) {
            res.status(409).json({
                message: "You already have an active claim for this item."
            });
            return;
        }

        const [result] = await db.execute<ResultSetHeader>(
            `INSERT INTO claims
            (item_id, claimant_name, student_id,
            contact_number, claim_description, claim_status, proof_image)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                claim.item_id,
                claim.claimant_name,
                claim.student_id,
                claim.contact_number,
                claim.claim_description,
                // A new claim always starts as Pending
                "Pending",
                claim.proof_image ?? null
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

        const validation = claimSchema.partial({ proof_image: true }).safeParse(req.body);

        if (!validation.success) {
            res.status(400).json({
                message: "Validation failed.",
                errors: validation.error.flatten().fieldErrors
            });
            return;
        }

        const claim: ClaimInput = validation.data;
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [initialRows] = await connection.execute<RowDataPacket[]>(
                "SELECT item_id FROM claims WHERE claim_id = ?", [id]
            );
            if (initialRows.length === 0) {
                await connection.rollback();
                res.status(404).json({ message: "Claim not found." });
                return;
            }
            const itemId = Number(initialRows[0].item_id);
            if (claim.item_id !== itemId) {
                await connection.rollback();
                res.status(400).json({ message: "A claim cannot be moved to a different item." });
                return;
            }

            // Lock the item first so approval and handover use the same lock order.
            const [items] = await connection.execute<RowDataPacket[]>(
                "SELECT item_type, status FROM items WHERE item_id = ? FOR UPDATE", [itemId]
            );
            const [claimRows] = await connection.execute<RowDataPacket[]>(
                "SELECT claim_status FROM claims WHERE claim_id = ? AND item_id = ? FOR UPDATE", [id, itemId]
            );
            if (items.length === 0 || claimRows.length === 0) {
                await connection.rollback();
                res.status(404).json({ message: "Claim or linked item not found." });
                return;
            }

            const previousStatus = claimRows[0].claim_status as string;
            const nextStatus = claim.claim_status ?? previousStatus;
            if (items[0].item_type !== "Found") {
                await connection.rollback();
                res.status(400).json({ message: "Ownership claims can only be linked to found items." });
                return;
            }

            if (nextStatus === "Approved") {
                if (previousStatus !== "Pending" || items[0].status !== "Open") {
                    await connection.rollback();
                    res.status(409).json({ message: "Only a pending claim on an available found item can be approved." });
                    return;
                }
                const [otherApproved] = await connection.execute<RowDataPacket[]>(
                    "SELECT claim_id FROM claims WHERE item_id = ? AND claim_status IN ('Approved', 'Claimed') AND claim_id <> ? LIMIT 1 FOR UPDATE",
                    [itemId, id]
                );
                if (otherApproved.length > 0) {
                    await connection.rollback();
                    res.status(409).json({ message: "This item already has an approved or completed claim." });
                    return;
                }
                await connection.execute(
                    `UPDATE claims SET claimant_name = ?, student_id = ?, contact_number = ?,
                     claim_description = ?, claim_status = 'Approved', approved_at = CURRENT_TIMESTAMP,
                     rejected_at = NULL WHERE claim_id = ?`,
                    [claim.claimant_name, claim.student_id, claim.contact_number, claim.claim_description, id]
                );
                await connection.execute("UPDATE items SET status = 'Awaiting Owner' WHERE item_id = ?", [itemId]);
            } else if (nextStatus === "Rejected") {
                if (previousStatus !== "Pending") {
                    await connection.rollback();
                    res.status(409).json({ message: "Only a pending claim can be rejected." });
                    return;
                }
                await connection.execute(
                    `UPDATE claims SET claimant_name = ?, student_id = ?, contact_number = ?,
                     claim_description = ?, claim_status = 'Rejected', rejected_at = CURRENT_TIMESTAMP
                     WHERE claim_id = ?`,
                    [claim.claimant_name, claim.student_id, claim.contact_number, claim.claim_description, id]
                );
            } else if (nextStatus === "Pending" && previousStatus === "Pending") {
                await connection.execute(
                    `UPDATE claims SET claimant_name = ?, student_id = ?, contact_number = ?, claim_description = ?
                     WHERE claim_id = ?`,
                    [claim.claimant_name, claim.student_id, claim.contact_number, claim.claim_description, id]
                );
            } else {
                await connection.rollback();
                res.status(409).json({ message: "This claim status cannot be changed by this action." });
                return;
            }

            await connection.commit();
            res.status(200).json({ message: nextStatus === "Approved" ? "Claim approved. The item is awaiting owner collection." : `Claim ${nextStatus.toLowerCase()}.` });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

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

        const [before] = await db.execute<RowDataPacket[]>(
            "SELECT item_id, claim_status FROM claims WHERE claim_id = ?",
            [id]
        );

        const [result] = await db.execute<ResultSetHeader>(
            "DELETE FROM claims WHERE claim_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ message: "Claim not found." });
            return;
        }

        if (before[0]?.claim_status === "Approved") {
            const [otherApproved] = await db.execute<RowDataPacket[]>(
                "SELECT claim_id FROM claims WHERE item_id = ? AND claim_status = 'Approved' LIMIT 1",
                [before[0].item_id]
            );
            if (otherApproved.length === 0) {
                await db.execute(
                    "UPDATE items SET status = 'Open' WHERE item_id = ? AND status = 'Awaiting Owner'",
                    [before[0].item_id]
                );
            }
        }

        res.status(204).send();

    } catch (error) {
        next(error);
    }
};

// Confirm handover for one specifically approved claim and its linked item.
export const markClaimClaimed = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const claimId = Number(req.params.id);
    if (!Number.isInteger(claimId) || claimId <= 0) {
        res.status(400).json({ message: "Invalid claim ID." });
        return;
    }

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction();
        const [initialClaims] = await connection.execute<RowDataPacket[]>(
            "SELECT item_id FROM claims WHERE claim_id = ?", [claimId]
        );
        if (initialClaims.length === 0) {
            await connection.rollback();
            res.status(404).json({ message: "Claim not found." });
            return;
        }
        const itemId = Number(initialClaims[0].item_id);
        const [items] = await connection.execute<RowDataPacket[]>(
            "SELECT item_type, status FROM items WHERE item_id = ? FOR UPDATE", [itemId]
        );
        const [claims] = await connection.execute<RowDataPacket[]>(
            "SELECT claim_status FROM claims WHERE claim_id = ? AND item_id = ? FOR UPDATE",
            [claimId, itemId]
        );
        if (items.length === 0 || claims.length === 0) {
            await connection.rollback();
            res.status(404).json({ message: "Claim or linked item not found." });
            return;
        }
        if (items[0].item_type !== "Found" || items[0].status !== "Awaiting Owner" || claims[0].claim_status !== "Approved") {
            await connection.rollback();
            res.status(409).json({ message: "Only the approved claim for a found item awaiting owner collection can be marked claimed." });
            return;
        }
        await connection.execute("UPDATE items SET status = 'Claimed' WHERE item_id = ?", [itemId]);
        const [result] = await connection.execute<ResultSetHeader>(
            "UPDATE claims SET claim_status = 'Claimed', claimed_at = CURRENT_TIMESTAMP WHERE claim_id = ? AND claim_status = 'Approved'",
            [claimId]
        );
        if (result.affectedRows !== 1) {
            await connection.rollback();
            res.status(409).json({ message: "The approved claim changed before handover could be recorded." });
            return;
        }
        await connection.commit();
        res.status(200).json({ message: "Handover confirmed. Claim and item are marked claimed." });
    } catch (error) {
        if (connection) await connection.rollback();
        next(error);
    } finally {
        connection?.release();
    }
};
