import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users", // users table name
    required: [true, "User is Required"],
  },
  media: [
    {
      url: {
        type: String,
        required: [true, "Media Url Is Required"],
      },
      mediaType: {
        type: String,
        enum: ["image", "video"],
        required: [true, "Media Type is Required"],
      },
    },
  ],
  caption: {
    type: String,
    trim: true,
    maxlength: [2200, "Caption Cannot exceed 2200 Character"],
  },
});

const postModel = mongoose.model("posts", postSchema);

export default postModel; 