import User from "../models/User.js";
import {asyncHandler} from "../utils/asyncHandler.js";
export const getOverview=asyncHandler(async(req,res)=>{const schoolId=req.user.schoolId,base={schoolId};const [students,teachers,parents,activeUsers,inactiveUsers]=await Promise.all([User.countDocuments({...base,role:"student"}),User.countDocuments({...base,role:"teacher"}),User.countDocuments({...base,role:"parent"}),User.countDocuments({...base,isActive:true}),User.countDocuments({...base,isActive:false})]);res.json({success:true,data:{students,teachers,parents,activeUsers,inactiveUsers}});});
