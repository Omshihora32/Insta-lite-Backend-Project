import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import * as postController from "../controller/post.controller.js";
import multer from "multer";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/upload/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname); // specify the filename for  the uploaded file
  },
});

const upload = multer({ storage: storage });

const postRouter = Router();

/**
 * @route POST /api/posts
 * @desc Create a new Post
 * @access private
 */
postRouter.post("/", authenticate, upload.array("files", 10), postController.createPost ); // assuming 'files' is the field name for uploaded file in the request


/**
 * @route GET /api/posts
 * @desc get all posts of logged in user
 * @access private
 */
postRouter.get("/", authenticate, postController.getPosts); 


/**
 * @route GET /api/posts/:userId
 * @desc get all posts of a specific user
 * @access private
 */
postRouter.get("/:userId", authenticate, postController.getUserPosts); 


/**
 * @route POST /api/posts/comment/:postId
 * @desc make comment on specific post
 * @access private
 */
postRouter.post("/comments/:postId", authenticate, postController.addComment); 


/**
 * @route POST /api/posts/comment/:postId/:commentId
 * @desc make reply of specific Comment
 * @access private
 */
postRouter.post("/comments/:postId/:commentId", authenticate, postController.addCommentReply); 


/**
 * @route GET /api/posts/comment/:postId/:commentId
 * @desc get all the comment on a specific post
 * @access private
 */
postRouter.get("/comments/:postId", authenticate, postController.getComment);



/**
 * @route GET /api/posts/comment/:postId/:commentId
 * @desc get all replies of specific comment on a post
 * @access private
 */
postRouter.get("/comments/:postId/:commentId", authenticate, postController.getReplies); 


/**
 * @route POST /api/posts/likes/:postId
 * @desc add like to the specific Post
 * @access private
 */
postRouter.post("/likes/:postId", authenticate, postController.likePost); 

export default postRouter;
