import { Router } from "express";
import { authRequired, adminOnly } from "../middleware/auth.js";
import { getStats, listUsers } from "../controllers/adminController.js";

const r = Router();
r.use(authRequired, adminOnly);
r.get("/stats", getStats);
r.get("/users", listUsers);

export default r;
