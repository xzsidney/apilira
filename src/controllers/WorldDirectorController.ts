import { Request, Response } from 'express';
import { Op } from 'sequelize';
import {
  CharacterStatusTag,
  DefinitionLocation,
  WorldDistrictState,
  WorldNewsFeed,
} from '../models';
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
