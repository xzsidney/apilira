import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import authRoutes from "./routes/authRoutes";
import { setupSwagger } from "./config/swagger";
import sequelize from "./config/db";
import { QueryTypes } from "sequelize";
import { ALLOWED_ORIGINS } from "./config/env";
import { authMiddleware, requireRole } from "./middlewares/authMiddleware";

const app = express();
app.set("trust proxy", 1);

// Security and utility middlewares
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: ALLOWED_ORIGINS,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  credentials: true
}));
app.use(express.json());

// Configure Swagger documentation
if (process.env.NODE_ENV !== "production") {
  setupSwagger(app);
}

// Serve static files for uploaded images

// Permite usar uma pasta fora do Github (na Hostinger) se a variável estiver definida
const uploadDir = process.env.PERSISTENT_UPLOAD_DIR || path.join(__dirname, "../public/uploads");
app.use("/uploads", express.static(uploadDir));


import definitionAttributeRoutes from "./routes/definitionAttributeRoutes";
import definitionSkillRoutes from "./routes/definitionSkillRoutes";
import definitionArchetypeRoutes from "./routes/definitionArchetypeRoutes";
import definitionMeritFlawRoutes from "./routes/definitionMeritFlawRoutes";
import definitionEquipmentRoutes from "./routes/definitionEquipmentRoutes";
import definitionBackgroundRoutes from "./routes/definitionBackgroundRoutes";
import definitionClanRoutes from "./routes/definitionClanRoutes";
import definitionPredatorRoutes from "./routes/definitionPredatorRoutes";
import definitionResonanceRoutes from "./routes/definitionResonanceRoutes";
import definitionDisciplineRoutes from "./routes/definitionDisciplineRoutes";
import definitionBloodPotencyRoutes from "./routes/definitionBloodPotencyRoutes";
import definitionActionRoutes from "./routes/definitionActionRoutes";
import characterVampireRoutes from "./routes/characterVampireRoutes";
import creationPackageRoutes from "./routes/creationPackageRoutes";
import uploadRoutes from "./routes/uploadRoutes";
import radarLocationRoutes from "./routes/radarLocationRoutes";
import missionIdleRoutes from "./routes/missionIdleRoutes";
import storyRoutes from "./routes/storyRoutes";
import gmRoutes from "./routes/gmRoutes";
import nightCycleRoutes from "./routes/nightCycleRoutes";
import familyRoutes from "./routes/familyRoutes";
import worldRoutes from "./routes/worldRoutes";
import combatRoutes from "./routes/combatRoutes";

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/gm", gmRoutes);
app.use("/api/family", familyRoutes);
app.use("/api/definition-attributes", definitionAttributeRoutes);
app.use("/api/definition-skills", definitionSkillRoutes);
app.use("/api/definition-archetypes", definitionArchetypeRoutes);
app.use("/api/definition-merit-flaws", definitionMeritFlawRoutes);
app.use("/api/definition-equipments", definitionEquipmentRoutes);
app.use("/api/definition-backgrounds", definitionBackgroundRoutes);
app.use("/api/definition-clans", definitionClanRoutes);
app.use("/api/definition-predators", definitionPredatorRoutes);
app.use("/api/definition-resonances", definitionResonanceRoutes);
app.use("/api/definition-disciplines", definitionDisciplineRoutes);
app.use("/api/definition-blood-potencies", definitionBloodPotencyRoutes);
app.use("/api/definition-actions", definitionActionRoutes);

app.use("/api/character-vampires", characterVampireRoutes);
app.use("/api/creation-packages", creationPackageRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/radar", radarLocationRoutes);
app.use("/api/missions-idle", missionIdleRoutes);
app.use("/api/story", storyRoutes);
app.use("/api/night-cycle", nightCycleRoutes);
app.use("/api/world", worldRoutes);
app.use("/api/combat", combatRoutes);

// Base routes
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "LiraRPG API",
    version: "3.0.0",
    status: "online",
    description: "LiraRPG Backend API - Nocturna: Fronteiras Ocultas (V5)",
    engine: "Sequelize + MySQL2"
  });
});

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "OK", timestamp: new Date() });
});

app.get("/teste", authMiddleware, requireRole("MESTRE", "ADMIN"), async (req: Request, res: Response) => {
  try {
    await sequelize.query("SELECT 1 AS result", { type: QueryTypes.SELECT });
    res.json({ 
      status: "success", 
      message: "Conexão com o banco de dados estabelecida com sucesso! (Sequelize)" 
    });
  } catch (error: any) {
    console.error("Erro no teste de banco:", error);
    const isProd = process.env.NODE_ENV === "production";
    res.status(500).json({ 
      status: "error", 
      message: "Falha na conexão com o banco de dados.",
      ...(isProd ? {} : { details: error?.message, stack: error?.stack })
    });
  }
});

// Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Erro Global:", err.stack);
  res.status(500).json({ error: "Ocorreu um erro interno no servidor." });
});

export default app;
