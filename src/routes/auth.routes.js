import { Router } from "express";
import * as authController from "../controller/auth.controller.js";

const authRouter = Router();

//========================================================

/**
 * @method POST
 * @route /api/auth/register
 */

authRouter.post("/register", authController.registerUser);

/**
 * @method POST
 * @route /api/auth/login
 */

authRouter.post("/login", authController.loginUser);

//========================================================

export default authRouter;