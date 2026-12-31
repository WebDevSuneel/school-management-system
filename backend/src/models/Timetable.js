import mongoose from "mongoose";
const slotSchema = new mongoose.Schema({
  day: { type: String, enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"], required: true },
  startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
  room: { type: String, trim: true, maxlength: 60, default: "" },
  notes: { type: String, trim: true, maxlength: 300, default: "" }
}, { timestamps: true });
const schema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, index: true },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: "ClassRoom", required: true },
  sectionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  academicYear: { type: String, required: true, trim: true, maxlength: 20, default: "2026-27" },
  slots: [slotSchema]
}, { timestamps: true });
schema.index({ schoolId: 1, classId: 1, sectionId: 1, academicYear: 1 }, { unique: true });
export default mongoose.model("Timetable", schema);
