"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDefinitionAction = exports.updateDefinitionAction = exports.createDefinitionAction = exports.getDefinitionActionByIdOrSlug = exports.getAllDefinitionActions = void 0;
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
const VALID_CATEGORIES = [
    'FISICA_MOVIMENTO',
    'SOCIAL_AFETIVA',
    'MENTAL_COGNITIVA',
    'COMUNICACAO',
    'TECNICA_CRIACAO',
    'SOBRENATURAL_V5',
];
const VALID_MASQUERADE_RISKS = ['NONE', 'LOW', 'MEDIUM', 'HIGH'];
function normalizeText(value) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}
function parseBooleanQuery(value) {
    if (value === undefined || value === null || value === '')
        return undefined;
    const str = String(value).toLowerCase().trim();
    if (str === 'true' || str === '1')
        return true;
    if (str === 'false' || str === '0')
        return false;
    return undefined;
}
const getAllDefinitionActions = async (req, res) => {
    try {
        const { category, slug, requires_roll, requiresRoll, masquerade_risk, masqueradeRisk, is_active, isActive, include_inactive, q, search, } = req.query;
        const where = {};
        if (category) {
            const cat = String(category).toUpperCase().trim();
            if (!VALID_CATEGORIES.includes(cat)) {
                return res.status(400).json({ error: 'Categoria inválida.' });
            }
            where.category = cat;
        }
        if (slug) {
            where.slug = String(slug).trim().toLowerCase();
        }
        const rollFilter = parseBooleanQuery(requires_roll ?? requiresRoll);
        if (rollFilter !== undefined) {
            where.requiresRoll = rollFilter;
        }
        const riskParam = masquerade_risk ?? masqueradeRisk;
        if (riskParam) {
            const risk = String(riskParam).toUpperCase().trim();
            if (!VALID_MASQUERADE_RISKS.includes(risk)) {
                return res.status(400).json({ error: 'Nível de risco à Máscara inválido.' });
            }
            where.masqueradeRisk = risk;
        }
        const activeParam = is_active ?? isActive;
        if (String(activeParam).toLowerCase() === 'all' || String(include_inactive).toLowerCase() === 'true') {
            // Sem filtro de isActive: retorna ativas e inativas
        }
        else {
            const activeFilter = parseBooleanQuery(activeParam);
            where.isActive = activeFilter !== undefined ? activeFilter : true;
        }
        const actions = await models_1.DefinitionAction.findAll({
            where,
            order: [
                ['category', 'ASC'],
                ['name', 'ASC'],
            ],
        });
        const rawSearch = String(q ?? search ?? '').trim();
        if (!rawSearch) {
            return res.json(actions);
        }
        const needle = normalizeText(rawSearch);
        const filtered = actions.filter((action) => {
            const rawSynonyms = action.synonyms;
            let synonymsList = [];
            if (Array.isArray(rawSynonyms)) {
                synonymsList = rawSynonyms;
            }
            else if (typeof rawSynonyms === 'string') {
                try {
                    const parsed = JSON.parse(rawSynonyms);
                    if (Array.isArray(parsed))
                        synonymsList = parsed;
                }
                catch {
                    synonymsList = [];
                }
            }
            const haystack = [
                action.slug,
                action.name,
                action.description,
                action.attributeSlug,
                action.skillSlug || '',
                action.disciplineSlug || '',
                ...synonymsList,
            ]
                .map((item) => normalizeText(String(item)))
                .join(' ');
            return haystack.includes(needle);
        });
        return res.json(filtered);
    }
    catch (error) {
        console.error('Erro ao listar definition_actions:', error);
        return res.status(500).json({ error: 'Erro ao buscar ações do sistema.' });
    }
};
exports.getAllDefinitionActions = getAllDefinitionActions;
const getDefinitionActionByIdOrSlug = async (req, res) => {
    try {
        const { idOrSlug } = req.params;
        const action = await models_1.DefinitionAction.findOne({
            where: {
                [sequelize_1.Op.or]: [{ id: idOrSlug }, { slug: idOrSlug }],
            },
        });
        if (!action) {
            return res.status(404).json({ error: 'Ação não encontrada.' });
        }
        return res.json(action);
    }
    catch (error) {
        console.error('Erro ao buscar ação por ID/Slug:', error);
        return res.status(500).json({ error: 'Erro ao buscar ação.' });
    }
};
exports.getDefinitionActionByIdOrSlug = getDefinitionActionByIdOrSlug;
const createDefinitionAction = async (req, res) => {
    try {
        const { slug, name, category, description, synonyms, attributeSlug, attribute_slug, skillSlug, skill_slug, disciplineSlug, discipline_slug, requiresRoll, requires_roll, defaultDifficulty, default_difficulty, masqueradeRisk, masquerade_risk, isActive, is_active, } = req.body;
        const resolvedAttr = attributeSlug ?? attribute_slug;
        if (!slug || !name || !category || !description || !resolvedAttr) {
            return res.status(400).json({
                error: 'Campos obrigatórios: slug, name, category, description e attributeSlug.',
            });
        }
        const normalizedCategory = String(category).toUpperCase().trim();
        if (!VALID_CATEGORIES.includes(normalizedCategory)) {
            return res.status(400).json({ error: 'Categoria inválida.' });
        }
        const normalizedRisk = String(masqueradeRisk ?? masquerade_risk ?? 'NONE')
            .toUpperCase()
            .trim();
        if (!VALID_MASQUERADE_RISKS.includes(normalizedRisk)) {
            return res.status(400).json({ error: 'Nível de risco à Máscara inválido.' });
        }
        const normalizedSlug = String(slug).trim().toLowerCase();
        const existing = await models_1.DefinitionAction.findOne({ where: { slug: normalizedSlug } });
        if (existing) {
            return res.status(409).json({ error: `Já existe uma ação com o slug '${normalizedSlug}'.` });
        }
        const action = await models_1.DefinitionAction.create({
            slug: normalizedSlug,
            name: String(name).trim(),
            category: normalizedCategory,
            description: String(description).trim(),
            synonyms: Array.isArray(synonyms) ? synonyms.map((s) => String(s).trim()).filter(Boolean) : [],
            attributeSlug: String(resolvedAttr).trim().toLowerCase(),
            skillSlug: (skillSlug ?? skill_slug) ? String(skillSlug ?? skill_slug).trim().toLowerCase() : null,
            disciplineSlug: (disciplineSlug ?? discipline_slug) ? String(disciplineSlug ?? discipline_slug).trim().toLowerCase() : null,
            requiresRoll: requiresRoll ?? requires_roll ?? true,
            defaultDifficulty: Number(defaultDifficulty ?? default_difficulty ?? 2),
            masqueradeRisk: normalizedRisk,
            isActive: isActive ?? is_active ?? true,
        });
        return res.status(201).json(action);
    }
    catch (error) {
        console.error('Erro ao criar definition_action:', error);
        return res.status(500).json({ error: 'Erro ao criar ação.' });
    }
};
exports.createDefinitionAction = createDefinitionAction;
const updateDefinitionAction = async (req, res) => {
    try {
        const { idOrSlug } = req.params;
        const action = await models_1.DefinitionAction.findOne({
            where: {
                [sequelize_1.Op.or]: [{ id: idOrSlug }, { slug: idOrSlug }],
            },
        });
        if (!action) {
            return res.status(404).json({ error: 'Ação não encontrada.' });
        }
        const { slug, name, category, description, synonyms, attributeSlug, attribute_slug, skillSlug, skill_slug, disciplineSlug, discipline_slug, requiresRoll, requires_roll, defaultDifficulty, default_difficulty, masqueradeRisk, masquerade_risk, isActive, is_active, } = req.body;
        const updates = {};
        if (slug !== undefined) {
            const normalizedSlug = String(slug).trim().toLowerCase();
            if (normalizedSlug !== action.slug) {
                const duplicate = await models_1.DefinitionAction.findOne({ where: { slug: normalizedSlug } });
                if (duplicate) {
                    return res.status(409).json({ error: `Já existe uma ação com o slug '${normalizedSlug}'.` });
                }
            }
            updates.slug = normalizedSlug;
        }
        if (name !== undefined)
            updates.name = String(name).trim();
        if (description !== undefined)
            updates.description = String(description).trim();
        if (category !== undefined) {
            const normalizedCategory = String(category).toUpperCase().trim();
            if (!VALID_CATEGORIES.includes(normalizedCategory)) {
                return res.status(400).json({ error: 'Categoria inválida.' });
            }
            updates.category = normalizedCategory;
        }
        if (synonyms !== undefined) {
            updates.synonyms = Array.isArray(synonyms)
                ? synonyms.map((s) => String(s).trim()).filter(Boolean)
                : [];
        }
        const resolvedAttr = attributeSlug ?? attribute_slug;
        if (resolvedAttr !== undefined)
            updates.attributeSlug = String(resolvedAttr).trim().toLowerCase();
        const resolvedSkill = skillSlug !== undefined ? skillSlug : skill_slug;
        if (resolvedSkill !== undefined) {
            updates.skillSlug = resolvedSkill ? String(resolvedSkill).trim().toLowerCase() : null;
        }
        const resolvedDiscipline = disciplineSlug !== undefined ? disciplineSlug : discipline_slug;
        if (resolvedDiscipline !== undefined) {
            updates.disciplineSlug = resolvedDiscipline ? String(resolvedDiscipline).trim().toLowerCase() : null;
        }
        const resolvedRoll = requiresRoll !== undefined ? requiresRoll : requires_roll;
        if (resolvedRoll !== undefined)
            updates.requiresRoll = Boolean(resolvedRoll);
        const resolvedDiff = defaultDifficulty !== undefined ? defaultDifficulty : default_difficulty;
        if (resolvedDiff !== undefined)
            updates.defaultDifficulty = Number(resolvedDiff);
        const resolvedRisk = masqueradeRisk !== undefined ? masqueradeRisk : masquerade_risk;
        if (resolvedRisk !== undefined) {
            const normalizedRisk = String(resolvedRisk).toUpperCase().trim();
            if (!VALID_MASQUERADE_RISKS.includes(normalizedRisk)) {
                return res.status(400).json({ error: 'Nível de risco à Máscara inválido.' });
            }
            updates.masqueradeRisk = normalizedRisk;
        }
        const resolvedActive = isActive !== undefined ? isActive : is_active;
        if (resolvedActive !== undefined)
            updates.isActive = Boolean(resolvedActive);
        await action.update(updates);
        return res.json(action);
    }
    catch (error) {
        console.error('Erro ao atualizar definition_action:', error);
        return res.status(500).json({ error: 'Erro ao atualizar ação.' });
    }
};
exports.updateDefinitionAction = updateDefinitionAction;
const deleteDefinitionAction = async (req, res) => {
    try {
        const { idOrSlug } = req.params;
        const action = await models_1.DefinitionAction.findOne({
            where: {
                [sequelize_1.Op.or]: [{ id: idOrSlug }, { slug: idOrSlug }],
            },
        });
        if (!action) {
            return res.status(404).json({ error: 'Ação não encontrada.' });
        }
        if (String(req.query.hard).toLowerCase() === 'true') {
            await action.destroy();
            return res.json({ message: 'Ação removida permanentemente.', id: action.id, slug: action.slug });
        }
        await action.update({ isActive: false });
        return res.json({ message: 'Ação inativada com sucesso.', action });
    }
    catch (error) {
        console.error('Erro ao remover/inativar definition_action:', error);
        return res.status(500).json({ error: 'Erro ao remover/inativar ação.' });
    }
};
exports.deleteDefinitionAction = deleteDefinitionAction;
