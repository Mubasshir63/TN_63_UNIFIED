import { Router } from "express";
import {
  createProperty,
  getPropertyByCode,
  getPropertyByCodeQuery,
  updateProperty,
  deleteProperty,
  getAllPropertyTax
} from "../controllers/propertyTaxController";

const router = Router();

router.post("/", createProperty);
router.get("/", getPropertyByCodeQuery);  // supports ?propertyCode= query param
router.put("/:id", updateProperty);
router.delete("/:id", deleteProperty);

router.get("/:propertyCode", getPropertyByCode);

export default router;
