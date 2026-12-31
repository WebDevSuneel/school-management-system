import {Router} from "express";
import {protect,authorize} from "../middleware/auth.js";
import {listTimetables,saveTimetableSlot,deleteTimetableSlot} from "../controllers/timetableController.js";
const r=Router();r.use(protect);
r.get("/",authorize("admin","teacher","student","parent"),listTimetables);
r.post("/slots",authorize("admin"),saveTimetableSlot);
r.patch("/slots/:slotId",authorize("admin"),saveTimetableSlot);
r.delete("/slots/:slotId",authorize("admin"),deleteTimetableSlot);
export default r;
