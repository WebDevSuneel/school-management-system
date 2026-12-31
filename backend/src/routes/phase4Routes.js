import {Router} from "express";
import {protect,authorize} from "../middleware/auth.js";
import * as c from "../controllers/phase4Controller.js";
const r=Router();r.use(protect);
r.get("/subjects",authorize("admin","teacher","student"),c.listSubjects);r.post("/subjects",authorize("admin"),c.createSubject);r.patch("/subjects/:id",authorize("admin"),c.updateSubject);r.delete("/subjects/:id",authorize("admin"),c.deleteSubject);
r.get("/attendance",authorize("admin","teacher"),c.listAttendance);r.put("/attendance/bulk",authorize("admin","teacher"),c.saveAttendance);r.get("/attendance/mine",authorize("student","parent"),c.myAttendance);
export default r;
