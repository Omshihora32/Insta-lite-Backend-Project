import { Router } from "express";
import authRouter from "./auth.routes.js";
import postRouter from "./post.routes.js";

const indexRouter = Router();

// ------- use the authRouter for all routes starting with /api/auth
indexRouter.use("/auth", authRouter);
// ------- use the postRouter for all routes starting with /api/posts
indexRouter.use("/posts", postRouter);

export default indexRouter;
