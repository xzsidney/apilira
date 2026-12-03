"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCharacterStatusTags = exports.getWorldDistrictsState = exports.getWorldNews = void 0;
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
const WorldDirectorService_1 = require("../services/WorldDirectorService");
const getWorldNews = async (req, res) => {
    try {
        const { channel, districtId, severity, limit } = req.query;
        const where = {
            [sequelize_1.Op.or]: [{ expiresAt: null }, { expiresAt: { [sequelize_1.Op.gt]: new Date() } }],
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
        const news = await models_1.WorldNewsFeed.findAll({
            where,
            include: [
                {
                    model: models_1.DefinitionLocation,
                    as: 'district',
                    attributes: ['id', 'name'],
                    required: false,
                },
            ],
            order: [['createdAt', 'DESC']],
            limit: parsedLimit,
        });
        return res.status(200).json(news);
    }
    catch (error) {
        console.error('Erro ao buscar notícias do World Director:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar notícias do mundo.' });
    }
};
exports.getWorldNews = getWorldNews;
const getWorldDistrictsState = async (req, res) => {
    try {
        const states = await models_1.WorldDistrictState.findAll({
            include: [
                {
                    model: models_1.DefinitionLocation,
                    as: 'district',
                    attributes: ['id', 'name', 'parentId'],
                    required: false,
                },
            ],
            order: [['heatLevel', 'DESC']],
        });
        const enriched = states.map((s) => {
            const json = s.toJSON();
            json.difficultyPenalty = (0, WorldDirectorService_1.computeHeatDifficultyPenalty)(json.heatLevel || 0);
            return json;
        });
        return res.status(200).json(enriched);
    }
    catch (error) {
        console.error('Erro ao buscar estado dos distritos:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar estado dos distritos.' });
    }
};
exports.getWorldDistrictsState = getWorldDistrictsState;
const getCharacterStatusTags = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ error: 'ID do personagem é obrigatório.' });
        }
        await WorldDirectorService_1.WorldDirectorService.expireOverdueTags(id);
        const tags = await models_1.CharacterStatusTag.findAll({
            where: {
                characterId: id,
                status: 'ACTIVE',
                [sequelize_1.Op.or]: [{ expiresAt: null }, { expiresAt: { [sequelize_1.Op.gt]: new Date() } }],
            },
            include: [
                {
                    model: models_1.DefinitionLocation,
                    as: 'district',
                    attributes: ['id', 'name'],
                    required: false,
                },
            ],
            order: [['createdAt', 'DESC']],
        });
        return res.status(200).json(tags);
    }
    catch (error) {
        console.error('Erro ao buscar tags do personagem:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar tags do personagem.' });
    }
};
exports.getCharacterStatusTags = getCharacterStatusTags;
