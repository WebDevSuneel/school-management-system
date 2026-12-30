import crypto from "crypto";
export const createOtp=()=>crypto.randomInt(100000,1000000).toString();
export const hashOtp=otp=>crypto.createHash("sha256").update(String(otp)).digest("hex");
export function otpMatches(otp,hash){const a=Buffer.from(hashOtp(otp),"hex"),b=Buffer.from(hash||"","hex");return a.length===b.length&&crypto.timingSafeEqual(a,b);}
