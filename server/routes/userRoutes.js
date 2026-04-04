import { Router } from "express";
import { authRequired } from "../middleware/auth.js";
import { getMe, updateMe } from "../controllers/userController.js";

const r = Router();
r.use(authRequired);
r.get("/me", getMe);
r.patch("/me", updateMe);

export default r;
