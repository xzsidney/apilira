"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app_1 = __importDefault(require("./app"));
const db_1 = __importDefault(require("./config/db"));
const env_1 = require("./config/env");
const familySocketService_1 = require("./services/familySocketService");
const WorldDirectorService_1 = require("./services/WorldDirectorService");
const PORT = process.env.PORT || 3001;
const server = http_1.default.createServer(app_1.default);
// Inicializa Socket.IO com suporte a CORS
const io = new socket_io_1.Server(server, {
    cors: {
        origin: env_1.ALLOWED_ORIGINS,
        methods: ["GET", "POST"],
        credentials: true,
    },
});
// Inicializa o serviço de WebSockets da Família Lira
(0, familySocketService_1.initFamilySocket)(io);
server.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`  LiraRPG API + WebSockets rodando em http://localhost:${PORT}`);
    console.log(`  Ambiente: ${process.env.NODE_ENV || "development"}`);
    console.log(`===============================================`);
    // Rotina leve de manutenção do World Director (expira tags vencidas e esfria bairros)
    const initialMaintenanceTimer = setTimeout(() => {
        WorldDirectorService_1.WorldDirectorService.runMaintenance().catch((err) => console.error("[WorldDirector] Erro na manutenção inicial:", err));
    }, 15_000);
    const maintenanceInterval = setInterval(() => {
        WorldDirectorService_1.WorldDirectorService.runMaintenance().catch((err) => console.error("[WorldDirector] Erro na manutenção periódica:", err));
    }, 60 * 60 * 1000);
    const shutdown = (signal) => {
        console.log(`[Server] Sinal ${signal} recebido. Encerrando graciosamente...`);
        clearTimeout(initialMaintenanceTimer);
        clearInterval(maintenanceInterval);
        io.close(() => {
            server.close(async () => {
                try {
                    await db_1.default.close();
                    console.log("[Server] Conexões HTTP, WS e DB encerradas.");
                    process.exit(0);
                }
                catch (err) {
                    console.error("[Server] Erro ao fechar conexão com o banco:", err);
                    process.exit(1);
                }
            });
        });
        // Failsafe caso conexões fiquem penduradas
        setTimeout(() => process.exit(1), 10_000).unref();
    };
    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
});
