import dotenv from "dotenv";

dotenv.config();

const DEV_JWT_FALLBACK = "lirarpg_super_secret_key_2026_971b8d43";

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "FATAL: Variável de ambiente JWT_SECRET não está definida em produção."
    );
  }

  return DEV_JWT_FALLBACK;
}

// Fail-fast na inicialização caso JWT_SECRET falte em produção
export const JWT_SECRET: string = getJwtSecret();

export const ALLOWED_ORIGINS: string[] = [
  "https://liragames.com.br",
  "https://www.liragames.com.br",
  ...(process.env.NODE_ENV !== "production"
    ? ["http://localhost:3000", "http://localhost:5173"]
    : []),
];
