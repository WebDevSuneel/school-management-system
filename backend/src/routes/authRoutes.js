import {Router} from "express";
import {register,registerSchool,verifyEmail,resendVerification,login,forgotPassword,resetPassword,me} from "../controllers/authController.js";
import {protect} from "../middleware/auth.js";
const r=Router();r.post("/register",register);r.post("/register-school",registerSchool);r.post("/verify-email",verifyEmail);r.post("/resend-verification",resendVerification);r.post("/login",login);r.post("/forgot-password",forgotPassword);r.post("/reset-password",resetPassword);r.get("/me",protect,me);export default r;
