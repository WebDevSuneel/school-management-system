import {Router} from "express";
import {protect,authorize} from "../middleware/auth.js";
import {learningUpload} from "../middleware/learningUpload.js";
import {listAssignments,createAssignment,updateAssignment,deleteAssignment,submitAssignment,listSubmissions,gradeSubmission,createMaterial,listMaterials,archiveMaterial,mySubmissions} from "../controllers/learningController.js";
const r=Router();r.use(protect);
r.get("/assignments",listAssignments);r.post("/assignments",authorize("admin","teacher"),learningUpload.array("files",5),createAssignment);r.patch("/assignments/:id",authorize("admin","teacher"),learningUpload.array("files",5),updateAssignment);r.delete("/assignments/:id",authorize("admin"),deleteAssignment);
r.post("/assignments/:id/submit",authorize("student"),learningUpload.array("files",5),submitAssignment);r.get("/assignments/:id/submissions",authorize("admin","teacher","student","parent"),listSubmissions);r.patch("/submissions/:submissionId/grade",authorize("admin","teacher"),gradeSubmission);r.get("/submissions/mine",authorize("student"),mySubmissions);
r.get("/materials",listMaterials);r.post("/materials",authorize("admin","teacher"),learningUpload.single("file"),createMaterial);r.delete("/materials/:id",authorize("admin","teacher"),archiveMaterial);
export default r;
