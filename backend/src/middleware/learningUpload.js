import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
const dir=path.resolve("src/uploads/learning");fs.mkdirSync(dir,{recursive:true});
const allowed=new Set(["application/pdf","image/jpeg","image/png","image/webp","text/plain","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"]);
const storage=multer.diskStorage({destination:(_req,_file,cb)=>cb(null,dir),filename:(_req,file,cb)=>{const ext=path.extname(file.originalname).toLowerCase().slice(0,12);cb(null,`${crypto.randomUUID()}${ext}`);}});
export const learningUpload=multer({storage,limits:{fileSize:15*1024*1024,files:5},fileFilter:(_req,file,cb)=>allowed.has(file.mimetype)?cb(null,true):cb(new Error("Unsupported file type. Upload PDF, Office documents, text or images."))});
export const fileInfo=f=>({name:f.originalname,url:`/uploads/learning/${f.filename}`,mimeType:f.mimetype,size:f.size});
