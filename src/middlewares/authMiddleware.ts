import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env";

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: string;
}

export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Token de autenticação não fornecido" });
  }

  const parts = authHeader.split(" ");

  if (parts.length !== 2) {
    return res.status(401).json({ error: "Erro no formato do token" });
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ error: "Token malformatado" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role?: string };
    req.userId = decoded.id;
    req.userRole = decoded.role;
    (req as any).user = { id: decoded.id, role: decoded.role };
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Token inválido ou expirado" });
  }
};

export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.userRole || !allowedRoles.includes(req.userRole)) {
      return res.status(403).json({
        error: "Acesso negado: você não possui permissão para acessar este recurso."
      });
    }
    return next();
  };
};

export function isNarratorOrAdmin(req: AuthenticatedRequest): boolean {
  return req.userRole === "MESTRE" || req.userRole === "ADMIN";
}

export function isAuthorizedForCharacter(
  req: AuthenticatedRequest,
  character: { userId?: string | null; isNpc?: boolean },
  allowNpcRead = false
): boolean {
  if (isNarratorOrAdmin(req)) {
    return true;
  }
  if (allowNpcRead && character.isNpc) {
    return true;
  }
  return Boolean(req.userId && character.userId && character.userId === req.userId);
}

