import { Router } from "express";
import { authRequired } from "../middleware/auth.js";
import {
  listMyPolicies,
  getActivePolicy,
  createWeeklyPolicy,
  previewPremium,
} from "../controllers/policyController.js";

const r = Router();
r.use(authRequired);
r.get("/", listMyPolicies);
r.get("/active", getActivePolicy);
r.post("/preview", previewPremium);
r.post("/", createWeeklyPolicy);

export default r;
