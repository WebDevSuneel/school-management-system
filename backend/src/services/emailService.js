import nodemailer from "nodemailer";
let transporter;
function getTransporter(){if(!process.env.SMTP_HOST||!process.env.SMTP_USER||!process.env.SMTP_PASS)return null;if(!transporter)transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:String(process.env.SMTP_SECURE).toLowerCase()==="true",auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});return transporter;}
export async function sendOtpEmail({to,name,otp,purpose}){
 const tx=getTransporter();
 if(!tx){if(process.env.NODE_ENV==="production")throw new Error("Email service is not configured");if(String(process.env.ALLOW_DEV_OTP).toLowerCase()==="true"){console.warn(`[DEV ONLY] ${purpose} OTP for ${to}: ${otp}`);return {delivered:false,devOtp:otp};}throw new Error("SMTP is not configured. Configure SMTP or enable ALLOW_DEV_OTP for local development.");}
 const label=purpose==="verify"?"email verification":"password reset";
 await tx.sendMail({from:process.env.EMAIL_FROM||process.env.SMTP_USER,to,subject:`SchoolSphere ${label} code`,text:`Hello ${name}, your ${label} code is ${otp}. It expires in 10 minutes. Do not share it.`,html:`<div style="font-family:Arial;max-width:520px;margin:auto"><h2>SchoolSphere</h2><p>Hello ${escapeHtml(name)},</p><p>Your ${label} code is:</p><h1 style="letter-spacing:8px">${otp}</h1><p>This code expires in 10 minutes. Do not share it.</p></div>`});
 return {delivered:true};
}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
