import mongoose from "mongoose";
import Timetable from "../models/Timetable.js";
import ClassRoom from "../models/ClassRoom.js";
import Subject from "../models/Subject.js";
import Teacher from "../models/Teacher.js";
import Student from "../models/Student.js";
const fail=(res,status,message)=>res.status(status).json({success:false,message});
const validId=id=>mongoose.isValidObjectId(id);
const mins=t=>{const [h,m]=String(t).split(":").map(Number);return h*60+m;};
const overlaps=(a,b)=>mins(a.startTime)<mins(b.endTime)&&mins(b.startTime)<mins(a.endTime);
const populated=q=>q.populate("classId","name code sections").populate("slots.subjectId","name code").populate({path:"slots.teacherId",populate:{path:"userId",select:"firstName lastName"}});
export async function listTimetables(req,res){
 const schoolId=req.user.schoolId;if(!schoolId)return fail(res,403,"Account is not linked to a school");
 const filter={schoolId,academicYear:String(req.query.academicYear||"2026-27").slice(0,20)};
 if(req.query.classId){if(!validId(req.query.classId))return fail(res,400,"Invalid class ID");filter.classId=req.query.classId;}
 if(req.query.sectionId){if(!validId(req.query.sectionId))return fail(res,400,"Invalid section ID");filter.sectionId=req.query.sectionId;}
 let ownTeacherId=null;if(req.user.role==="teacher") {const teacher=await Teacher.findOne({schoolId,userId:req.user._id,status:"active"}).select("_id");if(!teacher)return fail(res,404,"Teacher profile not found");ownTeacherId=teacher._id;filter["slots.teacherId"]=teacher._id;}
 if(req.user.role==="student"||req.user.role==="parent") {const student=await Student.findOne({schoolId,$or:req.user.role==="student"?[{userId:req.user._id}]:[{parentUserId:req.user._id}]}).select("classId sectionId");if(!student?.classId||!student?.sectionId)return fail(res,404,"No class and section linked to this account");filter.classId=student.classId;filter.sectionId=student.sectionId;}
 const items=await populated(Timetable.find(filter)).sort({"classId.name":1});if(ownTeacherId)for(const item of items)item.slots=item.slots.filter(slot=>String(slot.teacherId?._id||slot.teacherId)===String(ownTeacherId));res.json({success:true,data:{items}});
}
export async function saveTimetableSlot(req,res){
 const schoolId=req.user.schoolId;if(!schoolId)return fail(res,403,"Account is not linked to a school");
 const {classId,sectionId,academicYear="2026-27",slot}=req.body;
 if(!validId(classId)||!validId(sectionId)||!slot||!validId(slot.subjectId)||!validId(slot.teacherId))return fail(res,400,"Class, section, subject, teacher and slot are required");
 const days=["monday","tuesday","wednesday","thursday","friday","saturday"];
 if(!days.includes(slot.day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.startTime||"")||!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.endTime||"")||mins(slot.startTime)>=mins(slot.endTime))return fail(res,400,"Choose a valid day and a start time earlier than the end time");
 const room=await ClassRoom.findOne({_id:classId,schoolId,status:"active"});if(!room||!room.sections.id(sectionId))return fail(res,400,"Class or section is not available in this school");
 const subject=await Subject.findOne({_id:slot.subjectId,schoolId,status:"active",classIds:classId});if(!subject)return fail(res,400,"Subject is not active or is not assigned to this class");
 const teacher=await Teacher.findOne({_id:slot.teacherId,schoolId,status:"active"});if(!teacher)return fail(res,400,"Teacher profile is not active in this school");
 const year=String(academicYear).trim().slice(0,20);let timetable=await Timetable.findOne({schoolId,classId,sectionId,academicYear:year});
 const editingId=req.params.slotId;const all=await Timetable.find({schoolId,academicYear:year});
 for(const doc of all){for(const existing of doc.slots){if(editingId&&String(existing._id)===editingId&&String(doc._id)===String(timetable?._id))continue;if(existing.day!==slot.day||!overlaps(existing,slot))continue;
   const sameClass=String(doc.classId)===String(classId)&&String(doc.sectionId)===String(sectionId);
   if(sameClass)return fail(res,409,"This class already has a lesson during that time");
   if(String(existing.teacherId)===String(slot.teacherId))return fail(res,409,"This teacher is already scheduled during that time");
   if(slot.room&&existing.room&&existing.room.trim().toLowerCase()===String(slot.room).trim().toLowerCase())return fail(res,409,"This room is already allocated during that time");
 }}
 const data={day:slot.day,startTime:slot.startTime,endTime:slot.endTime,subjectId:slot.subjectId,teacherId:slot.teacherId,room:String(slot.room||"").trim(),notes:String(slot.notes||"").trim()};
 if(editingId){if(!validId(editingId)||!timetable)return fail(res,404,"Timetable slot not found");const target=timetable.slots.id(editingId);if(!target)return fail(res,404,"Timetable slot not found");Object.assign(target,data);}
 else {if(!timetable)timetable=new Timetable({schoolId,classId,sectionId,academicYear:year,slots:[]});timetable.slots.push(data);}
 try{await timetable.save();await timetable.populate("classId","name code sections");await timetable.populate("slots.subjectId","name code");await timetable.populate({path:"slots.teacherId",populate:{path:"userId",select:"firstName lastName"}});res.status(editingId?200:201).json({success:true,message:editingId?"Timetable slot updated":"Timetable slot created",data:{item:timetable}});}catch(e){res.status(e.code===11000?409:400).json({success:false,message:e.code===11000?"A timetable already exists for this class and section":"Could not save timetable slot",detail:e.message});}
}
export async function deleteTimetableSlot(req,res){const schoolId=req.user.schoolId;if(!validId(req.params.slotId))return fail(res,400,"Invalid slot ID");const timetable=await Timetable.findOne({schoolId,"slots._id":req.params.slotId});if(!timetable)return fail(res,404,"Timetable slot not found");timetable.slots.id(req.params.slotId).deleteOne();if(!timetable.slots.length)await timetable.deleteOne();else await timetable.save();res.json({success:true,message:"Timetable slot removed"});}
