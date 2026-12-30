import { Router } from "express"; import multer from "multer"; 
import path from "path"; import crypto from "crypto"; 
import { protect, authorize } from "../middleware/auth.js";
import * as c from "../controllers/academicController.js";
const r = Router(); const storage = multer.diskStorage({ destination: "src/uploads", filename: (_q, f, cb) => cb(null, `${crypto.randomUUID()}${path.extname(f.originalname).toLowerCase()}`) }); const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: (_q, f, cb) => cb(null, ["image/jpeg", "image/png", "image/webp"].includes(f.mimetype)) }); r.use(protect);
r.get("/students", authorize("admin", "teacher"), c.listStudents); r.post("/students", authorize("admin"), c.createStudent); r.patch("/students/:id", authorize("admin"), c.updateStudent); r.delete("/students/:id", authorize("admin"), c.deleteStudent);
r.get("/teachers", authorize("admin"), c.listTeachers); r.post("/teachers", authorize("admin"), c.createTeacher); r.patch("/teachers/:id", authorize("admin"), c.updateTeacher); r.delete("/teachers/:id", authorize("admin"), c.deleteTeacher);
r.get("/classes", authorize("admin", "teacher"), c.listClasses); r.post("/classes", authorize("admin"), c.createClass); r.patch("/classes/:id", authorize("admin"), c.updateClass); r.delete("/classes/:id", authorize("admin"), c.deleteClass);
r.post("/:entity/:id/photo", authorize("admin"), upload.single("photo"), (req, res, next) => { if (!["students", "teachers"].includes(req.params.entity)) return res.status(400).json({ success: false, message: "Invalid profile type" }); if (!req.file) return res.status(400).json({ success: false, message: "Upload JPG, PNG or WebP up to 2 MB" }); next(); }, c.uploadPhoto); export default r;
