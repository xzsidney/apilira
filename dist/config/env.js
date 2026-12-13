"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ALLOWED_ORIGINS = exports.JWT_SECRET = void 0;
exports.getJwtSecret = getJwtSecret;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const DEV_JWT_FALLBACK = "lirarpg_super_secret_key_2026_971b8d43";
function getJwtSecret() {
    const secret = process.env.JWT_SECRET?.trim();
    if (secret) {
        return secret;
    }
    if (process.env.NODE_ENV === "production") {
        throw new Error("FATAL: Variável de ambiente JWT_SECRET não está definida em produção.");
    }
    return DEV_JWT_FALLBACK;
}
// Fail-fast na inicialização caso JWT_SECRET falte em produção
exports.JWT_SECRET = getJwtSecret();
exports.ALLOWED_ORIGINS = [
    "https://liragames.com.br",
    "https://www.liragames.com.br",
    ...(process.env.NODE_ENV !== "production"
        ? ["http://localhost:3000", "http://localhost:5173"]
        : []),
];
