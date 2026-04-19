import { z } from "zod";

// REGISTER VALIDATION
export const registerSchema = z.object({
  username: z.string().min(6, "Username too short"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password too weak")
});

// LOGIN VALIDATION
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(10)
});