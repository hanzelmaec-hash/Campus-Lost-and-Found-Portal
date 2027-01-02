
import { Router } from "express";

import {
    getClaims,
    getClaimById,
    createClaim,
    updateClaim,
    deleteClaim,
    markClaimClaimed
} from "../controllers/claim.controller";

const router = Router();

router.get("/", getClaims);
router.get("/:id", getClaimById);
router.post("/", createClaim);
router.put("/:id", updateClaim);
router.patch("/:id/mark-claimed", markClaimClaimed);
router.delete("/:id", deleteClaim);

export default router;
