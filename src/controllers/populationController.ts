import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import {
  DefinitionWerewolfAuspice,
  DefinitionWerewolfTribe,
  DefinitionWerewolfGift,
  DefinitionWerewolfRite,
  DefinitionHunterCreed,
  DefinitionHunterEdge,
  DefinitionHunterPerk,
  DefinitionMageTradition,
  DefinitionMageSphere,
  DefinitionMageRote,
  WorldRelationship,
} from '../models';
import {
  normalizeSpecies,
  getDistrictPopulation,
  listPopulation as listPopulationService,
  getPopulationDetail as getPopulationDetailService,
  createPopulationEntity as createPopulationService,
  updatePopulationEntity as updatePopulationService,
  deletePopulationEntity as deletePopulationService,
} from '../services/populationService';

// ==================== CATÁLOGOS CANÔNICOS WOD ====================

export const getWerewolfCatalog = async (_req: Request, res: Response) => {
  try {
    const [auspices, tribes, gifts, rites] = await Promise.all([
      DefinitionWerewolfAuspice.findAll({ order: [['name', 'ASC']] }),
      DefinitionWerewolfTribe.findAll({ order: [['name', 'ASC']] }),
      DefinitionWerewolfGift.findAll({ order: [['category', 'ASC'], ['name', 'ASC']] }),
      DefinitionWerewolfRite.findAll({ order: [['category', 'ASC'], ['name', 'ASC']] }),
    ]);

    return res.status(200).json({ auspices, tribes, gifts, rites });
  } catch (error) {
    console.error('Erro ao buscar catálogo de Lobisomem:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar catálogo de Lobisomem.' });
  }
};

export const getHunterCatalog = async (_req: Request, res: Response) => {
  try {
    const [creeds, edges, perks] = await Promise.all([
      DefinitionHunterCreed.findAll({ order: [['name', 'ASC']] }),
      DefinitionHunterEdge.findAll({
        include: [{ model: DefinitionHunterPerk, as: 'perks' }],
        order: [['category', 'ASC'], ['name', 'ASC']],
      }),
      DefinitionHunterPerk.findAll({ order: [['name', 'ASC']] }),
    ]);

    return res.status(200).json({ creeds, edges, perks });
  } catch (error) {
    console.error('Erro ao buscar catálogo de Caçador:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar catálogo de Caçador.' });
  }
};

export const getMageCatalog = async (_req: Request, res: Response) => {
  try {
    const [traditions, spheres, rotes] = await Promise.all([
      DefinitionMageTradition.findAll({ order: [['factionGroup', 'ASC'], ['name', 'ASC']] }),
      DefinitionMageSphere.findAll({ order: [['name', 'ASC']] }),
      DefinitionMageRote.findAll({ order: [['name', 'ASC']] }),
    ]);

    return res.status(200).json({ traditions, spheres, rotes });
  } catch (error) {
    console.error('Erro ao buscar catálogo de Mago:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar catálogo de Mago.' });
  }
};

// ==================== MUNDO VIVO (BAIRROS) ====================

export const getLocationPopulation = async (req: Request, res: Response) => {
  try {
    const { locationId } = req.params;
    const rawSchedule = String(req.query.schedule || '').toUpperCase();
    const schedule =
      rawSchedule === 'DAY' || rawSchedule === 'NIGHT' || rawSchedule === 'BOTH'
        ? (rawSchedule as 'DAY' | 'NIGHT' | 'BOTH')
        : undefined;
    const includeDead = req.query.includeDead === 'true';

    const inhabitants = await getDistrictPopulation(locationId, { schedule, includeDead });

    return res.status(200).json({
      locationId,
      total: inhabitants.length,
      inhabitants,
    });
  } catch (error) {
    console.error('Erro ao buscar população do bairro:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar população do bairro.' });
  }
};

// ==================== GESTÃO DO MESTRE (GM) ====================

export const listPopulation = async (req: Request, res: Response) => {
  try {
    const speciesParam = req.query.species ? normalizeSpecies(String(req.query.species)) : undefined;
    if (req.query.species && !speciesParam) {
      return res.status(400).json({ error: 'Espécie inválida. Use VAMPIRE, HUMAN, HUNTER, WEREWOLF ou MAGE.' });
    }

    const locationId = req.query.locationId ? String(req.query.locationId) : undefined;
    const status = req.query.status ? String(req.query.status) : undefined;
    const search = req.query.search ? String(req.query.search) : undefined;
    const isNpc =
      req.query.isNpc === 'true' ? true : req.query.isNpc === 'false' ? false : undefined;

    const result = await listPopulationService({
      species: speciesParam ?? undefined,
      locationId,
      isNpc,
      status,
      search,
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('Erro ao listar população:', error);
    return res.status(500).json({ error: 'Erro interno ao listar população.' });
  }
};

export const getPopulationDetail = async (req: Request, res: Response) => {
  try {
    const species = normalizeSpecies(req.params.species);
    if (!species) {
      return res.status(400).json({ error: 'Espécie inválida.' });
    }

    const detail = await getPopulationDetailService(species, req.params.id);
    if (!detail) {
      return res.status(404).json({ error: 'Habitante não encontrado.' });
    }

    return res.status(200).json(detail);
  } catch (error) {
    console.error('Erro ao buscar detalhe do habitante:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar detalhe do habitante.' });
  }
};

export const createPopulationEntity = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const species = normalizeSpecies(req.params.species);
    if (!species) {
      return res.status(400).json({ error: 'Espécie inválida.' });
    }

    if (!req.body?.name) {
      return res.status(400).json({ error: 'O campo name é obrigatório.' });
    }

    const payload =
      species === 'VAMPIRE' && req.body.userId === undefined
        ? { ...req.body, userId: authReq.userId ?? null }
        : req.body;

    const created = await createPopulationService(species, payload);
    return res.status(201).json(created);
  } catch (error) {
    console.error('Erro ao criar habitante:', error);
    return res.status(500).json({ error: 'Erro interno ao criar habitante.' });
  }
};

export const updatePopulationEntity = async (req: Request, res: Response) => {
  try {
    const species = normalizeSpecies(req.params.species);
    if (!species) {
      return res.status(400).json({ error: 'Espécie inválida.' });
    }

    const updated = await updatePopulationService(species, req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Habitante não encontrado.' });
    }

    return res.status(200).json(updated);
  } catch (error) {
    console.error('Erro ao atualizar habitante:', error);
    return res.status(500).json({ error: 'Erro interno ao atualizar habitante.' });
  }
};

export const deletePopulationEntity = async (req: Request, res: Response) => {
  try {
    const species = normalizeSpecies(req.params.species);
    if (!species) {
      return res.status(400).json({ error: 'Espécie inválida.' });
    }

    const deleted = await deletePopulationService(species, req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Habitante não encontrado.' });
    }

    return res.status(200).json({ message: 'Habitante removido com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir habitante:', error);
    return res.status(500).json({ error: 'Erro interno ao excluir habitante.' });
  }
};

export const createWorldRelationship = async (req: Request, res: Response) => {
  try {
    const { sourceType, sourceId, targetType, targetId, relationType, affinity, notesJson } = req.body;
    const normSource = normalizeSpecies(String(sourceType || ''));
    const normTarget = normalizeSpecies(String(targetType || ''));

    if (!normSource || !normTarget || !sourceId || !targetId || !relationType) {
      return res.status(400).json({
        error: 'sourceType, sourceId, targetType, targetId e relationType são obrigatórios.',
      });
    }

    const [relationship] = await WorldRelationship.findOrCreate({
      where: {
        sourceType: normSource,
        sourceId,
        targetType: normTarget,
        targetId,
        relationType,
      },
      defaults: {
        sourceType: normSource,
        sourceId,
        targetType: normTarget,
        targetId,
        relationType,
        affinity: affinity ?? 0,
        notesJson: notesJson ?? null,
      },
    });

    return res.status(201).json(relationship);
  } catch (error) {
    console.error('Erro ao criar vínculo:', error);
    return res.status(500).json({ error: 'Erro interno ao criar vínculo.' });
  }
};

export const deleteWorldRelationship = async (req: Request, res: Response) => {
  try {
    const relationship = await WorldRelationship.findByPk(req.params.id);
    if (!relationship) {
      return res.status(404).json({ error: 'Vínculo não encontrado.' });
    }

    await relationship.destroy();
    return res.status(200).json({ message: 'Vínculo excluído com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir vínculo:', error);
    return res.status(500).json({ error: 'Erro interno ao excluir vínculo.' });
  }
};
