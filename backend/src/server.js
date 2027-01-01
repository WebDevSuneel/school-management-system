import "dotenv/config";
import http from "node:http";
import jwt from "jsonwebtoken";
import {Server} from "socket.io";
import app from "./app.js";
import {connectDB} from "./config/db.js";
import User from "./models/User.js";
const PORT=process.env.PORT||5000;
try{
 await connectDB();
 const server=http.createServer(app);
 const io=new Server(server,{cors:{origin:(process.env.CLIENT_ORIGIN||"http://localhost:5173").split(","),methods:["GET","POST"]}});
 io.use(async(socket,next)=>{try{const token=socket.handshake.auth?.token;if(!token)return next(new Error("Authentication required"));const payload=jwt.verify(token,process.env.JWT_SECRET);const user=await User.findById(payload.sub).select("_id schoolId role isActive emailVerified");if(!user||!user.isActive||!user.emailVerified)return next(new Error("Account unavailable"));socket.user={id:String(user._id),schoolId:String(user.schoolId),role:user.role};next();}catch{next(new Error("Invalid or expired token"));}});
 io.on("connection",socket=>{socket.join(`user:${socket.user.id}`);socket.join(`school:${socket.user.schoolId}`);socket.on("chat:typing",({to,typing})=>{if(typeof to==="string"&&to.length<64)io.to(`user:${to}`).emit("chat:typing",{from:socket.user.id,typing:Boolean(typing)});});});
 app.set("io",io);server.listen(PORT,()=>console.log(`API and Socket.IO listening on port ${PORT}`));
}catch(error){console.error("Failed to start server:",error.message);process.exit(1);}
