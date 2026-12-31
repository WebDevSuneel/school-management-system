import mongoose from "mongoose";
import Exam from "../models/Exam.js";
import ExamResult from "../models/ExamResult.js";
import Student from "../models/Student.js";
import ClassRoom from "../models/ClassRoom.js";
import Subject from "../models/Subject.js";
import Teacher from "../models/Teacher.js";

const fail=(res,status,message)=>res.status(status).json({success:false,message});
const validId=id=>mongoose.isValidObjectId(id);
const same=(a,b)=>String(a)===String(b);
const populateExam=q=>q.populate("classId","name code sections").populate({path:"subjects.subjectId",select:"name code teacherId",populate:{path:"teacherId",select:"userId"}});
export async function listExams(req,res){
 const filter={schoolId:req.user.schoolId,status:{$ne:"archived"}};
 if(req.query.classId&&validId(req.query.classId))filter.classId=req.query.classId;
 if(req.query.academicYear)filter.academicYear=req.query.academicYear;
 if(req.query.status)filter.status=req.query.status;
 if(req.user.role==="student"||req.user.role==="parent"){
  const sf=req.user.role==="student"?{schoolId:req.user.schoolId,userId:req.user._id,status:"active"}:{schoolId:req.user.schoolId,parentUserId:req.user._id,status:"active"};
  const students=await Student.find(sf).select("classId sectionId");
  if(!students.length)return res.json({success:true,data:{items:[]}});
  filter.$or=students.map(s=>({classId:s.classId,sectionId:s.sectionId}));filter.status="published";
 }
 if(req.user.role==="teacher"){
  const teacher=await Teacher.findOne({schoolId:req.user.schoolId,userId:req.user._id});
  if(!teacher)return res.json({success:true,data:{items:[]}});
  const assigned=await Subject.find({schoolId:req.user.schoolId,teacherId:teacher._id}).select("_id");
  filter["subjects.subjectId"]={$in:assigned.map(s=>s._id)};
 }
 const items=await populateExam(Exam.find(filter).sort({startDate:-1,createdAt:-1}).limit(200));
 res.json({success:true,data:{items}});
}
export async function createExam(req,res){
 const {name,examType="unit_test",classId,sectionId,academicYear,startDate,endDate,subjects,instructions}=req.body;
 if(!name||!validId(classId)||!validId(sectionId)||!academicYear||!Array.isArray(subjects)||!subjects.length)return fail(res,400,"Name, class, section, academic year and at least one subject are required");
 const room=await ClassRoom.findOne({_id:classId,schoolId:req.user.schoolId,status:"active"});
 if(!room||!room.sections.some(s=>same(s._id,sectionId)))return fail(res,400,"Selected class or section is invalid");
 const seen=new Set();
 for(const item of subjects){
  if(!validId(item.subjectId)||seen.has(String(item.subjectId)))return fail(res,400,"Subjects must be valid and unique");seen.add(String(item.subjectId));
  const max=Number(item.maxMarks),pass=Number(item.passMarks);
  if(!Number.isFinite(max)||max<=0||!Number.isFinite(pass)||pass<0||pass>max)return fail(res,400,"Each subject needs valid maximum and pass marks");
  const sub=await Subject.findOne({_id:item.subjectId,schoolId:req.user.schoolId,status:"active"});
  if(!sub||!(sub.classIds||[]).some(x=>same(x,classId)))return fail(res,400,"A selected subject is not assigned to this class");
 }
 if(startDate&&endDate&&new Date(endDate)<new Date(startDate))return fail(res,400,"End date cannot be before start date");
 const exam=await Exam.create({schoolId:req.user.schoolId,name,examType,classId,sectionId,academicYear,startDate,endDate,subjects,instructions});
 res.status(201).json({success:true,message:"Exam created",data:{exam:await populateExam(Exam.findById(exam._id))}});
}
export async function updateExam(req,res){
 if(!validId(req.params.examId))return fail(res,400,"Invalid exam ID");
 const exam=await Exam.findOne({_id:req.params.examId,schoolId:req.user.schoolId});if(!exam)return fail(res,404,"Exam not found");
 if(exam.status==="completed")return fail(res,409,"Completed exams cannot be edited");
 const allowed=["name","examType","startDate","endDate","instructions","status"];
 for(const k of allowed)if(req.body[k]!==undefined)exam[k]=req.body[k];
 if(req.body.status==="published"&&!exam.subjects.length)return fail(res,400,"Add subjects before publishing");
 await exam.save();res.json({success:true,message:"Exam updated",data:{exam:await populateExam(Exam.findById(exam._id))}});
}
export async function deleteExam(req,res){
 const exam=await Exam.findOne({_id:req.params.examId,schoolId:req.user.schoolId});if(!exam)return fail(res,404,"Exam not found");
 exam.status="archived";await exam.save();res.json({success:true,message:"Exam archived"});
}
export async function getExamStudents(req,res){
 const exam=await Exam.findOne({_id:req.params.examId,schoolId:req.user.schoolId});if(!exam)return fail(res,404,"Exam not found");
 if(req.user.role==="teacher"){const teacher=await Teacher.findOne({schoolId:req.user.schoolId,userId:req.user._id});const assigned=teacher?await Subject.find({schoolId:req.user.schoolId,teacherId:teacher._id,_id:{$in:exam.subjects.map(s=>s.subjectId)}}).select("_id"):[];if(!assigned.length)return fail(res,403,"This examination is not assigned to you");}
 const students=await Student.find({schoolId:req.user.schoolId,classId:exam.classId,sectionId:exam.sectionId,status:"active"}).populate("userId","firstName lastName email").sort({lastName:1,firstName:1});
 const results=await ExamResult.find({schoolId:req.user.schoolId,examId:exam._id});const byStudent=new Map(results.map(r=>[String(r.studentId),r]));
 res.json({success:true,data:{students:students.map(s=>({student:s,result:byStudent.get(String(s._id))||null}))}});
}
export async function saveExamResults(req,res){
 const {results,publish=false}=req.body;if(!Array.isArray(results)||!results.length)return fail(res,400,"Provide at least one student result");
 if(req.user.role==="teacher"&&publish)return fail(res,403,"Only an administrator can publish final results");
 const exam=await Exam.findOne({_id:req.params.examId,schoolId:req.user.schoolId});if(!exam)return fail(res,404,"Exam not found");
 if(exam.status==="archived")return fail(res,409,"Archived exam cannot accept results");
 if(req.user.role==="teacher"){
  const teacher=await Teacher.findOne({schoolId:req.user.schoolId,userId:req.user._id});
  if(!teacher)return fail(res,403,"Teacher profile not found");
  const assigned=await Subject.find({schoolId:req.user.schoolId,teacherId:teacher._id}).select("_id");const ids=new Set(assigned.map(x=>String(x._id)));
  if(results.some(r=>!Array.isArray(r.marks)||r.marks.some(m=>!ids.has(String(m.subjectId)))))return fail(res,403,"You can only enter marks for your assigned subjects");
 }
 const studentIds=results.map(r=>r.studentId);if(studentIds.some(id=>!validId(id))||new Set(studentIds.map(String)).size!==studentIds.length)return fail(res,400,"Student IDs must be valid and unique");
 const students=await Student.find({schoolId:req.user.schoolId,_id:{$in:studentIds},classId:exam.classId,sectionId:exam.sectionId,status:"active"}).select("_id");if(students.length!==results.length)return fail(res,400,"One or more students do not belong to this exam class and section");
 const subjectMap=new Map(exam.subjects.map(s=>[String(s.subjectId),s]));const ops=[];
 for(const row of results){if(!Array.isArray(row.marks))return fail(res,400,"Marks must be an array");if(publish&&row.marks.length!==exam.subjects.length)return fail(res,400,"Enter marks or mark absent for every subject before publishing");const used=new Set();
  for(const mark of row.marks){const spec=subjectMap.get(String(mark.subjectId));if(!spec||used.has(String(mark.subjectId)))return fail(res,400,"Invalid or duplicate subject in marks");used.add(String(mark.subjectId));const value=Number(mark.marksObtained);if(mark.absent!==true&&(!Number.isFinite(value)||value<0||value>spec.maxMarks))return fail(res,400,"Marks must be between zero and the subject maximum");}
  let marks=row.marks.map(m=>({subjectId:m.subjectId,marksObtained:m.absent?0:Number(m.marksObtained),absent:m.absent===true,remarks:m.remarks||""}));
  if(req.user.role==="teacher"){
   const existing=await ExamResult.findOne({schoolId:req.user.schoolId,examId:exam._id,studentId:row.studentId}).select("marks");
   const merged=new Map((existing?.marks||[]).map(m=>[String(m.subjectId),m.toObject()]));for(const m of marks)merged.set(String(m.subjectId),m);marks=[...merged.values()];
  }
  const prior=await ExamResult.findOne({schoolId:req.user.schoolId,examId:exam._id,studentId:row.studentId}).select("status publishedAt");
  ops.push({updateOne:{filter:{schoolId:req.user.schoolId,examId:exam._id,studentId:row.studentId},update:{$set:{marks,overallRemarks:row.overallRemarks||"",status:publish?"published":(req.user.role==="teacher"?(prior?.status||"draft"):"draft"),publishedAt:publish?new Date():(req.user.role==="teacher"?(prior?.publishedAt||null):null),enteredBy:req.user._id}},upsert:true}});
 }
 await ExamResult.bulkWrite(ops,{ordered:true});
 if(publish&&exam.status==="draft"){exam.status="published";await exam.save();}
 res.json({success:true,message:publish?"Results saved and published":"Results saved as draft",data:{count:results.length}});
}
export async function getMyResults(req,res){
 let students=[];
 if(req.user.role==="student")students=await Student.find({schoolId:req.user.schoolId,userId:req.user._id}).select("_id firstName lastName admissionNumber");
 else if(req.user.role==="parent")students=await Student.find({schoolId:req.user.schoolId,parentUserId:req.user._id}).select("_id firstName lastName admissionNumber");
 else return fail(res,403,"This endpoint is for students and parents");
 const studentIds=students.map(s=>s._id);const results=await ExamResult.find({schoolId:req.user.schoolId,studentId:{$in:studentIds},status:"published"}).populate({path:"examId",populate:[{path:"classId",select:"name code"},{path:"subjects.subjectId",select:"name code"}]}).populate("marks.subjectId","name code").populate("studentId","firstName lastName admissionNumber").sort({createdAt:-1});
 const examIds=[...new Set(results.map(r=>String(r.examId?._id)).filter(Boolean))],ranks={};
 for(const examId of examIds){const all=await ExamResult.find({schoolId:req.user.schoolId,examId,status:"published"}).select("marks");const exam=results.find(r=>same(r.examId?._id,examId))?.examId;const maximum=(exam?.subjects||[]).reduce((n,s)=>n+Number(s.maxMarks||0),0);const scores=all.map(r=>({id:String(r._id),percentage:maximum?100*r.marks.reduce((n,m)=>n+(m.absent?0:Number(m.marksObtained||0)),0)/maximum:0})).sort((a,b)=>b.percentage-a.percentage);let last=null,rank=0;scores.forEach((s,i)=>{if(last===null||s.percentage!==last)rank=i+1;ranks[s.id]=rank;last=s.percentage;});}
 const enriched=results.map(r=>({...r.toObject(),rank:ranks[String(r._id)]||null}));res.json({success:true,data:{students,results:enriched}});
}
