import mongoose from "mongoose";
import Notice from "../models/Notice.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import Student from "../models/Student.js";
import {asyncHandler} from "../utils/asyncHandler.js";

const fail=(res,status,message)=>res.status(status).json({success:false,message});
const id=(v)=>mongoose.isValidObjectId(v);
async function visibleClassIds(user){
 if(user.role==="admin")return null;
 if(user.role==="student") {const s=await Student.findOne({schoolId:user.schoolId,userId:user._id,status:"active"}).select("classId");return s?.classId?[s.classId]:[];}
 if(user.role==="parent"){const kids=await Student.find({schoolId:user.schoolId,parentUserId:user._id,status:"active"}).select("classId");return [...new Set(kids.map(k=>String(k.classId)).filter(Boolean))];}
 return null;
}
export const listNotices=asyncHandler(async(req,res)=>{
 const now=new Date();const classes=await visibleClassIds(req.user);
 const filter={schoolId:req.user.schoolId,archived:false,publishedAt:{$lte:now},$or:[{expiresAt:null},{expiresAt:{$exists:false}},{expiresAt:{$gt:now}}]};
 if(req.user.role!=="admin"){
  const audience=[{audienceRoles:req.user.role,classIds:{$size:0}},{audienceRoles:req.user.role,classIds:{$exists:false}}];
  if(classes!==null&&classes.length)audience.push({audienceRoles:req.user.role,classIds:{$in:classes}});
  filter.$and=[{$or:audience}];
 }
 const items=await Notice.find(filter).populate("createdBy","firstName lastName role").sort({publishedAt:-1}).limit(100);res.json({success:true,data:{notices:items}});
});
export const createNotice=asyncHandler(async(req,res)=>{
 const {title,body,category="general",audienceRoles,classIds=[],expiresAt}=req.body;
 if(!title?.trim()||!body?.trim())return fail(res,400,"Title and message are required");
 const roles=Array.isArray(audienceRoles)&&audienceRoles.length?audienceRoles:["admin","teacher","student","parent"];
 if(roles.some(r=>! ["admin","teacher","student","parent"].includes(r)))return fail(res,400,"Invalid audience role");
 if(!Array.isArray(classIds)||classIds.some(x=>!id(x)))return fail(res,400,"Invalid class selection");
 const notice=await Notice.create({schoolId:req.user.schoolId,title,body,category,audienceRoles:roles,classIds,expiresAt:expiresAt||undefined,createdBy:req.user._id});
 const io=req.app.get("io");io?.to(`school:${req.user.schoolId}`).emit("notice:new",{noticeId:String(notice._id)});
 res.status(201).json({success:true,data:{notice}});
});
export const updateNotice=asyncHandler(async(req,res)=>{const n=await Notice.findOne({ _id:req.params.noticeId,schoolId:req.user.schoolId });if(!n)return fail(res,404,"Notice not found");for(const k of ["title","body","category","audienceRoles","classIds","expiresAt"]){if(req.body[k]!==undefined)n[k]=req.body[k];}await n.save();res.json({success:true,data:{notice:n}});});
export const archiveNotice=asyncHandler(async(req,res)=>{const n=await Notice.findOneAndUpdate({_id:req.params.noticeId,schoolId:req.user.schoolId},{archived:true},{new:true});if(!n)return fail(res,404,"Notice not found");res.json({success:true,message:"Notice archived"});});

export const listContacts=asyncHandler(async(req,res)=>{const users=await User.find({schoolId:req.user.schoolId,isActive:true,_id:{$ne:req.user._id}}).select("firstName lastName role email").sort({firstName:1}).limit(300);res.json({success:true,data:{contacts:users}});});
export const listConversations=asyncHandler(async(req,res)=>{const rows=await Message.aggregate([{$match:{schoolId:new mongoose.Types.ObjectId(String(req.user.schoolId)),participants:req.user._id}},{$sort:{createdAt:-1}},{$group:{_id:{ $cond:[{$eq:["$senderId",req.user._id]},"$recipientId","$senderId"]},lastMessage:{$first:"$$ROOT"},unread:{$sum:{$cond:[{$and:[{$eq:["$recipientId",req.user._id]},{$eq:["$readAt",null]}]},1,0]}}}},{$sort:{"lastMessage.createdAt":-1}}]);const ids=rows.map(r=>r._id);const people=await User.find({_id:{$in:ids}}).select("firstName lastName role");const map=new Map(people.map(p=>[String(p._id),p]));res.json({success:true,data:{conversations:rows.map(r=>({user:map.get(String(r._id)),lastMessage:r.lastMessage,unread:r.unread}))}});});
export const getMessages=asyncHandler(async(req,res)=>{const other=req.params.userId;if(!id(other))return fail(res,400,"Invalid user");const person=await User.findOne({_id:other,schoolId:req.user.schoolId,isActive:true});if(!person)return fail(res,404,"User not found");const messages=await Message.find({schoolId:req.user.schoolId,participants:{$all:[req.user._id,person._id]}}).sort({createdAt:1}).limit(300).populate("senderId","firstName lastName role");await Message.updateMany({schoolId:req.user.schoolId,senderId:person._id,recipientId:req.user._id,readAt:null},{$set:{readAt:new Date()}});res.json({success:true,data:{messages,contact:person}});});
export const sendMessage=asyncHandler(async(req,res)=>{const recipientId=req.params.userId,body=req.body.body?.trim();if(!id(recipientId)||!body)return fail(res,400,"A valid recipient and message are required");if(body.length>5000)return fail(res,400,"Message is too long");if(String(recipientId)===String(req.user._id))return fail(res,400,"You cannot message yourself");const recipient=await User.findOne({_id:recipientId,schoolId:req.user.schoolId,isActive:true});if(!recipient)return fail(res,404,"Recipient not found");const message=await Message.create({schoolId:req.user.schoolId,participants:[req.user._id,recipient._id],senderId:req.user._id,recipientId:recipient._id,body});const populated=await message.populate("senderId","firstName lastName role");const io=req.app.get("io");io?.to(`user:${recipient._id}`).emit("message:new",{message:populated});io?.to(`user:${req.user._id}`).emit("message:new",{message:populated});res.status(201).json({success:true,data:{message:populated}});});
export const unreadCount=asyncHandler(async(req,res)=>{const count=await Message.countDocuments({schoolId:req.user.schoolId,recipientId:req.user._id,readAt:null});res.json({success:true,data:{unread:count}});});
