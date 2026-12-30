import { Router } from "express"; 
import { listUsers, updateUserStatus } from "../controllers/userController.js"; 
import { protect, authorize } from "../middleware/auth.js";
const r = Router(); r.get("/", protect, authorize("admin"), listUsers); r.patch("/:id/status", protect, authorize("admin"), updateUserStatus); export default r;
