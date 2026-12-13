import { Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { registerSchema, loginSchema } from "../schemas/authSchemas";
import { AuthenticatedRequest } from "../middlewares/authMiddleware";
import { User } from "../models";
import { JWT_SECRET } from "../config/env";

const generateToken = (userId: string, role: string): string => {
  return jwt.sign({ id: userId, role }, JWT_SECRET, { expiresIn: "30d" });
};

export const register = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const validated = registerSchema.safeParse(req.body);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dados inválidos para registro";
      return res.status(400).json({ error: firstError, errors: validated.error.errors, message: firstError });
    }

    const { email, password } = validated.data;
    const finalName = validated.data.name || validated.data.username || "Jogador";

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email já está cadastrado", message: "Email já está cadastrado" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user (role sempre JOGADOR no registro público)
    const user = await User.create({
      name: finalName,
      email,
      password: hashedPassword,
      role: "JOGADOR",
    });

    const token = generateToken(user.id, user.role);

    return res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error) {
    console.error("Erro no registro:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const login = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const validated = loginSchema.safeParse(req.body);
    if (!validated.success) {
      return res.status(400).json({ errors: validated.error.errors });
    }

    const { email, password } = validated.data;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: "Credenciais inválidas" });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: "Credenciais inválidas" });
    }

    const token = generateToken(user.id, user.role);

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error) {
    console.error("Erro no login:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const profile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: "Não autorizado" });
    }

    const user = await User.findByPk(req.userId, {
      attributes: ['id', 'name', 'email', 'role', 'createdAt']
    });

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    return res.json({ user });
  } catch (error) {
    console.error("Erro no perfil:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};
