import mongoose from "mongoose";
const schoolSchema = new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:140}, email:{type:String,required:true,lowercase:true,trim:true,unique:true},
 phone:{type:String,required:true,trim:true}, address:{type:String,trim:true}, city:{type:String,trim:true}, state:{type:String,trim:true}, postalCode:{type:String,trim:true},
 status:{type:String,enum:["pending","active","suspended"],default:"pending"}
},{timestamps:true});
export default mongoose.model("School",schoolSchema);
