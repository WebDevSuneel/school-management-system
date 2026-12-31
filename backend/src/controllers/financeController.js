import mongoose from "mongoose";
import FeeStructure from "../models/FeeStructure.js";
import Invoice from "../models/Invoice.js";
import Payment from "../models/Payment.js";
import Student from "../models/Student.js";
import ClassRoom from "../models/ClassRoom.js";

const school=req=>req.user.schoolId;
const fail=(res,status,message)=>res.status(status).json({success:false,message});
const validId=id=>mongoose.isValidObjectId(id);
const pageParams=q=>({page:Math.max(1,Number(q.page)||1),limit:Math.min(100,Math.max(1,Number(q.limit)||20))});
async function visibleStudentIds(req){
 if(req.user.role==="admin")return null;
 const filter=req.user.role==="parent"?{parentUserId:req.user._id}:{userId:req.user._id};
 return (await Student.find({schoolId:school(req),...filter}).distinct("_id"));
}
function makeNumber(prefix){return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;}

export async function listFeeStructures(req,res){
 const {page,limit}=pageParams(req.query);const filter={schoolId:school(req),status:req.query.status||"active"};
 if(req.query.search)filter.name={$regex:req.query.search.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),$options:"i"};
 const [items,total]=await Promise.all([FeeStructure.find(filter).populate("classIds","name code").sort({createdAt:-1}).skip((page-1)*limit).limit(limit),FeeStructure.countDocuments(filter)]);
 res.json({success:true,data:{items,total,page,limit,pages:Math.ceil(total/limit)}});
}
export async function createFeeStructure(req,res){
 const {name,academicYear,items,classIds=[],currency="INR"}=req.body;
 if(!name?.trim()||!academicYear?.trim()||!Array.isArray(items)||!items.length)return fail(res,400,"Name, academic year and at least one fee item are required");
 if(items.some(x=>!x.name?.trim()||!Number.isFinite(Number(x.amount))||Number(x.amount)<0))return fail(res,400,"Each fee item needs a name and a valid non-negative amount");
 if(classIds.length){const count=await ClassRoom.countDocuments({_id:{$in:classIds},schoolId:school(req),status:"active"});if(count!==new Set(classIds.map(String)).size)return fail(res,400,"One or more classes are invalid for this school");}
 const itemized=items.map(x=>({name:x.name.trim(),amount:Number(x.amount),frequency:x.frequency||"one_time",isOptional:Boolean(x.isOptional)}));
 const doc=await FeeStructure.create({schoolId:school(req),name:name.trim(),academicYear:academicYear.trim(),items:itemized,classIds,currency,createdBy:req.user._id});
 res.status(201).json({success:true,data:doc});
}
export async function updateFeeStructure(req,res){
 if(!validId(req.params.id))return fail(res,400,"Invalid fee structure id");
 const allowed={name:req.body.name,academicYear:req.body.academicYear,classIds:req.body.classIds,items:req.body.items,currency:req.body.currency,status:req.body.status};
 Object.keys(allowed).forEach(k=>allowed[k]===undefined&&delete allowed[k]);
 if(allowed.classIds){const count=await ClassRoom.countDocuments({_id:{$in:allowed.classIds},schoolId:school(req)});if(count!==new Set(allowed.classIds.map(String)).size)return fail(res,400,"Invalid class selection");}
 if(allowed.items&&(!allowed.items.length||allowed.items.some(x=>!x.name?.trim()||!Number.isFinite(Number(x.amount))||Number(x.amount)<0)))return fail(res,400,"Invalid fee items");
 const doc=await FeeStructure.findOneAndUpdate({_id:req.params.id,schoolId:school(req)},{$set:allowed},{new:true,runValidators:true});if(!doc)return fail(res,404,"Fee structure not found");res.json({success:true,data:doc});
}

async function createInvoiceForStudent({student,structure,selectedItemIds,dueDate,discount,createdBy,description}){
 const chosen=structure.items.filter(x=>!selectedItemIds?.length||selectedItemIds.includes(String(x._id)));
 if(!chosen.length)throw new Error("Select at least one fee item");
 const items=chosen.map(x=>({feeItemId:x._id,name:x.name,amount:x.amount}));const subtotal=items.reduce((sum,x)=>sum+x.amount,0);const off=Number(discount)||0;
 if(off<0||off>subtotal)throw new Error("Discount must be between zero and subtotal");
 return Invoice.create({schoolId:student.schoolId,studentId:student._id,feeStructureId:structure._id,invoiceNumber:makeNumber("INV"),academicYear:structure.academicYear,description,items,subtotal,discount:off,total:subtotal-off,balance:subtotal-off,dueDate,createdBy});
}
export async function createInvoice(req,res){
 const {studentId,feeStructureId,dueDate,discount=0,selectedItemIds,description}=req.body;
 if(!validId(studentId)||!validId(feeStructureId)||!dueDate||Number.isNaN(Date.parse(dueDate)))return fail(res,400,"Student, fee structure and valid due date are required");
 const [student,structure]=await Promise.all([Student.findOne({_id:studentId,schoolId:school(req),status:"active"}),FeeStructure.findOne({_id:feeStructureId,schoolId:school(req),status:"active"})]);
 if(!student||!structure)return fail(res,404,"Student or fee structure not found");
 if(structure.classIds.length&&!structure.classIds.some(id=>String(id)===String(student.classId)))return fail(res,400,"This fee structure is not assigned to the student's class");
 try{const invoice=await createInvoiceForStudent({student,structure,selectedItemIds,dueDate,discount,createdBy:req.user._id,description});res.status(201).json({success:true,data:invoice});}catch(e){return fail(res,400,e.message);}
}
export async function generateClassInvoices(req,res){
 const {classId,feeStructureId,dueDate,discount=0,sectionId}=req.body;
 if(!validId(classId)||!validId(feeStructureId)||!dueDate||Number.isNaN(Date.parse(dueDate)))return fail(res,400,"Class, fee structure and valid due date are required");
 const [klass,structure]=await Promise.all([ClassRoom.findOne({_id:classId,schoolId:school(req),status:"active"}),FeeStructure.findOne({_id:feeStructureId,schoolId:school(req),status:"active"})]);
 if(!klass||!structure)return fail(res,404,"Class or fee structure not found");
 if(structure.classIds.length&&!structure.classIds.some(id=>String(id)===String(classId)))return fail(res,400,"Fee structure is not assigned to this class");
 const filter={schoolId:school(req),classId,status:"active"};if(sectionId)filter.sectionId=sectionId;
 const students=await Student.find(filter);if(!students.length)return fail(res,404,"No active students found in this class/section");
 const invoices=[],errors=[];
 for(const student of students){try{const exists=await Invoice.exists({schoolId:school(req),studentId:student._id,feeStructureId:structure._id,dueDate:new Date(dueDate),status:{$ne:"cancelled"}});if(exists){errors.push({studentId:student._id,message:"Matching invoice already exists"});continue;}const invoice=await createInvoiceForStudent({student,structure,dueDate,discount,createdBy:req.user._id});invoices.push(invoice);}catch(e){errors.push({studentId:student._id,message:e.message});}}
 res.status(201).json({success:true,data:{created:invoices.length,skipped:errors.length,errors,invoices}});
}
export async function listInvoices(req,res){
 const {page,limit}=pageParams(req.query);const filter={schoolId:school(req)};
 await Invoice.updateMany({schoolId:school(req),status:{$in:["unpaid","partial"]},dueDate:{$lt:new Date()}},{$set:{status:"overdue"}});
 const visible=await visibleStudentIds(req);if(visible)filter.studentId={$in:visible};
 if(req.query.studentId&&validId(req.query.studentId)){if(visible&&!visible.some(x=>String(x)===String(req.query.studentId)))return fail(res,403,"You cannot view this student's invoices");filter.studentId=req.query.studentId;}
 if(req.query.status)filter.status=req.query.status;if(req.query.search)filter.invoiceNumber={$regex:req.query.search.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),$options:"i"};
 const [items,total]=await Promise.all([Invoice.find(filter).populate("studentId","firstName lastName admissionNumber classId").sort({dueDate:-1}).skip((page-1)*limit).limit(limit),Invoice.countDocuments(filter)]);
 res.json({success:true,data:{items,total,page,limit,pages:Math.ceil(total/limit)}});
}
export async function recordPayment(req,res){
 const {invoiceId,amount,method,transactionReference,paidAt,notes}=req.body;
 if(!validId(invoiceId)||!Number.isFinite(Number(amount))||Number(amount)<=0||!method)return fail(res,400,"Invoice, positive amount and payment method are required");
 const invoice=await Invoice.findOne({_id:invoiceId,schoolId:school(req)});if(!invoice)return fail(res,404,"Invoice not found");
 if(invoice.status==="cancelled")return fail(res,400,"Cancelled invoices cannot receive payments");
 const visible=await visibleStudentIds(req);if(visible&&!visible.some(x=>String(x)===String(invoice.studentId)))return fail(res,403,"You cannot pay this invoice");
 const value=Number(amount);if(value>invoice.balance)return fail(res,400,"Payment exceeds the outstanding balance");
 if(transactionReference?.trim()&&await Payment.exists({schoolId:school(req),transactionReference:transactionReference.trim()}))return fail(res,409,"This transaction reference has already been recorded");
 const updated=await Invoice.findOneAndUpdate({_id:invoice._id,schoolId:school(req),balance:{$gte:value},status:{$nin:["cancelled","paid"]}},{$inc:{paidAmount:value,balance:-value}},{new:true});
 if(!updated)return fail(res,409,"Invoice balance changed. Refresh and try again");
 updated.status=updated.balance===0?"paid":"partial";await updated.save();
 try{const payment=await Payment.create({schoolId:school(req),invoiceId:invoice._id,studentId:invoice.studentId,receiptNumber:makeNumber("RCT"),amount:value,method,transactionReference:transactionReference?.trim(),paidAt:paidAt||new Date(),receivedBy:req.user._id,notes});return res.status(201).json({success:true,data:{payment,invoice:updated}});}catch(e){await Invoice.updateOne({_id:invoice._id},{$inc:{paidAmount:-value,balance:value},$set:{status:invoice.paidAmount===0?"unpaid":"partial"}});if(e.code===11000)return fail(res,409,"Duplicate transaction reference");throw e;}
}
export async function listPayments(req,res){
 const {page,limit}=pageParams(req.query);const filter={schoolId:school(req),status:"completed"};const visible=await visibleStudentIds(req);if(visible)filter.studentId={$in:visible};if(req.query.invoiceId&&validId(req.query.invoiceId))filter.invoiceId=req.query.invoiceId;
 const [items,total]=await Promise.all([Payment.find(filter).populate("studentId","firstName lastName admissionNumber").populate("invoiceId","invoiceNumber total balance").populate("receivedBy","firstName lastName").sort({paidAt:-1}).skip((page-1)*limit).limit(limit),Payment.countDocuments(filter)]);res.json({success:true,data:{items,total,page,limit,pages:Math.ceil(total/limit)}});
}
export async function financeSummary(req,res){
 const match={schoolId:school(req)};const visible=await visibleStudentIds(req);if(visible)match.studentId={$in:visible};
 const [agg,counts,recent]=await Promise.all([Invoice.aggregate([{$match:{...match,status:{$ne:"cancelled"}}},{$group:{_id:null,billed:{$sum:"$total"},collected:{$sum:"$paidAmount"},outstanding:{$sum:"$balance"}}}]),Invoice.aggregate([{$match:match},{$group:{_id:"$status",count:{$sum:1}}}]),Payment.find({...match,status:"completed"}).populate("studentId","firstName lastName").sort({paidAt:-1}).limit(5)]);
 const now=new Date();const overdue=await Invoice.countDocuments({...match,status:{$in:["unpaid","partial"]},dueDate:{$lt:now}});
 res.json({success:true,data:{...(agg[0]||{billed:0,collected:0,outstanding:0}),overdue,invoiceCounts:Object.fromEntries(counts.map(x=>[x._id,x.count])),recentPayments:recent}});
}
export async function getReceipt(req,res){
 if(!validId(req.params.id))return fail(res,400,"Invalid payment id");const payment=await Payment.findOne({_id:req.params.id,schoolId:school(req),status:"completed"}).populate("studentId","firstName lastName admissionNumber classId").populate("invoiceId","invoiceNumber total paidAmount balance dueDate").populate("receivedBy","firstName lastName");if(!payment)return fail(res,404,"Receipt not found");const visible=await visibleStudentIds(req);if(visible&&!visible.some(x=>String(x)===String(payment.studentId._id)))return fail(res,403,"You cannot view this receipt");res.json({success:true,data:payment});
}
