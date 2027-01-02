import { Request, Response, NextFunction } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { returnReportSchema, returnReportStatusSchema } from "../types/returnReport.types";

export const getReturnReports = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const [rows] = await db.execute<RowDataPacket[]>(
            `SELECT rr.*, i.item_name
             FROM return_reports rr INNER JOIN items i ON i.item_id = rr.item_id
             WHERE rr.deleted_at IS NULL
             ORDER BY rr.report_id DESC`
        );
        res.status(200).json(rows);
    } catch (error) { next(error); }
};

export const createReturnReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validation = returnReportSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({ message: "Validation failed.", errors: validation.error.flatten().fieldErrors });
            return;
        }
        const report = validation.data;
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [items] = await connection.execute<RowDataPacket[]>(
                "SELECT item_id, status FROM items WHERE item_id = ? AND item_type = 'Lost' FOR UPDATE",
                [report.item_id]
            );
            if (items.length === 0 || items[0].status === "Returned") {
                await connection.rollback();
                res.status(409).json({ message: "Return reports can only be submitted for a lost item that has not been returned." });
                return;
            }
            const [active] = await connection.execute<RowDataPacket[]>(
                "SELECT report_id FROM return_reports WHERE item_id = ? AND deleted_at IS NULL AND report_status IN ('Pending', 'Approved') LIMIT 1",
                [report.item_id]
            );
            if (active.length > 0) {
                await connection.rollback();
                res.status(409).json({ message: "An active found/return report already exists for this lost item." });
                return;
            }
            const [result] = await connection.execute<ResultSetHeader>(
                `INSERT INTO return_reports (item_id, returnee_name, grade_level, student_id, contact_number, report_description, proof_image, report_status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
                [report.item_id, report.returnee_name, report.grade_level, report.student_id, report.contact_number || null, report.report_description, report.proof_image]
            );
            await connection.commit();
            res.status(201).json({ message: "Found/return report submitted for review.", report_id: result.insertId });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally { connection.release(); }
    } catch (error) { next(error); }
};

export const updateReturnReportStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ message: "Invalid return report ID." });
            return;
        }
        const validation = returnReportStatusSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({ message: "Invalid report status.", errors: validation.error.flatten().fieldErrors });
            return;
        }
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [rows] = await connection.execute<RowDataPacket[]>(
                `SELECT rr.item_id, rr.report_status, i.item_type, i.status AS item_status
                 FROM return_reports rr INNER JOIN items i ON i.item_id = rr.item_id
                 WHERE rr.report_id = ? AND rr.deleted_at IS NULL FOR UPDATE`, [id]
            );
            if (rows.length === 0) {
                await connection.rollback();
                res.status(404).json({ message: "Return report not found." });
                return;
            }
            const report = rows[0];
            const nextStatus = validation.data.report_status;
            const allowed: Record<string, string[]> = {
                Pending: ["Approved", "Rejected"],
                Approved: ["Returned", "Rejected"],
                Rejected: [],
                Returned: []
            };
            if (!allowed[report.report_status]?.includes(nextStatus)) {
                await connection.rollback();
                res.status(409).json({ message: `Cannot change a ${report.report_status.toLowerCase()} report to ${nextStatus.toLowerCase()}.` });
                return;
            }
            if (nextStatus === "Returned") {
                await connection.execute("UPDATE items SET status = 'Returned' WHERE item_id = ? AND item_type = 'Lost' AND status <> 'Returned'", [report.item_id]);
                const [itemRows] = await connection.execute<RowDataPacket[]>("SELECT status FROM items WHERE item_id = ?", [report.item_id]);
                if (itemRows[0]?.status !== "Returned") {
                    await connection.rollback();
                    res.status(409).json({ message: "The item could not be marked returned." });
                    return;
                }
            }
            await connection.execute(
                `UPDATE return_reports SET report_status = ?,
                 returned_at = CASE WHEN ? = 'Returned' THEN CURRENT_TIMESTAMP ELSE returned_at END,
                 rejection_reason = CASE WHEN ? = 'Rejected' THEN ? ELSE rejection_reason END
                 WHERE report_id = ?`,
                [nextStatus, nextStatus, nextStatus, validation.data.rejection_reason || null, id]
            );
            await connection.commit();
            res.status(200).json({ message: `Return report marked ${nextStatus.toLowerCase()}.` });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally { connection.release(); }
    } catch (error) { next(error); }
};

export const deleteReturnReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ message: "Invalid return report ID." });
            return;
        }
        const [result] = await db.execute<ResultSetHeader>(
            "UPDATE return_reports SET deleted_at = CURRENT_TIMESTAMP WHERE report_id = ? AND deleted_at IS NULL",
            [id]
        );
        if (result.affectedRows === 0) {
            res.status(404).json({ message: "Return report not found." });
            return;
        }
        res.status(204).send();
    } catch (error) { next(error); }
};
