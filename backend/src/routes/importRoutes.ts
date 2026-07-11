import { Router } from "express";
import { upload } from "../middleware/upload";
import { importRateLimiter } from "../middleware/rateLimiter";
import { handleCsvImport, handleHealthCheck } from "../controllers/importController";

const router = Router();

router.get("/health", handleHealthCheck);
router.post("/import", importRateLimiter, upload.single("file"), handleCsvImport);

export default router;