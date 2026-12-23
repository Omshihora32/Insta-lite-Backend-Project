import userModel from "../models/user.model.js";
import { generateToken, verifyToken } from "../utils/auth.utils.js";

export const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  // ============== find user ============================
  const user = await userModel.findOne({
    $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }],
  });

  // ========== if user found then no need to register ===
  if (user) {
    return res
      .status(400)
      .json({ message: "Username or email already exists" });
  }

  // ========= otherwise register them ===================
  const newUser = await userModel.create({
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    password: password,
  });

  // ========= reusable function Called Utils ===========
  const token = generateToken({ id: newUser._id, username: newUser.username });

  // ======== save info inside cookie ===================
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 3600000, // 1 hour in millisecond
  });

  // ============= return status ========================
  return res.status(201).json({
    message: "User Register Successfully",
    user: {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
    },
  });
};

export const loginUser = async (req, res) => {
  const { username, email, password } = req.body;

  // =========== get the user ====================
  const user = await userModel.findOne({
    $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }],
  });

  // ======== check is user registered ===========
  if (!user) {
    return res.status(400).json({
      message: "Invalid Credintials",
    });
  }

  // =============== check password ==============
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    return res.status(400).json({
      message: "Invalid Credintials",
    });
  }

  // ============== create token =================
  const token = generateToken({ id: user._id, username: user.username });

  // =========== save in to cookie ===============
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 3600000, // 1 hour in milisecond
  });

  // ============= generate status ===============
  return res.status(201).json({
    message: "User Logged In Successfully",
  });
};
