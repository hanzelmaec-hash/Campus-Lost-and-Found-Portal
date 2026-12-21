
import { Router } from "express";

import {
    getClaims,
    getClaimById,
    createClaim,
    updateClaim,
    deleteClaim
} from "../controllers/claim.controller";

const router = Router();

router.get("/", getClaims);
router.get("/:id", getClaimById);
router.post("/", createClaim);
router.put("/:id", updateClaim);
router.delete("/:id", deleteClaim);

export default router;
