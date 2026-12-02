"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteWorldRelationship = exports.createWorldRelationship = exports.deletePopulationEntity = exports.updatePopulationEntity = exports.createPopulationEntity = exports.getPopulationDetail = exports.listPopulation = exports.getLocationPopulation = exports.getMageCatalog = exports.getHunterCatalog = exports.getWerewolfCatalog = void 0;
const models_1 = require("../models");
const populationService_1 = require("../services/populationService");
// ==================== CATÁLOGOS CANÔNICOS WOD ====================
const getWerewolfCatalog = async (_req, res) => {
    try {
        const [auspices, tribes, gifts, rites] = await Promise.all([
            models_1.DefinitionWerewolfAuspice.findAll({ order: [['name', 'ASC']] }),
            models_1.DefinitionWerewolfTribe.findAll({ order: [['name', 'ASC']] }),
            models_1.DefinitionWerewolfGift.findAll({ order: [['category', 'ASC'], ['name', 'ASC']] }),
            models_1.DefinitionWerewolfRite.findAll({ order: [['category', 'ASC'], ['name', 'ASC']] }),
        ]);
        return res.status(200).json({ auspices, tribes, gifts, rites });
    }
    catch (error) {
        console.error('Erro ao buscar catálogo de Lobisomem:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar catálogo de Lobisomem.' });
    }
};
exports.getWerewolfCatalog = getWerewolfCatalog;
const getHunterCatalog = async (_req, res) => {
    try {
        const [creeds, edges, perks] = await Promise.all([
            models_1.DefinitionHunterCreed.findAll({ order: [['name', 'ASC']] }),
            models_1.DefinitionHunterEdge.findAll({
                include: [{ model: models_1.DefinitionHunterPerk, as: 'perks' }],
                order: [['category', 'ASC'], ['name', 'ASC']],
            }),
            models_1.DefinitionHunterPerk.findAll({ order: [['name', 'ASC']] }),
        ]);
        return res.status(200).json({ creeds, edges, perks });
    }
    catch (error) {
        console.error('Erro ao buscar catálogo de Caçador:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar catálogo de Caçador.' });
    }
};
exports.getHunterCatalog = getHunterCatalog;
const getMageCatalog = async (_req, res) => {
    try {
        const [traditions, spheres, rotes] = await Promise.all([
            models_1.DefinitionMageTradition.findAll({ order: [['factionGroup', 'ASC'], ['name', 'ASC']] }),
            models_1.DefinitionMageSphere.findAll({ order: [['name', 'ASC']] }),
            models_1.DefinitionMageRote.findAll({ order: [['name', 'ASC']] }),
        ]);
        return res.status(200).json({ traditions, spheres, rotes });
    }
    catch (error) {
        console.error('Erro ao buscar catálogo de Mago:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar catálogo de Mago.' });
    }
};
exports.getMageCatalog = getMageCatalog;
// ==================== MUNDO VIVO (BAIRROS) ====================
const getLocationPopulation = async (req, res) => {
    try {
        const { locationId } = req.params;
        const rawSchedule = String(req.query.schedule || '').toUpperCase();
        const schedule = rawSchedule === 'DAY' || rawSchedule === 'NIGHT' || rawSchedule === 'BOTH'
            ? rawSchedule
            : undefined;
        const includeDead = req.query.includeDead === 'true';
        const inhabitants = await (0, populationService_1.getDistrictPopulation)(locationId, { schedule, includeDead });
        return res.status(200).json({
            locationId,
            total: inhabitants.length,
            inhabitants,
        });
    }
    catch (error) {
        console.error('Erro ao buscar população do bairro:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar população do bairro.' });
    }
};
exports.getLocationPopulation = getLocationPopulation;
// ==================== GESTÃO DO MESTRE (GM) ====================
const listPopulation = async (req, res) => {
    try {
        const speciesParam = req.query.species ? (0, populationService_1.normalizeSpecies)(String(req.query.species)) : undefined;
        if (req.query.species && !speciesParam) {
            return res.status(400).json({ error: 'Espécie inválida. Use VAMPIRE, HUMAN, HUNTER, WEREWOLF ou MAGE.' });
        }
        const locationId = req.query.locationId ? String(req.query.locationId) : undefined;
        const status = req.query.status ? String(req.query.status) : undefined;
        const search = req.query.search ? String(req.query.search) : undefined;
        const isNpc = req.query.isNpc === 'true' ? true : req.query.isNpc === 'false' ? false : undefined;
        const result = await (0, populationService_1.listPopulation)({
            species: speciesParam ?? undefined,
            locationId,
            isNpc,
            status,
            search,
        });
        return res.status(200).json(result);
    }
    catch (error) {
        console.error('Erro ao listar população:', error);
        return res.status(500).json({ error: 'Erro interno ao listar população.' });
    }
};
exports.listPopulation = listPopulation;
const getPopulationDetail = async (req, res) => {
    try {
        const species = (0, populationService_1.normalizeSpecies)(req.params.species);
        if (!species) {
            return res.status(400).json({ error: 'Espécie inválida.' });
        }
        const detail = await (0, populationService_1.getPopulationDetail)(species, req.params.id);
        if (!detail) {
            return res.status(404).json({ error: 'Habitante não encontrado.' });
        }
        return res.status(200).json(detail);
    }
    catch (error) {
        console.error('Erro ao buscar detalhe do habitante:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar detalhe do habitante.' });
    }
};
exports.getPopulationDetail = getPopulationDetail;
const createPopulationEntity = async (req, res) => {
    try {
        const authReq = req;
        const species = (0, populationService_1.normalizeSpecies)(req.params.species);
        if (!species) {
            return res.status(400).json({ error: 'Espécie inválida.' });
        }
        if (!req.body?.name) {
            return res.status(400).json({ error: 'O campo name é obrigatório.' });
        }
        const payload = species === 'VAMPIRE' && req.body.userId === undefined
            ? { ...req.body, userId: authReq.userId ?? null }
            : req.body;
        const created = await (0, populationService_1.createPopulationEntity)(species, payload);
        return res.status(201).json(created);
    }
    catch (error) {
        console.error('Erro ao criar habitante:', error);
        return res.status(500).json({ error: 'Erro interno ao criar habitante.' });
    }
};
exports.createPopulationEntity = createPopulationEntity;
const updatePopulationEntity = async (req, res) => {
    try {
        const species = (0, populationService_1.normalizeSpecies)(req.params.species);
        if (!species) {
            return res.status(400).json({ error: 'Espécie inválida.' });
        }
        const updated = await (0, populationService_1.updatePopulationEntity)(species, req.params.id, req.body);
        if (!updated) {
            return res.status(404).json({ error: 'Habitante não encontrado.' });
        }
        return res.status(200).json(updated);
    }
    catch (error) {
        console.error('Erro ao atualizar habitante:', error);
        return res.status(500).json({ error: 'Erro interno ao atualizar habitante.' });
    }
};
exports.updatePopulationEntity = updatePopulationEntity;
const deletePopulationEntity = async (req, res) => {
    try {
        const species = (0, populationService_1.normalizeSpecies)(req.params.species);
        if (!species) {
            return res.status(400).json({ error: 'Espécie inválida.' });
        }
        const deleted = await (0, populationService_1.deletePopulationEntity)(species, req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Habitante não encontrado.' });
        }
        return res.status(200).json({ message: 'Habitante removido com sucesso.' });
    }
    catch (error) {
        console.error('Erro ao excluir habitante:', error);
        return res.status(500).json({ error: 'Erro interno ao excluir habitante.' });
    }
};
exports.deletePopulationEntity = deletePopulationEntity;
const createWorldRelationship = async (req, res) => {
    try {
        const { sourceType, sourceId, targetType, targetId, relationType, affinity, notesJson } = req.body;
        const normSource = (0, populationService_1.normalizeSpecies)(String(sourceType || ''));
        const normTarget = (0, populationService_1.normalizeSpecies)(String(targetType || ''));
        if (!normSource || !normTarget || !sourceId || !targetId || !relationType) {
            return res.status(400).json({
                error: 'sourceType, sourceId, targetType, targetId e relationType são obrigatórios.',
            });
        }
        const [relationship] = await models_1.WorldRelationship.findOrCreate({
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
    }
    catch (error) {
        console.error('Erro ao criar vínculo:', error);
        return res.status(500).json({ error: 'Erro interno ao criar vínculo.' });
    }
};
exports.createWorldRelationship = createWorldRelationship;
const deleteWorldRelationship = async (req, res) => {
    try {
        const relationship = await models_1.WorldRelationship.findByPk(req.params.id);
        if (!relationship) {
            return res.status(404).json({ error: 'Vínculo não encontrado.' });
        }
        await relationship.destroy();
        return res.status(200).json({ message: 'Vínculo excluído com sucesso.' });
    }
    catch (error) {
        console.error('Erro ao excluir vínculo:', error);
        return res.status(500).json({ error: 'Erro interno ao excluir vínculo.' });
    }
};
exports.deleteWorldRelationship = deleteWorldRelationship;
