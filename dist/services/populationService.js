"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeSpecies = normalizeSpecies;
exports.getDistrictPopulation = getDistrictPopulation;
exports.listPopulation = listPopulation;
exports.enrichRelationships = enrichRelationships;
exports.getPopulationDetail = getPopulationDetail;
exports.createPopulationEntity = createPopulationEntity;
exports.updatePopulationEntity = updatePopulationEntity;
exports.deletePopulationEntity = deletePopulationEntity;
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
function normalizeSpecies(raw) {
    const upper = raw.trim().toUpperCase();
    if (upper === 'VAMPIRE' || upper === 'HUMAN' || upper === 'HUNTER' || upper === 'WEREWOLF' || upper === 'MAGE') {
        return upper;
    }
    return null;
}
function getModelBySpecies(species) {
    switch (species) {
        case 'VAMPIRE':
            return models_1.CharacterVampire;
        case 'HUMAN':
            return models_1.CharacterHuman;
        case 'HUNTER':
            return models_1.CharacterHunter;
        case 'WEREWOLF':
            return models_1.CharacterWerewolf;
        case 'MAGE':
            return models_1.CharacterMage;
    }
}
function toUnifiedDTO(species, row) {
    let faction = null;
    if (species === 'VAMPIRE') {
        faction = row.DefinitionClan?.name ?? row.clan?.name ?? null;
    }
    else if (species === 'HUMAN') {
        faction = row.isGhoul ? 'Carniçal' : row.occupation ?? 'Mortal';
    }
    else if (species === 'HUNTER') {
        faction = row.creed?.name ?? row.cellName ?? null;
    }
    else if (species === 'WEREWOLF') {
        faction = row.tribe?.name ?? row.packName ?? null;
    }
    else if (species === 'MAGE') {
        faction = row.tradition?.name ?? row.cabalName ?? null;
    }
    return {
        id: row.id,
        species,
        name: row.name,
        title: row.title ?? row.concept ?? null,
        concept: row.concept ?? null,
        faction,
        avatarUrl: row.avatarUrl ?? null,
        combatSpriteUrl: row.combatSpriteUrl ?? null,
        status: row.status ?? 'ALIVE',
        threatTier: row.threatTier ?? 1,
        activeSchedule: row.activeSchedule ?? 'BOTH',
        isNpc: Boolean(row.isNpc),
        isUnique: row.isUnique !== undefined ? Boolean(row.isUnique) : true,
        isProtected: Boolean(row.isProtected),
        currentLocationId: row.currentLocationId ?? null,
        homeLocationId: row.homeLocationId ?? null,
    };
}
async function getDistrictPopulation(locationId, options) {
    const schedule = options?.schedule;
    const includeDead = Boolean(options?.includeDead);
    const commonWhere = { currentLocationId: locationId };
    if (!includeDead) {
        commonWhere.status = { [sequelize_1.Op.ne]: 'DEAD' };
    }
    const scheduleWhere = { ...commonWhere };
    if (schedule && schedule !== 'BOTH') {
        scheduleWhere.activeSchedule = { [sequelize_1.Op.in]: [schedule, 'BOTH'] };
    }
    const vampireWhere = { currentLocationId: locationId };
    if (!includeDead) {
        vampireWhere.status = { [sequelize_1.Op.ne]: 'DEAD' };
    }
    const [vampires, humans, hunters, werewolves, mages] = await Promise.all([
        (!schedule || schedule === 'NIGHT' || schedule === 'BOTH')
            ? models_1.CharacterVampire.findAll({
                where: vampireWhere,
                include: [{ model: models_1.DefinitionClan, attributes: ['id', 'name'] }],
                order: [['name', 'ASC']],
            })
            : Promise.resolve([]),
        models_1.CharacterHuman.findAll({
            where: scheduleWhere,
            order: [['name', 'ASC']],
        }),
        models_1.CharacterHunter.findAll({
            where: scheduleWhere,
            include: [{ model: models_1.DefinitionHunterCreed, as: 'creed', attributes: ['id', 'name'] }],
            order: [['name', 'ASC']],
        }),
        models_1.CharacterWerewolf.findAll({
            where: scheduleWhere,
            include: [
                { model: models_1.DefinitionWerewolfTribe, as: 'tribe', attributes: ['id', 'name'] },
                { model: models_1.DefinitionWerewolfAuspice, as: 'auspice', attributes: ['id', 'name'] },
            ],
            order: [['name', 'ASC']],
        }),
        models_1.CharacterMage.findAll({
            where: scheduleWhere,
            include: [{ model: models_1.DefinitionMageTradition, as: 'tradition', attributes: ['id', 'name'] }],
            order: [['name', 'ASC']],
        }),
    ]);
    const result = [
        ...vampires.map((v) => toUnifiedDTO('VAMPIRE', v)),
        ...humans.map((h) => toUnifiedDTO('HUMAN', h)),
        ...hunters.map((h) => toUnifiedDTO('HUNTER', h)),
        ...werewolves.map((w) => toUnifiedDTO('WEREWOLF', w)),
        ...mages.map((m) => toUnifiedDTO('MAGE', m)),
    ];
    return result.sort((a, b) => a.name.localeCompare(b.name));
}
async function listPopulation(filters = {}) {
    const targetSpecies = filters.species
        ? [filters.species]
        : ['VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'];
    const buildWhere = (species) => {
        const where = {};
        if (filters.locationId)
            where.currentLocationId = filters.locationId;
        if (filters.isNpc !== undefined)
            where.isNpc = filters.isNpc;
        if (filters.status)
            where.status = filters.status;
        if (filters.search) {
            where.name = { [sequelize_1.Op.like]: `%${filters.search}%` };
        }
        return where;
    };
    const results = [];
    const counts = {
        VAMPIRE: 0,
        HUMAN: 0,
        HUNTER: 0,
        WEREWOLF: 0,
        MAGE: 0,
    };
    await Promise.all(targetSpecies.map(async (sp) => {
        const where = buildWhere(sp);
        let rows = [];
        if (sp === 'VAMPIRE') {
            rows = await models_1.CharacterVampire.findAll({
                where,
                include: [{ model: models_1.DefinitionClan, attributes: ['id', 'name'] }],
                order: [['name', 'ASC']],
            });
        }
        else if (sp === 'HUMAN') {
            rows = await models_1.CharacterHuman.findAll({ where, order: [['name', 'ASC']] });
        }
        else if (sp === 'HUNTER') {
            rows = await models_1.CharacterHunter.findAll({
                where,
                include: [{ model: models_1.DefinitionHunterCreed, as: 'creed', attributes: ['id', 'name'] }],
                order: [['name', 'ASC']],
            });
        }
        else if (sp === 'WEREWOLF') {
            rows = await models_1.CharacterWerewolf.findAll({
                where,
                include: [{ model: models_1.DefinitionWerewolfTribe, as: 'tribe', attributes: ['id', 'name'] }],
                order: [['name', 'ASC']],
            });
        }
        else if (sp === 'MAGE') {
            rows = await models_1.CharacterMage.findAll({
                where,
                include: [{ model: models_1.DefinitionMageTradition, as: 'tradition', attributes: ['id', 'name'] }],
                order: [['name', 'ASC']],
            });
        }
        counts[sp] = rows.length;
        results.push(...rows.map((r) => toUnifiedDTO(sp, r)));
    }));
    results.sort((a, b) => a.name.localeCompare(b.name));
    return {
        total: results.length,
        counts,
        items: results,
    };
}
async function enrichRelationships(relationships) {
    if (!relationships || relationships.length === 0)
        return [];
    const idsBySpecies = {
        VAMPIRE: new Set(),
        HUMAN: new Set(),
        HUNTER: new Set(),
        WEREWOLF: new Set(),
        MAGE: new Set(),
    };
    for (const rel of relationships) {
        const srcType = normalizeSpecies(String(rel.sourceType || ''));
        const tgtType = normalizeSpecies(String(rel.targetType || ''));
        if (srcType && rel.sourceId)
            idsBySpecies[srcType].add(rel.sourceId);
        if (tgtType && rel.targetId)
            idsBySpecies[tgtType].add(rel.targetId);
    }
    const resolvedMap = new Map();
    const speciesOrder = ['VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'];
    await Promise.all(speciesOrder.map(async (sp) => {
        const ids = Array.from(idsBySpecies[sp]);
        if (ids.length === 0)
            return;
        const ModelClass = getModelBySpecies(sp);
        const rows = await ModelClass.findAll({
            where: { id: { [sequelize_1.Op.in]: ids } },
            attributes: ['id', 'name', 'avatarUrl'],
        });
        for (const row of rows) {
            resolvedMap.set(`${sp}:${row.id}`, {
                name: row.name,
                avatarUrl: row.avatarUrl ?? null,
            });
        }
    }));
    return relationships.map((rel) => {
        const plain = typeof rel.get === 'function' ? rel.get({ plain: true }) : rel;
        const srcInfo = resolvedMap.get(`${plain.sourceType}:${plain.sourceId}`);
        const tgtInfo = resolvedMap.get(`${plain.targetType}:${plain.targetId}`);
        return {
            ...plain,
            sourceName: srcInfo?.name ?? null,
            sourceAvatarUrl: srcInfo?.avatarUrl ?? null,
            targetName: tgtInfo?.name ?? null,
            targetAvatarUrl: tgtInfo?.avatarUrl ?? null,
        };
    });
}
async function getPopulationDetail(species, id) {
    const ModelClass = getModelBySpecies(species);
    let character = null;
    if (species === 'VAMPIRE') {
        character = await models_1.CharacterVampire.findByPk(id, {
            include: [
                { model: models_1.DefinitionClan },
                { model: models_1.DefinitionPredator },
                { model: models_1.DefinitionResonance },
                { model: models_1.DefinitionBloodPotency },
                { model: models_1.DefinitionLocation, as: 'homeLocation', attributes: ['id', 'name', 'level'] },
                { model: models_1.DefinitionLocation, as: 'currentLocation', attributes: ['id', 'name', 'level'] },
                {
                    model: models_1.CharacterVampireAttribute,
                    separate: true,
                    include: [{ model: models_1.DefinitionAttribute, attributes: ['id', 'name', 'type'] }],
                },
                {
                    model: models_1.CharacterVampireSkill,
                    separate: true,
                    include: [{ model: models_1.DefinitionSkill, attributes: ['id', 'name', 'type'] }],
                },
                {
                    model: models_1.CharacterVampireBackground,
                    separate: true,
                    include: [{ model: models_1.DefinitionBackground, attributes: ['id', 'name', 'description'] }],
                },
                {
                    model: models_1.CharacterVampireMeritFlaw,
                    separate: true,
                    include: [{ model: models_1.DefinitionMeritFlaw, attributes: ['id', 'name', 'type', 'description'] }],
                },
                {
                    model: models_1.CharacterVampireEquipment,
                    separate: true,
                    include: [{ model: models_1.DefinitionEquipment }],
                },
                {
                    model: models_1.CharacterVampireDiscipline,
                    separate: true,
                    include: [{ model: models_1.DefinitionDiscipline, attributes: ['id', 'name'] }],
                },
                {
                    model: models_1.CharacterVampirePower,
                    separate: true,
                    include: [{ model: models_1.DefinitionDisciplinePower, attributes: ['id', 'name', 'level'] }],
                },
            ],
        });
    }
    else {
        const includes = [
            { model: models_1.DefinitionLocation, as: 'homeLocation', attributes: ['id', 'name', 'level'] },
            { model: models_1.DefinitionLocation, as: 'currentLocation', attributes: ['id', 'name', 'level'] },
        ];
        if (species === 'HUMAN') {
            includes.push({ model: models_1.DefinitionResonance, as: 'resonance' }, { model: models_1.CharacterVampire, as: 'domitorVampire', attributes: ['id', 'name'] }, { model: models_1.DefinitionDiscipline, as: 'ghoulDiscipline', attributes: ['id', 'name'] });
        }
        else if (species === 'HUNTER') {
            includes.push({ model: models_1.DefinitionHunterCreed, as: 'creed' }, {
                model: models_1.CharacterHunterEdge,
                as: 'edges',
                include: [{ model: models_1.DefinitionHunterEdge, as: 'definitionEdge' }],
            });
        }
        else if (species === 'WEREWOLF') {
            includes.push({ model: models_1.DefinitionWerewolfAuspice, as: 'auspice' }, { model: models_1.DefinitionWerewolfTribe, as: 'tribe' }, {
                model: models_1.CharacterWerewolfGift,
                as: 'gifts',
                include: [{ model: models_1.DefinitionWerewolfGift, as: 'definitionGift' }],
            }, {
                model: models_1.CharacterWerewolfRite,
                as: 'rites',
                include: [{ model: models_1.DefinitionWerewolfRite, as: 'definitionRite' }],
            });
        }
        else if (species === 'MAGE') {
            includes.push({ model: models_1.DefinitionMageTradition, as: 'tradition' }, {
                model: models_1.CharacterMageSphere,
                as: 'spheres',
                include: [{ model: models_1.DefinitionMageSphere, as: 'definitionSphere' }],
            }, {
                model: models_1.CharacterMageRote,
                as: 'rotes',
                include: [{ model: models_1.DefinitionMageRote, as: 'definitionRote' }],
            });
        }
        character = await ModelClass.findByPk(id, { include: includes });
    }
    if (!character)
        return null;
    const rawRelationships = await models_1.WorldRelationship.findAll({
        where: {
            [sequelize_1.Op.or]: [
                { sourceType: species, sourceId: id },
                { targetType: species, targetId: id },
            ],
        },
        order: [['createdAt', 'DESC']],
    });
    const relationships = await enrichRelationships(rawRelationships);
    if (species === 'VAMPIRE') {
        return {
            species,
            character,
            relationships,
        };
    }
    const entityType = species;
    const [attributes, skills, backgrounds, meritsFlaws, equipments] = await Promise.all([
        models_1.CharacterEntityAttribute.findAll({
            where: { entityType, entityId: id },
            include: [{ model: models_1.DefinitionAttribute, as: 'definitionAttribute', attributes: ['id', 'name', 'type'] }],
        }),
        models_1.CharacterEntitySkill.findAll({
            where: { entityType, entityId: id },
            include: [{ model: models_1.DefinitionSkill, as: 'definitionSkill', attributes: ['id', 'name', 'type'] }],
        }),
        models_1.CharacterEntityBackground.findAll({
            where: { entityType, entityId: id },
            include: [{ model: models_1.DefinitionBackground, as: 'definitionBackground', attributes: ['id', 'name', 'description'] }],
        }),
        models_1.CharacterEntityMeritFlaw.findAll({
            where: { entityType, entityId: id },
            include: [{ model: models_1.DefinitionMeritFlaw, as: 'definitionMeritFlaw', attributes: ['id', 'name', 'type', 'description'] }],
        }),
        models_1.CharacterEntityEquipment.findAll({
            where: { entityType, entityId: id },
            include: [{ model: models_1.DefinitionEquipment, as: 'definitionEquipment' }],
        }),
    ]);
    return {
        species,
        character,
        attributes,
        skills,
        backgrounds,
        meritsFlaws,
        equipments,
        relationships,
    };
}
async function syncEntityCollections(entityType, entityId, payload, transaction) {
    if (Array.isArray(payload.attributes)) {
        await models_1.CharacterEntityAttribute.destroy({ where: { entityType, entityId }, transaction });
        if (payload.attributes.length > 0) {
            await models_1.CharacterEntityAttribute.bulkCreate(payload.attributes.map((a) => ({
                entityType,
                entityId,
                definitionAttributeId: a.definitionAttributeId,
                value: a.value ?? 1,
            })), { transaction });
        }
    }
    if (Array.isArray(payload.skills)) {
        await models_1.CharacterEntitySkill.destroy({ where: { entityType, entityId }, transaction });
        if (payload.skills.length > 0) {
            await models_1.CharacterEntitySkill.bulkCreate(payload.skills.map((s) => ({
                entityType,
                entityId,
                definitionSkillId: s.definitionSkillId,
                value: s.value ?? 0,
                specialty: s.specialty ?? null,
            })), { transaction });
        }
    }
    if (Array.isArray(payload.backgrounds)) {
        await models_1.CharacterEntityBackground.destroy({ where: { entityType, entityId }, transaction });
        if (payload.backgrounds.length > 0) {
            await models_1.CharacterEntityBackground.bulkCreate(payload.backgrounds.map((b) => ({
                entityType,
                entityId,
                definitionBackgroundId: b.definitionBackgroundId,
                value: b.value ?? 1,
                details: b.details ?? null,
            })), { transaction });
        }
    }
    if (Array.isArray(payload.meritsFlaws)) {
        await models_1.CharacterEntityMeritFlaw.destroy({ where: { entityType, entityId }, transaction });
        if (payload.meritsFlaws.length > 0) {
            await models_1.CharacterEntityMeritFlaw.bulkCreate(payload.meritsFlaws.map((m) => ({
                entityType,
                entityId,
                definitionMeritFlawId: m.definitionMeritFlawId,
                details: m.details ?? null,
            })), { transaction });
        }
    }
    if (Array.isArray(payload.equipments)) {
        await models_1.CharacterEntityEquipment.destroy({ where: { entityType, entityId }, transaction });
        if (payload.equipments.length > 0) {
            await models_1.CharacterEntityEquipment.bulkCreate(payload.equipments.map((e) => ({
                entityType,
                entityId,
                definitionEquipmentId: e.definitionEquipmentId,
                quantity: e.quantity ?? 1,
                equipped: Boolean(e.equipped),
            })), { transaction });
        }
    }
}
async function syncSpeciesPowers(species, entityId, payload, transaction) {
    if (species === 'HUNTER' && Array.isArray(payload.edges)) {
        await models_1.CharacterHunterEdge.destroy({ where: { characterHunterId: entityId }, transaction });
        if (payload.edges.length > 0) {
            await models_1.CharacterHunterEdge.bulkCreate(payload.edges.map((e) => ({
                characterHunterId: entityId,
                definitionHunterEdgeId: e.definitionHunterEdgeId,
                perkIdsJson: e.perkIdsJson ?? null,
            })), { transaction });
        }
    }
    if (species === 'WEREWOLF') {
        if (Array.isArray(payload.gifts)) {
            await models_1.CharacterWerewolfGift.destroy({ where: { characterWerewolfId: entityId }, transaction });
            if (payload.gifts.length > 0) {
                await models_1.CharacterWerewolfGift.bulkCreate(payload.gifts.map((g) => ({
                    characterWerewolfId: entityId,
                    definitionWerewolfGiftId: g.definitionWerewolfGiftId,
                })), { transaction });
            }
        }
        if (Array.isArray(payload.rites)) {
            await models_1.CharacterWerewolfRite.destroy({ where: { characterWerewolfId: entityId }, transaction });
            if (payload.rites.length > 0) {
                await models_1.CharacterWerewolfRite.bulkCreate(payload.rites.map((r) => ({
                    characterWerewolfId: entityId,
                    definitionWerewolfRiteId: r.definitionWerewolfRiteId,
                })), { transaction });
            }
        }
    }
    if (species === 'MAGE') {
        if (Array.isArray(payload.spheres)) {
            await models_1.CharacterMageSphere.destroy({ where: { characterMageId: entityId }, transaction });
            if (payload.spheres.length > 0) {
                await models_1.CharacterMageSphere.bulkCreate(payload.spheres.map((s) => ({
                    characterMageId: entityId,
                    definitionMageSphereId: s.definitionMageSphereId,
                    value: s.value ?? 1,
                })), { transaction });
            }
        }
        if (Array.isArray(payload.rotes)) {
            await models_1.CharacterMageRote.destroy({ where: { characterMageId: entityId }, transaction });
            if (payload.rotes.length > 0) {
                await models_1.CharacterMageRote.bulkCreate(payload.rotes.map((r) => ({
                    characterMageId: entityId,
                    definitionMageRoteId: r.definitionMageRoteId,
                })), { transaction });
            }
        }
    }
}
async function syncVampireCollections(vampireId, payload, transaction) {
    if (Array.isArray(payload.attributes)) {
        await models_1.CharacterVampireAttribute.destroy({ where: { characterVampireId: vampireId }, transaction });
        if (payload.attributes.length > 0) {
            await models_1.CharacterVampireAttribute.bulkCreate(payload.attributes.map((a) => ({
                characterVampireId: vampireId,
                definitionAttributeId: a.definitionAttributeId,
                value: a.value ?? 1,
            })), { transaction });
        }
    }
    if (Array.isArray(payload.skills)) {
        await models_1.CharacterVampireSkill.destroy({ where: { characterVampireId: vampireId }, transaction });
        if (payload.skills.length > 0) {
            await models_1.CharacterVampireSkill.bulkCreate(payload.skills.map((s) => ({
                characterVampireId: vampireId,
                definitionSkillId: s.definitionSkillId,
                value: s.value ?? 0,
                specialty: s.specialty ?? null,
            })), { transaction });
        }
    }
    if (Array.isArray(payload.disciplines)) {
        await models_1.CharacterVampireDiscipline.destroy({ where: { characterVampireId: vampireId }, transaction });
        const nonZeroDiscs = payload.disciplines.filter((d) => d?.definitionDisciplineId && Number(d.value) > 0);
        if (nonZeroDiscs.length > 0) {
            await models_1.CharacterVampireDiscipline.bulkCreate(nonZeroDiscs.map((d) => ({
                characterVampireId: vampireId,
                definitionDisciplineId: d.definitionDisciplineId,
                value: d.value ?? 1,
            })), { transaction });
        }
    }
}
function stripCollectionKeys(payload) {
    const { attributes, skills, backgrounds, meritsFlaws, equipments, edges, gifts, rites, spheres, rotes, disciplines, powers, ...core } = payload;
    for (const key of Object.keys(core)) {
        if (key.endsWith('Id') && core[key] === '') {
            core[key] = null;
        }
    }
    return core;
}
async function createPopulationEntity(species, payload) {
    const transaction = await models_1.sequelize.transaction();
    try {
        const ModelClass = getModelBySpecies(species);
        const coreData = stripCollectionKeys(payload);
        if (coreData.isNpc === undefined) {
            coreData.isNpc = true;
        }
        if (species === 'VAMPIRE') {
            if (coreData.generation === undefined)
                coreData.generation = 12;
            if (coreData.hunger === undefined)
                coreData.hunger = 1;
            if (coreData.humanity === undefined)
                coreData.humanity = 7;
            if (coreData.stains === undefined)
                coreData.stains = 0;
            if (coreData.healthMax === undefined)
                coreData.healthMax = 6;
            if (coreData.willpowerMax === undefined)
                coreData.willpowerMax = 5;
            if (coreData.experienceTotal === undefined)
                coreData.experienceTotal = 0;
            if (coreData.experienceSpent === undefined)
                coreData.experienceSpent = 0;
            if (coreData.money === undefined)
                coreData.money = 500;
            if (coreData.isAwake === undefined)
                coreData.isAwake = true;
            if (coreData.isRestingInHaven === undefined)
                coreData.isRestingInHaven = true;
            if (coreData.status === undefined)
                coreData.status = 'ALIVE';
            if (coreData.threatTier === undefined)
                coreData.threatTier = 1;
            if (coreData.isUnique === undefined)
                coreData.isUnique = true;
            if (!coreData.bloodPotencyId) {
                const bp1 = await models_1.DefinitionBloodPotency.findOne({ where: { level: 1 }, transaction });
                if (bp1)
                    coreData.bloodPotencyId = bp1.id;
            }
        }
        const created = await ModelClass.create(coreData, { transaction });
        if (species === 'VAMPIRE') {
            await syncVampireCollections(created.id, payload, transaction);
        }
        else {
            await syncEntityCollections(species, created.id, payload, transaction);
            await syncSpeciesPowers(species, created.id, payload, transaction);
        }
        await transaction.commit();
        return getPopulationDetail(species, created.id);
    }
    catch (err) {
        await transaction.rollback();
        throw err;
    }
}
async function updatePopulationEntity(species, id, payload) {
    const transaction = await models_1.sequelize.transaction();
    try {
        const ModelClass = getModelBySpecies(species);
        const existing = await ModelClass.findByPk(id, { transaction });
        if (!existing) {
            await transaction.rollback();
            return null;
        }
        const coreData = stripCollectionKeys(payload);
        await existing.update(coreData, { transaction });
        if (species === 'VAMPIRE') {
            await syncVampireCollections(id, payload, transaction);
        }
        else {
            await syncEntityCollections(species, id, payload, transaction);
            await syncSpeciesPowers(species, id, payload, transaction);
        }
        await transaction.commit();
        return getPopulationDetail(species, id);
    }
    catch (err) {
        await transaction.rollback();
        throw err;
    }
}
async function deletePopulationEntity(species, id) {
    const transaction = await models_1.sequelize.transaction();
    try {
        const ModelClass = getModelBySpecies(species);
        const existing = await ModelClass.findByPk(id, { transaction });
        if (!existing) {
            await transaction.rollback();
            return false;
        }
        if (species !== 'VAMPIRE') {
            const entityType = species;
            await Promise.all([
                models_1.CharacterEntityAttribute.destroy({ where: { entityType, entityId: id }, transaction }),
                models_1.CharacterEntitySkill.destroy({ where: { entityType, entityId: id }, transaction }),
                models_1.CharacterEntityBackground.destroy({ where: { entityType, entityId: id }, transaction }),
                models_1.CharacterEntityMeritFlaw.destroy({ where: { entityType, entityId: id }, transaction }),
                models_1.CharacterEntityEquipment.destroy({ where: { entityType, entityId: id }, transaction }),
            ]);
            if (species === 'HUNTER') {
                await models_1.CharacterHunterEdge.destroy({ where: { characterHunterId: id }, transaction });
            }
            else if (species === 'WEREWOLF') {
                await models_1.CharacterWerewolfGift.destroy({ where: { characterWerewolfId: id }, transaction });
                await models_1.CharacterWerewolfRite.destroy({ where: { characterWerewolfId: id }, transaction });
            }
            else if (species === 'MAGE') {
                await models_1.CharacterMageSphere.destroy({ where: { characterMageId: id }, transaction });
                await models_1.CharacterMageRote.destroy({ where: { characterMageId: id }, transaction });
            }
        }
        await models_1.WorldRelationship.destroy({
            where: {
                [sequelize_1.Op.or]: [
                    { sourceType: species, sourceId: id },
                    { targetType: species, targetId: id },
                ],
            },
            transaction,
        });
        await existing.destroy({ transaction });
        await transaction.commit();
        return true;
    }
    catch (err) {
        await transaction.rollback();
        throw err;
    }
}
