import express from "express";
import {
  addRevenueWork,
  getAllRevenueWorks,
  getRevenueWorkById,
  updateRevenueWork,
  deleteRevenueWork,
} from "../controllers/revenueController.js";
import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", authenticateToken, addRevenueWork);
router.get("/", authenticateToken, getAllRevenueWorks);
router.get("/:id", authenticateToken, getRevenueWorkById);
router.put("/:id", authenticateToken, updateRevenueWork);
router.delete("/:id", authenticateToken, deleteRevenueWork);

export default router;
