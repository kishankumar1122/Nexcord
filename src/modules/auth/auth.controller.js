import User from "./auth.model.js";
import client from "../../config/redis.js";
import { registerSchema, loginSchema } from "./auth.validator.js";
import {
  generateAccessToken,
  generateRefreshToken
} from "../../services/jwt.service.js";



export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // check required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // check if user exists
    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    // create user
    const user = await User.create({
      username,
      email,
      password
    });

    // generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // store refresh token in Redis
    await client.set(user._id.toString(), refreshToken, {
      EX: 7 * 24 * 60 * 60 // 7 days
    });

    // set cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // true in production (HTTPS)
      sameSite: "strict"
    });

    res.status(201).json({
      message: "User registered successfully",
      accessToken
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};



export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    // check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials"
      });
    }

    // generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // save refresh token in Redis
    await client.set(user._id.toString(), refreshToken, {
      EX: 7 * 24 * 60 * 60
    });

    // cookie set
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict"
    });

    res.json({
      message: "Login successful",
      accessToken
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};



export const logoutUser = async (req, res) => {
  try {
    const { userId } = req.body;

    // remove session from Redis
    await client.del(userId);

    // clear cookie
    res.clearCookie("refreshToken");

    res.json({
      message: "Logged out successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};