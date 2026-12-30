import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema({
 schoolId:{type:mongoose.Schema.Types.ObjectId,ref:"School",index:true},
 firstName:{type:String,required:true,trim:true,maxlength:60}, lastName:{type:String,required:true,trim:true,maxlength:60},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true}, phone:{type:String,trim:true},
 password:{type:String,required:true,minlength:8,select:false}, role:{type:String,enum:["admin","teacher","student","parent"],default:"student"},
 isActive:{type:Boolean,default:true},emailVerified:{type:Boolean,default:false},
 emailOtpHash:{type:String,select:false},emailOtpExpiresAt:Date,emailOtpAttempts:{type:Number,default:0,select:false},
 resetOtpHash:{type:String,select:false},resetOtpExpiresAt:Date,resetOtpAttempts:{type:Number,default:0,select:false},lastLoginAt:Date
},{timestamps:true});
userSchema.pre("save",async function(){if(this.isModified("password"))this.password=await bcrypt.hash(this.password,12);});
userSchema.methods.comparePassword=function(candidate){return bcrypt.compare(candidate,this.password);};
userSchema.set("toJSON",{transform(_d,r){delete r.password;delete r.emailOtpHash;delete r.resetOtpHash;delete r.emailOtpAttempts;delete r.resetOtpAttempts;delete r.__v;return r;}});
export default mongoose.model("User",userSchema);
