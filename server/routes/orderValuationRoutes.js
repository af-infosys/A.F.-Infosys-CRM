import express from "express";

import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/auth.middleware.js";
import {
  addDetails,
  addTaxes,
  completeSurveyWork,
  deleteNalYaadiBillDetails,
  getBillDetails,
  getDetails,
  getImageMode,
  getNalYaadiBillDetails,
  getTaxes,
  getWaterBillDetails,
  updateBillDetails,
  updateNalYaadiBillDetails,
  updateWaterBillDetails,
} from "../controllers/orderValautionController.js";

const valuationRoutes = express.Router();

valuationRoutes.put(
  "/complete-survey/:id",
  authenticateToken,
  completeSurveyWork,
);

valuationRoutes.get(
  "/tax/:id",
  authenticateToken,
  authorizeRoles("owner"),
  getTaxes,
);
valuationRoutes.post(
  "/tax/:id",
  authenticateToken,
  authorizeRoles("owner"),
  addTaxes,
);
valuationRoutes.get(
  "/getImageMode/:id",
  authenticateToken,
  authorizeRoles("owner", "surveyor"),
  getImageMode,
);

// Bill Routes
valuationRoutes.get(
  "/bill/:id",
  authenticateToken,
  authorizeRoles("owner"),
  getBillDetails,
);
valuationRoutes.put(
  "/bill/:id",
  authenticateToken,
  authorizeRoles("owner"),
  updateBillDetails,
);

valuationRoutes.get(
  "/:id",
  authenticateToken,
  authorizeRoles("owner"),
  getDetails,
);

valuationRoutes.post(
  "/:id",
  authenticateToken,
  authorizeRoles("owner"),
  addDetails,
);

valuationRoutes.get(
  "/nal-yaadi-bill/:id",
  authenticateToken,
  authorizeRoles("owner"),
  getNalYaadiBillDetails,
);
valuationRoutes.put(
  "/nal-yaadi-bill/:id",
  authenticateToken,
  authorizeRoles("owner"),
  updateNalYaadiBillDetails,
);
valuationRoutes.delete(
  "/nal-yaadi-bill/:id",
  authenticateToken,
  authorizeRoles("owner"),
  deleteNalYaadiBillDetails,
);

valuationRoutes.get(
  "/water-bill/:id",
  authenticateToken,
  authorizeRoles("owner"),
  getWaterBillDetails,
);
valuationRoutes.put(
  "/water-bill/:id",
  authenticateToken,
  authorizeRoles("owner"),
  updateWaterBillDetails,
);

export default valuationRoutes;
