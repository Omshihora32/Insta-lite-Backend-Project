import commentModel from "../models/comment.model.js";
import postModel from "../models/post.model.js";
import likeModel from "../models/likes.model.js";

/**
 * @route POST => /api/posts
 * @desc Create a new Post
 * @access private
 */
export const createPost = async (req, res) => {
  const user = req.user; // Assuming the user is attached to the request object by the authentication middleware
  const caption = req.body.caption;
  const files = req.files; // Assuming the user is attached to the request object by file upload middleware

  const media = files.map((file) => {
    return {
      url: `/upload/${file.filename}`, // assuming file are served from /public/uplaod folder
      mediaType: file.mimetype.startsWith("image") ? "image" : "video", // determine the media type
    };
  });

  const post = await postModel.create({
    user: user.id, // Assuming the user object has an _id property
    caption: caption,
    media: media,
  });

  return res.status(201).json({
    message: "Post created successfully",
    data: { post },
  });
};

/**
 * @route GET => /api/posts
 * @desc get all the post of logged in user
 * @access private
 */

export const getPosts = async (req, res) => {
  const user = req.user;

  const posts = await postModel.find({ user: user.id });

  return res.status(201).json({
    message: "Posts Fetched Succeessfully",
    data: {
      posts,
    },
  });
};

/**
 * @route GET /api/posts
 * @desc get all posts of specific user
 * @access public
 */

export const getUserPosts = async (req, res) => {
  const userId = req.params.userId;
  const posts = await postModel
    .find({ user: userId })
    .populate("user", "_id username");

  return res.status(201).json({
    message: "Post Fetched Successfully",
    data: {
      posts,
    },
  });
};

/**
 * @route POST /api/posts/comment/:postId
 * @desc make comment on specific post
 * @access private
 */

export const addComment = async (req, res) => {
  const { content } = req.body;
  const user = req.user;
  const postId = req.params.postId;

  // ====== find the post is exist or not? =========================
  const post = await postModel.findById(postId);

  if (!post) {
    return res.status(404).json({ message: "Post Not Found" });
  }

  // ===== if post exist then create comment =======================
  const comment = await commentModel.create({
    user: user.id,
    post: postId,
    content: content,
  });

  return res.status(201).json({
    message: "Comment Added Successfully",
    data: { comment },
  });
};

export const addCommentReply = async (req, res) => {
  const { content } = req.body;
  const user = req.user;
  const postId = req.params.postId;
  const parentCommentId = req.params.commentId;

  // === check if post exist or not? ==============================
  const post = await postModel.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post Not Found" });
  }

  // ===== check if parentComment is exist or not? ================
  const parentComment = await commentModel.findOne({
    _id: parentCommentId,
    post: postId,
  });

  if (!parentComment) {
    return res.status(404).json({ message: "Parent Comment not found" });
  }

  // ============= now create the comment ========================
  const comment = await commentModel.create({
    user: user.id,
    post: postId,
    content: content,
    parentComment: parentCommentId,
  });

  // ============== generate response ============================
  return res.status(201).json({
    message: "Reply Added Successfully",
    data: { comment },
  });
};

/**
 * @route GET /api/posts/comment/:postId/:commentId
 * @desc get all the comment on a specific post
 * @access private
 */
export const getComment = async (req, res) => {
  const postId = req.params.postId;

  // === check if post exist or not? =============================
  const post = await postModel.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post Not Found" });
  }

  // === get all the comments (only parrent) =====================
  const comments = await commentModel.find({
    post: postId,
    parentComment: null,
  });

  // ========== generate responds ================================
  return res.status(201).json({
    message: "Comments Fetched Successfully",
    data: { comments },
  });
};

/**
 * @route GET /api/posts/comment/:postId/:commentId
 * @desc get all replies of specific comment on a post
 * @access private
 */
export const getReplies = async (req, res) => {
  const postId = req.params.postId;
  const parentCommentId = req.params.commentId;

  // === check if post exist or not? ================================
  const post = await postModel.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post Not Found" });
  }

  // ==== check if parent comment exist or not? =====================
  const parentComment = await commentModel.findOne({
    _id: parentCommentId,
    post: postId,
  });
  if (!parentComment) {
    return res.status(401).json({ message: "Parent Comment Not Found" });
  }

  // =========== if post and comment both exist then ================
  // ============ Get All the repies ================================
  const replies = await commentModel.find({
    post: postId,
    parentComment: parentCommentId,
  });

  // ============== generate the responds ===========================
  return res.status(200).json({
    message: "Replies Fetched Successfully",
    replies: { replies },
  });
};

/**
 * @route POST /api/posts/likes/:postId
 * @desc Like a Specific Post
 * @access private
 */
export const likePost = async (req, res) => {
  const user = req.user;
  const postId = req.params.postId;

  // ========== check if post exist or not? =======================
  const post = await postModel.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post Not Found" });
  }

  // ==== check is user already like the post or not? =============
  const isAlreadyLiked = await likeModel.findOne({
    user: user.id,
    post: postId,
  });

  if (isAlreadyLiked) {
    await likeModel.findByIdAndDelete(isAlreadyLiked._id);
    return res.status(200).json({
      message: "Post Unliked Successfully",
      data: { isLiked: false, likeId: isAlreadyLiked._id },
    });
  }

  // ================ add the like in the post ====================
  const like = await likeModel.create({
    user: user.id,
    post: postId,
  });

  // ================ generate the responds =======================
  return res.status(201).json({
    message: "Post Liked Successfully",
    data: { isLiked: true, likeId: like._id },
  });
};
