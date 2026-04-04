import { Router } from "express";
import { authRequired } from "../middleware/auth.js";
import { listMyClaims, runTriggersForUser, demoClaim } from "../controllers/claimController.js";

const r = Router();
r.use(authRequired);
r.get("/", listMyClaims);
r.post("/run-triggers", runTriggersForUser);
r.post("/demo", demoClaim);

export default r;
