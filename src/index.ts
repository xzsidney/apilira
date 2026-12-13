import http from "http";
import { Server as SocketIOServer } from "socket.io";
import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import sequelize from "./config/db";
import { ALLOWED_ORIGINS } from "./config/env";
import { initFamilySocket } from "./services/familySocketService";
import { WorldDirectorService } from "./services/WorldDirectorService";

const PORT = process.env.PORT || 3001;

const server = http.createServer(app);

// Inicializa Socket.IO com suporte a CORS
const io = new SocketIOServer(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Inicializa o serviço de WebSockets da Família Lira
initFamilySocket(io);

server.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`  LiraRPG API + WebSockets rodando em http://localhost:${PORT}`);
  console.log(`  Ambiente: ${process.env.NODE_ENV || "development"}`);
  console.log(`===============================================`);

  // Rotina leve de manutenção do World Director (expira tags vencidas e esfria bairros)
  const initialMaintenanceTimer = setTimeout(() => {
    WorldDirectorService.runMaintenance().catch((err) =>
      console.error("[WorldDirector] Erro na manutenção inicial:", err)
    );
  }, 15_000);

  const maintenanceInterval = setInterval(() => {
    WorldDirectorService.runMaintenance().catch((err) =>
      console.error("[WorldDirector] Erro na manutenção periódica:", err)
    );
  }, 60 * 60 * 1000);

  const shutdown = (signal: string) => {
    console.log(`[Server] Sinal ${signal} recebido. Encerrando graciosamente...`);
    clearTimeout(initialMaintenanceTimer);
    clearInterval(maintenanceInterval);

    io.close(() => {
      server.close(async () => {
        try {
          await sequelize.close();
          console.log("[Server] Conexões HTTP, WS e DB encerradas.");
          process.exit(0);
        } catch (err) {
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

