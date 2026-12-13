import { Request, Response } from 'express';
import { Op } from 'sequelize';
import {
  CharacterStatusTag,
  CharacterVampire,
  DefinitionLocation,
  WorldDirectorRule,
  WorldDistrictState,
  WorldNewsFeed,
} from '../models';
import { AuthenticatedRequest, isAuthorizedForCharacter } from '../middlewares/authMiddleware';
import {
  computeHeatDifficultyPenalty,
  WorldDirectorService,
} from '../services/WorldDirectorService';

export const getWorldNews = async (req: Request, res: Response) => {
  try {
    const { channel, districtId, severity, limit } = req.query;

    const where: any = {
      [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: new Date() } }],
    };

    if (channel && ['TV_URGENT', 'GAZETA', 'SCHRECKNET'].includes(String(channel))) {
      where.channel = String(channel);
    }
    if (districtId) {
      where.districtId = String(districtId);
    }
    if (severity && ['INFO', 'WARNING', 'CRITICAL'].includes(String(severity))) {
      where.severity = String(severity);
    }

    const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 40));

    const news = await WorldNewsFeed.findAll({
      where,
      include: [
        {
          model: DefinitionLocation,
          as: 'district',
          attributes: ['id', 'name'],
          required: false,
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: parsedLimit,
    });

    return res.status(200).json(news);
  } catch (error) {
    console.error('Erro ao buscar notícias do World Director:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar notícias do mundo.' });
  }
};

export const getWorldDistrictsState = async (req: Request, res: Response) => {
  try {
    const states = await WorldDistrictState.findAll({
      include: [
        {
          model: DefinitionLocation,
          as: 'district',
          attributes: ['id', 'name', 'parentId'],
          required: false,
        },
      ],
      order: [['heatLevel', 'DESC']],
    });

    const enriched = states.map((s) => {
      const json: any = s.toJSON();
      json.difficultyPenalty = computeHeatDifficultyPenalty(json.heatLevel || 0);
      return json;
    });

    return res.status(200).json(enriched);
  } catch (error) {
    console.error('Erro ao buscar estado dos distritos:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar estado dos distritos.' });
  }
};

export const getCharacterStatusTags = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: 'ID do personagem é obrigatório.' });
    }

    const character = await CharacterVampire.findByPk(id, { attributes: ['id', 'userId', 'isNpc'] });
    if (!character) {
      return res.status(404).json({ error: 'Personagem não encontrado.' });
    }
    if (!isAuthorizedForCharacter(req as AuthenticatedRequest, character)) {
      return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
    }

    await WorldDirectorService.expireOverdueTags(id);

    const tags = await CharacterStatusTag.findAll({
      where: {
        characterId: id,
        status: 'ACTIVE',
        [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: new Date() } }],
      },
      include: [
        {
          model: DefinitionLocation,
          as: 'district',
          attributes: ['id', 'name'],
          required: false,
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json(tags);
  } catch (error) {
    console.error('Erro ao buscar tags do personagem:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar tags do personagem.' });
  }
};

// ==================== ROTAS GM (/api/gm/world-director/*) ====================

export const gmPublishManualNews = async (req: Request, res: Response) => {
  try {
    const { channel, severity, districtId, headline, body, expiresInHours } = req.body;

    if (!channel || !['TV_URGENT', 'GAZETA', 'SCHRECKNET'].includes(channel)) {
      return res.status(400).json({ error: 'Canal inválido. Use TV_URGENT, GAZETA ou SCHRECKNET.' });
    }
    if (!headline || !body) {
      return res.status(400).json({ error: 'Título e texto da notícia são obrigatórios.' });
    }

    const validSeverity = ['INFO', 'WARNING', 'CRITICAL'].includes(severity) ? severity : 'WARNING';
    const hours = Math.max(1, Math.min(168, Number(expiresInHours) || 24));

    const news = await WorldNewsFeed.create({
      channel,
      severity: validSeverity,
      districtId: districtId || null,
      headline: String(headline).trim(),
      body: String(body).trim(),
      sourceType: 'GM_MANUAL',
      incidentCount: 1,
      expiresAt: new Date(Date.now() + hours * 60 * 60 * 1000),
    });

    return res.status(201).json(news);
  } catch (error) {
    console.error('Erro ao publicar notícia manual:', error);
    return res.status(500).json({ error: 'Erro interno ao publicar notícia.' });
  }
};

export const gmDeleteNews = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const news = await WorldNewsFeed.findByPk(id);
    if (!news) {
      return res.status(404).json({ error: 'Notícia não encontrada.' });
    }
    await news.destroy();
    return res.status(200).json({ message: 'Notícia removida com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir notícia:', error);
    return res.status(500).json({ error: 'Erro interno ao excluir notícia.' });
  }
};

export const gmListRules = async (_req: Request, res: Response) => {
  try {
    const rules = await WorldDirectorRule.findAll({
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json(rules);
  } catch (error) {
    console.error('Erro ao listar regras do World Director:', error);
    return res.status(500).json({ error: 'Erro interno ao listar regras.' });
  }
};

export const gmCreateRule = async (req: Request, res: Response) => {
  try {
    const {
      name,
      triggerEvent,
      targetMissionId,
      targetDistrictId,
      channel,
      severity,
      headlineTemplates,
      bodyTemplates,
      applyTagCode,
      tagDurationMinutes,
      heatDelta,
      cooldownMinutes,
      unlockCleanupMissionId,
      isActive,
    } = req.body;

    if (!name || !triggerEvent || !channel) {
      return res.status(400).json({ error: 'Nome, evento gatilho e canal são obrigatórios.' });
    }

    const rule = await WorldDirectorRule.create({
      name: String(name).trim(),
      triggerEvent: String(triggerEvent).trim(),
      targetMissionId: targetMissionId || null,
      targetDistrictId: targetDistrictId || null,
      channel,
      severity: severity || 'WARNING',
      headlineTemplates: Array.isArray(headlineTemplates) ? headlineTemplates : [String(headlineTemplates || '')].filter(Boolean),
      bodyTemplates: Array.isArray(bodyTemplates) ? bodyTemplates : [String(bodyTemplates || '')].filter(Boolean),
      applyTagCode: applyTagCode || null,
      tagDurationMinutes: tagDurationMinutes !== undefined && tagDurationMinutes !== '' && tagDurationMinutes !== null ? Number(tagDurationMinutes) : null,
      heatDelta: Number(heatDelta) || 0,
      cooldownMinutes: cooldownMinutes !== undefined ? Math.max(0, Number(cooldownMinutes)) : 60,
      unlockCleanupMissionId: unlockCleanupMissionId || null,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    return res.status(201).json(rule);
  } catch (error) {
    console.error('Erro ao criar regra do World Director:', error);
    return res.status(500).json({ error: 'Erro interno ao criar regra.' });
  }
};

export const gmUpdateRule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const rule = await WorldDirectorRule.findByPk(id);
    if (!rule) {
      return res.status(404).json({ error: 'Regra não encontrada.' });
    }

    const {
      name,
      triggerEvent,
      targetMissionId,
      targetDistrictId,
      channel,
      severity,
      headlineTemplates,
      bodyTemplates,
      applyTagCode,
      tagDurationMinutes,
      heatDelta,
      cooldownMinutes,
      unlockCleanupMissionId,
      isActive,
    } = req.body;

    if (name !== undefined) rule.name = String(name).trim();
    if (triggerEvent !== undefined) rule.triggerEvent = String(triggerEvent).trim();
    if (targetMissionId !== undefined) rule.targetMissionId = targetMissionId || null;
    if (targetDistrictId !== undefined) rule.targetDistrictId = targetDistrictId || null;
    if (channel !== undefined) rule.channel = channel;
    if (severity !== undefined) rule.severity = severity;
    if (headlineTemplates !== undefined) {
      rule.headlineTemplates = Array.isArray(headlineTemplates)
        ? headlineTemplates
        : [String(headlineTemplates || '')].filter(Boolean);
    }
    if (bodyTemplates !== undefined) {
      rule.bodyTemplates = Array.isArray(bodyTemplates)
        ? bodyTemplates
        : [String(bodyTemplates || '')].filter(Boolean);
    }
    if (applyTagCode !== undefined) rule.applyTagCode = applyTagCode || null;
    if (tagDurationMinutes !== undefined) {
      rule.tagDurationMinutes =
        tagDurationMinutes !== '' && tagDurationMinutes !== null ? Number(tagDurationMinutes) : null;
    }
    if (heatDelta !== undefined) rule.heatDelta = Number(heatDelta) || 0;
    if (cooldownMinutes !== undefined) rule.cooldownMinutes = Math.max(0, Number(cooldownMinutes) || 0);
    if (unlockCleanupMissionId !== undefined) rule.unlockCleanupMissionId = unlockCleanupMissionId || null;
    if (isActive !== undefined) rule.isActive = Boolean(isActive);

    await rule.save();
    return res.status(200).json(rule);
  } catch (error) {
    console.error('Erro ao atualizar regra do World Director:', error);
    return res.status(500).json({ error: 'Erro interno ao atualizar regra.' });
  }
};

export const gmDeleteRule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const rule = await WorldDirectorRule.findByPk(id);
    if (!rule) {
      return res.status(404).json({ error: 'Regra não encontrada.' });
    }
    await rule.destroy();
    return res.status(200).json({ message: 'Regra excluída com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir regra do World Director:', error);
    return res.status(500).json({ error: 'Erro interno ao excluir regra.' });
  }
};

export const gmListDistrictsState = async (_req: Request, res: Response) => {
  try {
    const [districts, states] = await Promise.all([
      DefinitionLocation.findAll({
        where: { level: 3 },
        attributes: ['id', 'name', 'parentId'],
        order: [['name', 'ASC']],
      }),
      WorldDistrictState.findAll(),
    ]);

    const stateMap = new Map(states.map((s) => [s.districtId, s]));

    const result = districts.map((d) => {
      const st = stateMap.get(d.id);
      const heatLevel = st?.heatLevel ?? 0;
      return {
        districtId: d.id,
        districtName: d.name,
        parentId: d.parentId,
        heatLevel,
        scarcity: st?.scarcity ?? 0,
        lastIncidentAt: st?.lastIncidentAt ?? null,
        difficultyPenalty: computeHeatDifficultyPenalty(heatLevel),
      };
    });

    result.sort((a, b) => b.heatLevel - a.heatLevel || a.districtName.localeCompare(b.districtName));
    return res.status(200).json(result);
  } catch (error) {
    console.error('Erro ao listar calor dos bairros (GM):', error);
    return res.status(500).json({ error: 'Erro interno ao listar calor dos bairros.' });
  }
};

export const gmUpdateDistrictState = async (req: Request, res: Response) => {
  try {
    const { districtId } = req.params;
    const { heatLevel, scarcity } = req.body;

    const district = await DefinitionLocation.findByPk(districtId);
    if (!district) {
      return res.status(404).json({ error: 'Bairro não encontrado.' });
    }

    const [state] = await WorldDistrictState.findOrCreate({
      where: { districtId },
      defaults: { districtId, heatLevel: 0, scarcity: 0 },
    });

    if (heatLevel !== undefined) {
      state.heatLevel = Math.max(0, Math.min(5, Number(heatLevel) || 0));
    }
    if (scarcity !== undefined) {
      state.scarcity = Math.max(0, Math.min(3, Number(scarcity) || 0));
    }
    await state.save();

    return res.status(200).json({
      districtId,
      districtName: district.name,
      heatLevel: state.heatLevel,
      scarcity: state.scarcity,
      lastIncidentAt: state.lastIncidentAt,
      difficultyPenalty: computeHeatDifficultyPenalty(state.heatLevel),
    });
  } catch (error) {
    console.error('Erro ao ajustar estado do bairro (GM):', error);
    return res.status(500).json({ error: 'Erro interno ao ajustar estado do bairro.' });
  }
};

export const gmRunMaintenance = async (_req: Request, res: Response) => {
  try {
    const summary = await WorldDirectorService.runMaintenance();
    return res.status(200).json(summary);
  } catch (error) {
    console.error('Erro ao executar manutenção do World Director:', error);
    return res.status(500).json({ error: 'Erro interno ao executar manutenção.' });
  }
};
