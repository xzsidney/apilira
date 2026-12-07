import { Response } from 'express';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { Op } from 'sequelize';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import {
  sequelize,
  DefinitionArena,
  DefinitionArenaNpc,
  DefinitionLocation,
  DefinitionMissionIdle,
  DefinitionMissionIdleAction,
  DefinitionStoryChoice,
  CharacterVampire,
  CharacterHuman,
  CharacterHunter,
  CharacterWerewolf,
  CharacterMage,
} from '../models';

const UPLOAD_ROOT = process.env.PERSISTENT_UPLOAD_DIR || path.join(__dirname, '../../public/uploads');
const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

const SPECIES_MODEL_MAP: Record<string, any> = {
  VAMPIRE: CharacterVampire,
  HUMAN: CharacterHuman,
  HUNTER: CharacterHunter,
  WEREWOLF: CharacterWerewolf,
  MAGE: CharacterMage,
};

const arenaNpcItemSchema = z.object({
  slotOrder: z.coerce.number().int().min(1).max(3),
  species: z.enum(['VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE']),
  npcId: z.string().uuid('npcId inválido'),
});

const arenaPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens')
    .optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  backdropUrl: z.string().trim().min(1, 'URL de fundo é obrigatória').max(500),
  floorUrl: z.string().trim().max(500).nullable().optional(),
  backdropTranslateY: z.coerce.number().int().min(-60).max(40).default(-25),
  floorTranslateY: z.coerce.number().int().min(-40).max(40).default(1),
  playerLeftPct: z.coerce.number().min(5).max(90).default(28),
  playerBottomPct: z.coerce.number().min(0).max(70).default(26),
  playerScale: z.coerce.number().min(0.5).max(2.5).default(1.42),
  enemyLeftPct: z.coerce.number().min(10).max(95).default(72),
  enemyBottomPct: z.coerce.number().min(0).max(70).default(28),
  enemyScale: z.coerce.number().min(0.5).max(2.5).default(1.32),
  playerFlipX: z.boolean().optional().default(false),
  enemyFlipX: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
  npcs: z.array(arenaNpcItemSchema).max(3).optional(),
});

const bindArenaSchema = z.object({
  targetType: z.enum(['LOCATION', 'MISSION_ACTION', 'STORY_CHOICE']),
  targetId: z.string().uuid('targetId inválido'),
  arenaId: z.string().uuid('arenaId inválido').nullable(),
});

const spriteUpdateSchema = z.object({
  combatSpriteUrl: z.string().trim().max(500).nullable(),
});

function slugifyName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

function listFolderImages(folder: 'arenas' | 'sprites'): Array<{ filename: string; url: string }> {
  const dirPath = path.join(UPLOAD_ROOT, folder);
  if (!fs.existsSync(dirPath)) return [];

  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .filter((filename) => ALLOWED_IMAGE_EXTS.has(path.extname(filename).toLowerCase()))
      .sort((a, b) => a.localeCompare(b))
      .map((filename) => ({
        filename,
        url: `/uploads/${folder}/${filename}`,
      }));
  } catch (err) {
    console.error(`[GmArena] Erro ao listar pasta ${folder}:`, err);
    return [];
  }
}

export const listArenaAssets = async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const arenas = listFolderImages('arenas');
    const sprites = listFolderImages('sprites');
    return res.status(200).json({ arenas, sprites });
  } catch (error) {
    console.error('Erro ao listar assets de arena:', error);
    return res.status(500).json({ error: 'Erro interno ao listar assets.' });
  }
};

export const listArenas = async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const [arenas, locations, missionActions] = await Promise.all([
      DefinitionArena.findAll({
        include: [
          {
            model: DefinitionArenaNpc,
            as: 'npcs',
            attributes: ['id', 'slotOrder', 'species', 'npcId'],
          },
        ],
        order: [
          ['name', 'ASC'],
          [{ model: DefinitionArenaNpc, as: 'npcs' }, 'slotOrder', 'ASC'],
        ],
      }),
      DefinitionLocation.findAll({
        where: { level: 3 },
        attributes: ['id', 'name', 'arenaId', 'arenaBackdropUrl'],
        order: [['name', 'ASC']],
      }),
      DefinitionMissionIdleAction.findAll({
        attributes: ['id', 'missionId', 'stepOrder', 'name', 'triggerCombatOn', 'arenaId', 'arenaBackdropUrl'],
        include: [
          {
            model: DefinitionMissionIdle,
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
  } catch (error) {
    console.error('Erro ao listar arenas:', error);
    return res.status(500).json({ error: 'Erro interno ao listar arenas.' });
  }
};

export const createArena = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = arenaPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Dados inválidos.' });
    }

    const data = parsed.data;
    let slug = data.slug || slugifyName(data.name) || `arena-${Date.now()}`;

    const existingSlug = await DefinitionArena.findOne({ where: { slug } });
    if (existingSlug) {
      slug = `${slug.slice(0, 65)}-${Date.now().toString().slice(-6)}`;
    }

    const arena = await sequelize.transaction(async (t) => {
      const created = await DefinitionArena.create(
        {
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
        },
        { transaction: t },
      );

      if (Array.isArray(data.npcs) && data.npcs.length > 0) {
        await DefinitionArenaNpc.bulkCreate(
          data.npcs.map((item) => ({
            arenaId: created.id,
            slotOrder: item.slotOrder,
            species: item.species,
            npcId: item.npcId,
          })),
          { transaction: t },
        );
      }

      return DefinitionArena.findByPk(created.id, {
        include: [
          {
            model: DefinitionArenaNpc,
            as: 'npcs',
            attributes: ['id', 'slotOrder', 'species', 'npcId'],
          },
        ],
        order: [[{ model: DefinitionArenaNpc, as: 'npcs' }, 'slotOrder', 'ASC']],
        transaction: t,
      });
    });

    return res.status(201).json(arena);
  } catch (error) {
    console.error('Erro ao criar arena:', error);
    return res.status(500).json({ error: 'Erro interno ao criar arena.' });
  }
};

export const updateArena = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const parsed = arenaPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Dados inválidos.' });
    }

    const arena = await DefinitionArena.findByPk(id);
    if (!arena) {
      return res.status(404).json({ error: 'Arena não encontrada.' });
    }

    const data = parsed.data;
    if (data.slug && data.slug !== arena.slug) {
      const conflict = await DefinitionArena.findOne({
        where: { slug: data.slug, id: { [Op.ne]: id } },
      });
      if (conflict) {
        return res.status(409).json({ error: 'Já existe outra arena com este slug.' });
      }
      arena.slug = data.slug;
    }

    const updatedArena = await sequelize.transaction(async (t) => {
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
        await DefinitionArenaNpc.destroy({ where: { arenaId: arena.id }, transaction: t });
        if (data.npcs.length > 0) {
          await DefinitionArenaNpc.bulkCreate(
            data.npcs.map((item) => ({
              arenaId: arena.id,
              slotOrder: item.slotOrder,
              species: item.species,
              npcId: item.npcId,
            })),
            { transaction: t },
          );
        }
      }

      return DefinitionArena.findByPk(arena.id, {
        include: [
          {
            model: DefinitionArenaNpc,
            as: 'npcs',
            attributes: ['id', 'slotOrder', 'species', 'npcId'],
          },
        ],
        order: [[{ model: DefinitionArenaNpc, as: 'npcs' }, 'slotOrder', 'ASC']],
        transaction: t,
      });
    });

    return res.status(200).json(updatedArena);
  } catch (error) {
    console.error('Erro ao atualizar arena:', error);
    return res.status(500).json({ error: 'Erro interno ao atualizar arena.' });
  }
};

export const deleteArena = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const arena = await DefinitionArena.findByPk(id);
    if (!arena) {
      return res.status(404).json({ error: 'Arena não encontrada.' });
    }

    await sequelize.transaction(async (t) => {
      await Promise.all([
        DefinitionLocation.update({ arenaId: null }, { where: { arenaId: id }, transaction: t }),
        DefinitionMissionIdleAction.update({ arenaId: null }, { where: { arenaId: id }, transaction: t }),
        DefinitionStoryChoice.update({ arenaId: null }, { where: { arenaId: id }, transaction: t }),
      ]);
      await arena.destroy({ transaction: t });
    });

    return res.status(200).json({ success: true, message: 'Arena removida e vínculos limpos.' });
  } catch (error) {
    console.error('Erro ao remover arena:', error);
    return res.status(500).json({ error: 'Erro interno ao remover arena.' });
  }
};

export const bindArenaToTarget = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = bindArenaSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Dados inválidos.' });
    }

    const { targetType, targetId, arenaId } = parsed.data;

    let arena: DefinitionArena | null = null;
    if (arenaId) {
      arena = await DefinitionArena.findByPk(arenaId);
      if (!arena) {
        return res.status(404).json({ error: 'Arena não encontrada.' });
      }
    }

    const TARGET_MODEL_MAP: Record<typeof targetType, any> = {
      LOCATION: DefinitionLocation,
      MISSION_ACTION: DefinitionMissionIdleAction,
      STORY_CHOICE: DefinitionStoryChoice,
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
  } catch (error) {
    console.error('Erro ao vincular arena:', error);
    return res.status(500).json({ error: 'Erro interno ao vincular arena.' });
  }
};

export const updateNpcCombatSprite = async (req: AuthenticatedRequest, res: Response) => {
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
  } catch (error) {
    console.error('Erro ao atualizar sprite de combate:', error);
    return res.status(500).json({ error: 'Erro interno ao atualizar sprite.' });
  }
};
