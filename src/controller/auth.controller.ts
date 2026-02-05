import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { AppDataSource } from "../data-source";
import { User, UserRole } from "../entities/User";
import { generatePassword } from "../utils/password";
import { sendCredentials } from "../utils/email";
import jwt from "jsonwebtoken";

export async function register(req: Request, res: Response) {
  const { email } = req.body;
  const userRepo = AppDataSource.getRepository(User);

  const existingUser = await userRepo.findOne({ where: { email } });
  if (existingUser) {
    return res.status(400).json({ message: "Email already registered" });
  }

  const plainPassword = generatePassword();
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const user = userRepo.create({
    email,
    password: hashedPassword,
    role: UserRole.BUYER,
  });

  await userRepo.save(user);

  await sendCredentials(email, plainPassword);

  res.status(201).json({
    message: "User registered successfully. Check email for credentials.",
  });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOne({ where: { email } });
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: "1d" },
  );

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
  });
}
