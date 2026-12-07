"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateNpcCombatSprite = exports.bindArenaToTarget = exports.deleteArena = exports.updateArena = exports.createArena = exports.listArenas = exports.listArenaAssets = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const zod_1 = require("zod");
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
const UPLOAD_ROOT = process.env.PERSISTENT_UPLOAD_DIR || path_1.default.join(__dirname, '../../public/uploads');
const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const SPECIES_MODEL_MAP = {
    VAMPIRE: models_1.CharacterVampire,
    HUMAN: models_1.CharacterHuman,
    HUNTER: models_1.CharacterHunter,
    WEREWOLF: models_1.CharacterWerewolf,
    MAGE: models_1.CharacterMage,
};
const arenaNpcItemSchema = zod_1.z.object({
    slotOrder: zod_1.z.coerce.number().int().min(1).max(3),
    species: zod_1.z.enum(['VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE']),
    npcId: zod_1.z.string().uuid('npcId inválido'),
});
const arenaPayloadSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120),
    slug: zod_1.z
        .string()
        .trim()
        .min(2)
        .max(80)
        .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens')
        .optional(),
    description: zod_1.z.string().trim().max(1000).nullable().optional(),
    backdropUrl: zod_1.z.string().trim().min(1, 'URL de fundo é obrigatória').max(500),
    floorUrl: zod_1.z.string().trim().max(500).nullable().optional(),
    backdropTranslateY: zod_1.z.coerce.number().int().min(-60).max(40).default(-25),
    floorTranslateY: zod_1.z.coerce.number().int().min(-40).max(40).default(1),
    playerLeftPct: zod_1.z.coerce.number().min(5).max(90).default(28),
    playerBottomPct: zod_1.z.coerce.number().min(0).max(70).default(26),
    playerScale: zod_1.z.coerce.number().min(0.5).max(2.5).default(1.42),
    enemyLeftPct: zod_1.z.coerce.number().min(10).max(95).default(72),
    enemyBottomPct: zod_1.z.coerce.number().min(0).max(70).default(28),
    enemyScale: zod_1.z.coerce.number().min(0.5).max(2.5).default(1.32),
    playerFlipX: zod_1.z.boolean().optional().default(false),
    enemyFlipX: zod_1.z.boolean().optional().default(true),
    isActive: zod_1.z.boolean().optional().default(true),
    npcs: zod_1.z.array(arenaNpcItemSchema).max(3).optional(),
});
const bindArenaSchema = zod_1.z.object({
    targetType: zod_1.z.enum(['LOCATION', 'MISSION_ACTION', 'STORY_CHOICE']),
    targetId: zod_1.z.string().uuid('targetId inválido'),
    arenaId: zod_1.z.string().uuid('arenaId inválido').nullable(),
});
const spriteUpdateSchema = zod_1.z.object({
    combatSpriteUrl: zod_1.z.string().trim().max(500).nullable(),
});
function slugifyName(name) {
    return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 70);
}
function listFolderImages(folder) {
    const dirPath = path_1.default.join(UPLOAD_ROOT, folder);
    if (!fs_1.default.existsSync(dirPath))
        return [];
    try {
        const entries = fs_1.default.readdirSync(dirPath, { withFileTypes: true });
        return entries
            .filter((entry) => entry.isFile())
            .map((entry) => entry.name)
            .filter((filename) => ALLOWED_IMAGE_EXTS.has(path_1.default.extname(filename).toLowerCase()))
            .sort((a, b) => a.localeCompare(b))
            .map((filename) => ({
            filename,
            url: `/uploads/${folder}/${filename}`,
        }));
    }
    catch (err) {
        console.error(`[GmArena] Erro ao listar pasta ${folder}:`, err);
        return [];
    }
}
const listArenaAssets = async (_req, res) => {
    try {
        const arenas = listFolderImages('arenas');
        const sprites = listFolderImages('sprites');
        return res.status(200).json({ arenas, sprites });
    }
    catch (error) {
        console.error('Erro ao listar assets de arena:', error);
        return res.status(500).json({ error: 'Erro interno ao listar assets.' });
    }
};
exports.listArenaAssets = listArenaAssets;
const listArenas = async (_req, res) => {
    try {
        const [arenas, locations, missionActions] = await Promise.all([
            models_1.DefinitionArena.findAll({
                include: [
                    {
                        model: models_1.DefinitionArenaNpc,
                        as: 'npcs',
                        attributes: ['id', 'slotOrder', 'species', 'npcId'],
                    },
                ],
                order: [
                    ['name', 'ASC'],
                    [{ model: models_1.DefinitionArenaNpc, as: 'npcs' }, 'slotOrder', 'ASC'],
                ],
            }),
            models_1.DefinitionLocation.findAll({
                where: { level: 3 },
                attributes: ['id', 'name', 'arenaId', 'arenaBackdropUrl'],
                order: [['name', 'ASC']],
            }),
            models_1.DefinitionMissionIdleAction.findAll({
                attributes: ['id', 'missionId', 'stepOrder', 'name', 'triggerCombatOn', 'arenaId', 'arenaBackdropUrl'],
                include: [
                    {
                        model: models_1.DefinitionMissionIdle,
                        attributes: ['id', 'title', 'locationId'],
                    },
                ],
                order: [['stepOrder', 'ASC']],
            }),
        ]);
        return res.status(200).json({
            arenas,
            bindings: {
                locations,
                missionActions,
            },
        });
    }
    catch (error) {
        console.error('Erro ao listar arenas:', error);
        return res.status(500).json({ error: 'Erro interno ao listar arenas.' });
    }
};
exports.listArenas = listArenas;
const createArena = async (req, res) => {
    try {
        const parsed = arenaPayloadSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Dados inválidos.' });
        }
        const data = parsed.data;
        let slug = data.slug || slugifyName(data.name) || `arena-${Date.now()}`;
        const existingSlug = await models_1.DefinitionArena.findOne({ where: { slug } });
        if (existingSlug) {
            slug = `${slug.slice(0, 65)}-${Date.now().toString().slice(-6)}`;
        }
        const arena = await models_1.sequelize.transaction(async (t) => {
            const created = await models_1.DefinitionArena.create({
                slug,
                name: data.name,
                description: data.description ?? null,
                backdropUrl: data.backdropUrl,
                floorUrl: data.floorUrl || null,
                backdropTranslateY: data.backdropTranslateY,
                floorTranslateY: data.floorTranslateY,
                playerLeftPct: data.playerLeftPct,
                playerBottomPct: data.playerBottomPct,
                playerScale: data.playerScale,
                enemyLeftPct: data.enemyLeftPct,
                enemyBottomPct: data.enemyBottomPct,
                enemyScale: data.enemyScale,
                playerFlipX: data.playerFlipX,
                enemyFlipX: data.enemyFlipX,
                isActive: data.isActive,
            }, { transaction: t });
            if (Array.isArray(data.npcs) && data.npcs.length > 0) {
                await models_1.DefinitionArenaNpc.bulkCreate(data.npcs.map((item) => ({
                    arenaId: created.id,
                    slotOrder: item.slotOrder,
                    species: item.species,
                    npcId: item.npcId,
                })), { transaction: t });
            }
            return models_1.DefinitionArena.findByPk(created.id, {
                include: [
                    {
                        model: models_1.DefinitionArenaNpc,
                        as: 'npcs',
                        attributes: ['id', 'slotOrder', 'species', 'npcId'],
                    },
                ],
                order: [[{ model: models_1.DefinitionArenaNpc, as: 'npcs' }, 'slotOrder', 'ASC']],
                transaction: t,
            });
        });
        return res.status(201).json(arena);
    }
    catch (error) {
        console.error('Erro ao criar arena:', error);
        return res.status(500).json({ error: 'Erro interno ao criar arena.' });
    }
};
exports.createArena = createArena;
const updateArena = async (req, res) => {
    try {
        const { id } = req.params;
        const parsed = arenaPayloadSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Dados inválidos.' });
        }
        const arena = await models_1.DefinitionArena.findByPk(id);
        if (!arena) {
            return res.status(404).json({ error: 'Arena não encontrada.' });
        }
        const data = parsed.data;
        if (data.slug && data.slug !== arena.slug) {
            const conflict = await models_1.DefinitionArena.findOne({
                where: { slug: data.slug, id: { [sequelize_1.Op.ne]: id } },
            });
            if (conflict) {
                return res.status(409).json({ error: 'Já existe outra arena com este slug.' });
            }
            arena.slug = data.slug;
        }
        const updatedArena = await models_1.sequelize.transaction(async (t) => {
            arena.name = data.name;
            arena.description = data.description ?? null;
            arena.backdropUrl = data.backdropUrl;
            arena.floorUrl = data.floorUrl || null;
            arena.backdropTranslateY = data.backdropTranslateY;
            arena.floorTranslateY = data.floorTranslateY;
            arena.playerLeftPct = data.playerLeftPct;
            arena.playerBottomPct = data.playerBottomPct;
            arena.playerScale = data.playerScale;
            arena.enemyLeftPct = data.enemyLeftPct;
            arena.enemyBottomPct = data.enemyBottomPct;
            arena.enemyScale = data.enemyScale;
            arena.playerFlipX = data.playerFlipX;
            arena.enemyFlipX = data.enemyFlipX;
            arena.isActive = data.isActive;
            await arena.save({ transaction: t });
            if (Array.isArray(data.npcs)) {
                await models_1.DefinitionArenaNpc.destroy({ where: { arenaId: arena.id }, transaction: t });
                if (data.npcs.length > 0) {
                    await models_1.DefinitionArenaNpc.bulkCreate(data.npcs.map((item) => ({
                        arenaId: arena.id,
                        slotOrder: item.slotOrder,
                        species: item.species,
                        npcId: item.npcId,
                    })), { transaction: t });
                }
            }
            return models_1.DefinitionArena.findByPk(arena.id, {
                include: [
                    {
                        model: models_1.DefinitionArenaNpc,
                        as: 'npcs',
                        attributes: ['id', 'slotOrder', 'species', 'npcId'],
                    },
                ],
                order: [[{ model: models_1.DefinitionArenaNpc, as: 'npcs' }, 'slotOrder', 'ASC']],
                transaction: t,
            });
        });
        return res.status(200).json(updatedArena);
    }
    catch (error) {
        console.error('Erro ao atualizar arena:', error);
        return res.status(500).json({ error: 'Erro interno ao atualizar arena.' });
    }
};
exports.updateArena = updateArena;
const deleteArena = async (req, res) => {
    try {
        const { id } = req.params;
        const arena = await models_1.DefinitionArena.findByPk(id);
        if (!arena) {
            return res.status(404).json({ error: 'Arena não encontrada.' });
        }
        await models_1.sequelize.transaction(async (t) => {
            await Promise.all([
                models_1.DefinitionLocation.update({ arenaId: null }, { where: { arenaId: id }, transaction: t }),
                models_1.DefinitionMissionIdleAction.update({ arenaId: null }, { where: { arenaId: id }, transaction: t }),
                models_1.DefinitionStoryChoice.update({ arenaId: null }, { where: { arenaId: id }, transaction: t }),
            ]);
            await arena.destroy({ transaction: t });
        });
        return res.status(200).json({ success: true, message: 'Arena removida e vínculos limpos.' });
    }
    catch (error) {
        console.error('Erro ao remover arena:', error);
        return res.status(500).json({ error: 'Erro interno ao remover arena.' });
    }
};
exports.deleteArena = deleteArena;
const bindArenaToTarget = async (req, res) => {
    try {
        const parsed = bindArenaSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Dados inválidos.' });
        }
        const { targetType, targetId, arenaId } = parsed.data;
        let arena = null;
        if (arenaId) {
            arena = await models_1.DefinitionArena.findByPk(arenaId);
            if (!arena) {
                return res.status(404).json({ error: 'Arena não encontrada.' });
            }
        }
        const TARGET_MODEL_MAP = {
            LOCATION: models_1.DefinitionLocation,
            MISSION_ACTION: models_1.DefinitionMissionIdleAction,
            STORY_CHOICE: models_1.DefinitionStoryChoice,
        };
        const TargetModel = TARGET_MODEL_MAP[targetType];
        const record = await TargetModel.findByPk(targetId);
        if (!record) {
            return res.status(404).json({ error: 'Registro de destino não encontrado.' });
        }
        record.arenaId = arenaId;
        if (arena) {
            record.arenaBackdropUrl = arena.backdropUrl;
        }
        await record.save();
        return res.status(200).json({
            success: true,
            targetType,
            targetId,
            arenaId,
            arena,
        });
    }
    catch (error) {
        console.error('Erro ao vincular arena:', error);
        return res.status(500).json({ error: 'Erro interno ao vincular arena.' });
    }
};
exports.bindArenaToTarget = bindArenaToTarget;
const updateNpcCombatSprite = async (req, res) => {
    try {
        const species = String(req.params.species || '').toUpperCase().trim();
        const { id } = req.params;
        const Model = SPECIES_MODEL_MAP[species];
        if (!Model) {
            return res.status(400).json({ error: 'Espécie inválida. Use VAMPIRE, HUMAN, HUNTER, WEREWOLF ou MAGE.' });
        }
        const parsed = spriteUpdateSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Dados inválidos.' });
        }
        const npc = await Model.findByPk(id);
        if (!npc) {
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        }
        npc.combatSpriteUrl = parsed.data.combatSpriteUrl || null;
        await npc.save();
        return res.status(200).json({
            success: true,
            id: npc.id,
            species,
            name: npc.name,
            combatSpriteUrl: npc.combatSpriteUrl,
        });
    }
    catch (error) {
        console.error('Erro ao atualizar sprite de combate:', error);
        return res.status(500).json({ error: 'Erro interno ao atualizar sprite.' });
    }
};
exports.updateNpcCombatSprite = updateNpcCombatSprite;
