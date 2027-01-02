import { Router } from "express";
import { createReturnReport, deleteReturnReport, getReturnReports, updateReturnReportStatus } from "../controllers/returnReport.controller";

const router = Router();
router.get("/", getReturnReports);
router.post("/", createReturnReport);
router.patch("/:id/status", updateReturnReportStatus);
router.delete("/:id", deleteReturnReport);
export default router;
