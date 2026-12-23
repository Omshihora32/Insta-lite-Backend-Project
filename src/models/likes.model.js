import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: [true, "User Is Required"],
    },
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "posts",
      required: [true, "Post Is Required"],
    },
  },
  { timestamps: true },
);

const likeModel = mongoose.model("likes", likeSchema);

export default likeModel;