import mongoose from "mongoose";
const markSchema=new mongoose.Schema({subjectId:{type:mongoose.Schema.Types.ObjectId,ref:"Subject",required:true},marksObtained:{type:Number,min:0,required:true},absent:{type:Boolean,default:false},remarks:{type:String,maxlength:500}},{_id:false});
const schema=new mongoose.Schema({schoolId:{type:mongoose.Schema.Types.ObjectId,ref:"School",required:true,index:true},examId:{type:mongoose.Schema.Types.ObjectId,ref:"Exam",required:true,index:true},studentId:{type:mongoose.Schema.Types.ObjectId,ref:"Student",required:true,index:true},marks:{type:[markSchema],default:[]},overallRemarks:{type:String,maxlength:2000},status:{type:String,enum:["draft","published"],default:"draft"},publishedAt:Date,enteredBy:{type:mongoose.Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
schema.index({schoolId:1,examId:1,studentId:1},{unique:true});
export default mongoose.model("ExamResult",schema);
