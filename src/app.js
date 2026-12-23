import morgan from "morgan";
import express from "express";
import cookieParser from "cookie-parser";
import indexRouter from "./routes/index.routes.js";

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(morgan("dev"));
app.use("/api", indexRouter);
app.use(express.static("public")); // serve static file from the 'public' diractory

export default app;
