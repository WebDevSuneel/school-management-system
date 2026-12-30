import {Router} from "express";import {getOverview} from "../controllers/dashboardController.js";import {protect,authorize} from "../middleware/auth.js";
const r=Router();r.get("/overview",protect,authorize("admin"),getOverview);export default r;
