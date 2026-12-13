"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.finishCombatSession = exports.startCombatSession = exports.equipCombatDeck = exports.unlockCombatSkill = exports.getCharacterCombatSkills = void 0;
const sequelize_1 = require("sequelize");
const db_1 = __importDefault(require("../config/db"));
const models_1 = require("../models");
const CharacterService_1 = require("../services/CharacterService");
function isAuthorizedForCharacter(req, character) {
    if (req.userRole === 'MESTRE' || req.userRole === 'ADMIN') {
        return true;
    }
    return Boolean(req.userId && character.userId && character.userId === req.userId);
}
function normalizeKey(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}
async function loadFullVampireForCombat(characterId) {
    return models_1.CharacterVampire.findByPk(characterId, {
        include: [
            { model: models_1.DefinitionClan },
            { model: models_1.CharacterVampireAttribute, separate: true, include: [{ model: models_1.DefinitionAttribute }] },
            { model: models_1.CharacterVampireSkill, separate: true, include: [{ model: models_1.DefinitionSkill }] },
            { model: models_1.CharacterVampireDiscipline, separate: true, include: [{ model: models_1.DefinitionDiscipline }] },
            { model: models_1.CharacterVampireEquipment, separate: true, include: [{ model: models_1.DefinitionEquipment }] },
        ],
    });
}
function parseEquipmentDamage(raw) {
    if (!raw)
        return 2;
    const match = String(raw).match(/\d+/);
    return match ? Math.max(1, Number(match[0])) : 2;
}
function extractEquippedGear(character) {
    const weapons = {};
    let armorLevel = 0;
    for (const row of character.CharacterVampireEquipments || []) {
        if (!row.equipped || !row.DefinitionEquipment)
            continue;
        const eq = row.DefinitionEquipment;
        if (eq.type === 'ARMADURA') {
            armorLevel = Math.max(armorLevel, Number(eq.armorLevel || 0));
        }
        else if (eq.type) {
            const dmg = parseEquipmentDamage(eq.damage);
            if (!weapons[eq.type] || dmg > weapons[eq.type].damage) {
                weapons[eq.type] = { name: eq.name, damage: dmg };
            }
        }
    }
    return { weapons, armorLevel };
}
function extractSheetMaps(character) {
    const attributes = {};
    for (const row of character.CharacterVampireAttributes || []) {
        const name = row.DefinitionAttribute?.name;
        if (name)
            attributes[normalizeKey(name)] = Number(row.value || 1);
    }
    const skills = {};
    for (const row of character.CharacterVampireSkills || []) {
        const name = row.DefinitionSkill?.name;
        if (name)
            skills[normalizeKey(name)] = Number(row.value || 0);
    }
    const disciplines = {};
    for (const row of character.CharacterVampireDisciplines || []) {
        const name = row.DefinitionDiscipline?.name;
        if (name)
            disciplines[normalizeKey(name)] = Number(row.value || 0);
    }
    return { attributes, skills, disciplines };
}
async function ensureBasicSkillsUnlocked(characterId) {
    const [basicSkills, existing] = await Promise.all([
        models_1.DefinitionCombatSkill.findAll({
            where: { isBasic: true },
            order: [['createdAt', 'ASC']],
        }),
        models_1.CharacterCombatSkill.findAll({
            where: { characterVampireId: characterId },
            order: [['createdAt', 'ASC']],
        }),
    ]);
    const existingIds = new Set(existing.map((e) => e.combatSkillId));
    const hasAnyEquipped = existing.some((e) => e.isEquipped);
    let nextSlot = 1;
    const toCreate = [];
    for (const basic of basicSkills) {
        if (!existingIds.has(basic.id)) {
            const equipNow = !hasAnyEquipped && nextSlot <= 3;
            toCreate.push({
                characterVampireId: characterId,
                combatSkillId: basic.id,
                isEquipped: equipNow,
                slotOrder: equipNow ? nextSlot++ : null,
            });
        }
    }
    if (toCreate.length > 0) {
        await models_1.CharacterCombatSkill.bulkCreate(toCreate);
    }
    if (!hasAnyEquipped && existing.length > 0) {
        const toEquip = existing.slice(0, 3);
        await Promise.all(toEquip.map((row, idx) => row.update({ isEquipped: true, slotOrder: idx + 1 })));
    }
}
const getCharacterCombatSkills = async (req, res) => {
    try {
        const { characterId } = req.params;
        const character = await loadFullVampireForCombat(characterId);
        if (!character) {
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        }
        if (!isAuthorizedForCharacter(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        await ensureBasicSkillsUnlocked(characterId);
        const [catalog, ownedRows] = await Promise.all([
            models_1.DefinitionCombatSkill.findAll({
                order: [
                    ['isBasic', 'DESC'],
                    ['minDisciplineLevel', 'ASC'],
                    ['unlockCostXp', 'ASC'],
                    ['name', 'ASC'],
                ],
            }),
            models_1.CharacterCombatSkill.findAll({
                where: { characterVampireId: characterId },
                include: [{ model: models_1.DefinitionCombatSkill, as: 'skill' }],
                order: [['slotOrder', 'ASC']],
            }),
        ]);
        const { attributes, disciplines } = extractSheetMaps(character);
        const ownedMap = new Map(ownedRows.map((r) => [r.combatSkillId, r]));
        const experienceAvailable = Math.max(0, Number(character.experienceTotal || 0) - Number(character.experienceSpent || 0));
        const enrichedCatalog = catalog.map((skill) => {
            const owned = ownedMap.get(skill.id);
            const reqDiscLevel = Number(skill.minDisciplineLevel || 0);
            const reqAttrLevel = Number(skill.minAttributeLevel || 0);
            const currentDisc = skill.disciplineSlug
                ? disciplines[normalizeKey(skill.disciplineSlug)] || 0
                : 0;
            const currentAttr = skill.minAttributeSlug
                ? attributes[normalizeKey(skill.minAttributeSlug)] || 1
                : 0;
            const missingReasons = [];
            if (skill.disciplineSlug && reqDiscLevel > 0 && currentDisc < reqDiscLevel) {
                missingReasons.push(`Requer ${skill.disciplineSlug} ${reqDiscLevel} (atual: ${currentDisc})`);
            }
            if (skill.minAttributeSlug && reqAttrLevel > 0 && currentAttr < reqAttrLevel) {
                missingReasons.push(`Requer ${skill.minAttributeSlug} ${reqAttrLevel} (atual: ${currentAttr})`);
            }
            return {
                ...skill.toJSON(),
                isUnlocked: Boolean(owned),
                isEquipped: Boolean(owned?.isEquipped),
                slotOrder: owned?.slotOrder ?? null,
                meetsRequirements: missingReasons.length === 0,
                missingReason: missingReasons.join(' · ') || null,
                canAffordXp: experienceAvailable >= Number(skill.unlockCostXp || 0),
            };
        });
        const equippedDeck = enrichedCatalog
            .filter((s) => s.isEquipped)
            .sort((a, b) => (a.slotOrder ?? 99) - (b.slotOrder ?? 99));
        return res.status(200).json({
            character: {
                id: character.id,
                name: character.name,
                experienceTotal: character.experienceTotal,
                experienceSpent: character.experienceSpent,
                experienceAvailable,
            },
            catalog: enrichedCatalog,
            equippedDeck,
        });
    }
    catch (error) {
        console.error('Error fetching combat skills:', error);
        return res.status(500).json({ error: 'Erro interno ao carregar skills de combate.' });
    }
};
exports.getCharacterCombatSkills = getCharacterCombatSkills;
const unlockCombatSkill = async (req, res) => {
    try {
        const { characterId, combatSkillId } = req.body;
        if (!characterId || !combatSkillId) {
            return res.status(400).json({ error: 'characterId e combatSkillId são obrigatórios.' });
        }
        const [character, skill] = await Promise.all([
            loadFullVampireForCombat(characterId),
            models_1.DefinitionCombatSkill.findByPk(combatSkillId),
        ]);
        if (!character)
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        if (!isAuthorizedForCharacter(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        if (!skill)
            return res.status(404).json({ error: 'Skill de combate não encontrada.' });
        const existing = await models_1.CharacterCombatSkill.findOne({
            where: { characterVampireId: characterId, combatSkillId },
        });
        if (existing) {
            return res.status(400).json({ error: 'Skill já desbloqueada.' });
        }
        const { attributes, disciplines } = extractSheetMaps(character);
        if (skill.disciplineSlug && skill.minDisciplineLevel > 0) {
            const currentDisc = disciplines[normalizeKey(skill.disciplineSlug)] || 0;
            if (currentDisc < skill.minDisciplineLevel) {
                return res.status(403).json({
                    error: `Requer ${skill.disciplineSlug} nível ${skill.minDisciplineLevel} na ficha.`,
                });
            }
        }
        if (skill.minAttributeSlug && skill.minAttributeLevel > 0) {
            const currentAttr = attributes[normalizeKey(skill.minAttributeSlug)] || 1;
            if (currentAttr < skill.minAttributeLevel) {
                return res.status(403).json({
                    error: `Requer ${skill.minAttributeSlug} nível ${skill.minAttributeLevel} na ficha.`,
                });
            }
        }
        const xpAvailable = Number(character.experienceTotal || 0) - Number(character.experienceSpent || 0);
        const cost = Number(skill.unlockCostXp || 0);
        if (xpAvailable < cost) {
            return res.status(403).json({
                error: `XP insuficiente. Necessário ${cost} XP (disponível: ${xpAvailable} XP).`,
            });
        }
        const created = await db_1.default.transaction(async (t) => {
            const lockedChar = await models_1.CharacterVampire.findByPk(characterId, {
                transaction: t,
                lock: t.LOCK.UPDATE,
            });
            if (!lockedChar) {
                throw new Error('CHAR_NOT_FOUND');
            }
            const duplicate = await models_1.CharacterCombatSkill.findOne({
                where: { characterVampireId: characterId, combatSkillId },
                transaction: t,
                lock: t.LOCK.UPDATE,
            });
            if (duplicate) {
                throw new Error('ALREADY_UNLOCKED');
            }
            const currentXpAvail = Number(lockedChar.experienceTotal || 0) - Number(lockedChar.experienceSpent || 0);
            if (currentXpAvail < cost) {
                throw new Error('INSUFFICIENT_XP');
            }
            if (cost > 0) {
                lockedChar.experienceSpent = Number(lockedChar.experienceSpent || 0) + cost;
                await lockedChar.save({ transaction: t });
            }
            const equippedCount = await models_1.CharacterCombatSkill.count({
                where: { characterVampireId: characterId, isEquipped: true },
                transaction: t,
            });
            const autoEquip = equippedCount < 3;
            return models_1.CharacterCombatSkill.create({
                characterVampireId: characterId,
                combatSkillId,
                isEquipped: autoEquip,
                slotOrder: autoEquip ? equippedCount + 1 : null,
            }, { transaction: t });
        });
        return res.status(201).json({
            success: true,
            unlockedSkill: created,
            experienceAvailable: Math.max(0, xpAvailable - cost),
        });
    }
    catch (error) {
        if (error?.message === 'CHAR_NOT_FOUND') {
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        }
        if (error?.message === 'ALREADY_UNLOCKED') {
            return res.status(400).json({ error: 'Skill já desbloqueada.' });
        }
        if (error?.message === 'INSUFFICIENT_XP') {
            return res.status(403).json({ error: 'XP insuficiente para desbloquear esta skill.' });
        }
        console.error('Error unlocking combat skill:', error);
        return res.status(500).json({ error: 'Erro ao desbloquear skill de combate.' });
    }
};
exports.unlockCombatSkill = unlockCombatSkill;
const equipCombatDeck = async (req, res) => {
    try {
        const { characterId, skillIds } = req.body;
        if (!characterId || !Array.isArray(skillIds)) {
            return res.status(400).json({ error: 'characterId e skillIds[] são obrigatórios.' });
        }
        if (skillIds.length === 0 || skillIds.length > 3) {
            return res.status(400).json({ error: 'O deck deve conter entre 1 e 3 skills equipadas (além do Ataque Básico fixo).' });
        }
        const character = await models_1.CharacterVampire.findByPk(characterId, {
            attributes: ['id', 'userId'],
        });
        if (!character) {
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        }
        if (!isAuthorizedForCharacter(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        const uniqueIds = Array.from(new Set(skillIds.map(String)));
        const owned = await models_1.CharacterCombatSkill.findAll({
            where: {
                characterVampireId: characterId,
                combatSkillId: { [sequelize_1.Op.in]: uniqueIds },
            },
        });
        if (owned.length !== uniqueIds.length) {
            return res.status(403).json({ error: 'Uma ou mais skills selecionadas ainda não foram compradas.' });
        }
        await models_1.CharacterCombatSkill.update({ isEquipped: false, slotOrder: null }, { where: { characterVampireId: characterId } });
        for (let i = 0; i < uniqueIds.length; i++) {
            await models_1.CharacterCombatSkill.update({ isEquipped: true, slotOrder: i + 1 }, { where: { characterVampireId: characterId, combatSkillId: uniqueIds[i] } });
        }
        return res.status(200).json({ success: true, equippedSkillIds: uniqueIds });
    }
    catch (error) {
        console.error('Error equipping combat deck:', error);
        return res.status(500).json({ error: 'Erro ao salvar deck de combate.' });
    }
};
exports.equipCombatDeck = equipCombatDeck;
function tierLabelFromThreatTier(threatTier) {
    const tier = Number(threatTier || 1);
    if (tier >= 5)
        return 'Matusalém';
    if (tier === 4)
        return 'Ancião';
    if (tier === 3)
        return 'Veterano';
    if (tier === 2)
        return 'Ancilla';
    return 'Neófito';
}
function mapAttributesToCombatFormat(raw) {
    return {
        forca: raw['forca'] ?? 2,
        destreza: raw['destreza'] ?? 2,
        vigor: raw['vigor'] ?? 2,
        raciocinio: raw['raciocinio'] ?? 2,
        determinacao: raw['determinacao'] ?? 2,
        manipulacao: raw['manipulacao'] ?? 1,
    };
}
function mapSkillsToCombatFormat(raw) {
    return {
        briga: raw['briga'] ?? 0,
        armasBrancas: raw['armas brancas'] ?? 0,
        armasDeFogo: raw['armas de fogo'] ?? 0,
        furtividade: raw['furtividade'] ?? 0,
        esquiva: raw['esquiva'] ?? raw['atletismo'] ?? 0,
        lideranca: raw['lideranca'] ?? 0,
        subterfugio: raw['subterfugio'] ?? 0,
        ocultismo: raw['ocultismo'] ?? 0,
    };
}
function hasCompleteInlineStats(enemy) {
    const hasAttrs = enemy?.attributes &&
        typeof enemy.attributes === 'object' &&
        Object.keys(enemy.attributes).length > 0;
    const hasAbilities = enemy?.abilities &&
        typeof enemy.abilities === 'object' &&
        Object.keys(enemy.abilities).length > 0;
    return Boolean(hasAttrs && hasAbilities);
}
const NON_VAMPIRE_MODELS = [
    { species: 'HUMAN', model: models_1.CharacterHuman, defaultLabel: 'Humano' },
    { species: 'HUNTER', model: models_1.CharacterHunter, defaultLabel: 'Caçador' },
    { species: 'WEREWOLF', model: models_1.CharacterWerewolf, defaultLabel: 'Lobisomem' },
    { species: 'MAGE', model: models_1.CharacterMage, defaultLabel: 'Mago' },
];
async function loadVampireEnemyProfile(enemyId) {
    const vamp = await models_1.CharacterVampire.findByPk(enemyId, {
        include: [
            { model: models_1.DefinitionClan },
            { model: models_1.CharacterVampireAttribute, include: [{ model: models_1.DefinitionAttribute }] },
            { model: models_1.CharacterVampireSkill, include: [{ model: models_1.DefinitionSkill }] },
            { model: models_1.CharacterVampireDiscipline, include: [{ model: models_1.DefinitionDiscipline }] },
        ],
    });
    if (!vamp)
        return null;
    const { attributes, skills, disciplines } = extractSheetMaps(vamp);
    const clanName = vamp.DefinitionClan?.name || null;
    const threatTier = Number(vamp.threatTier || 1);
    return {
        id: vamp.id,
        name: vamp.name,
        epithet: vamp.concept || (clanName ? `Vampiro ${clanName}` : 'Vampiro'),
        clan: clanName || undefined,
        species: 'VAMPIRE',
        threatTier,
        level: threatTier,
        tier: tierLabelFromThreatTier(threatTier),
        combatSpriteUrl: vamp.combatSpriteUrl || null,
        spriteUrl: vamp.combatSpriteUrl || null,
        attributes: mapAttributesToCombatFormat(attributes),
        abilities: mapSkillsToCombatFormat(skills),
        disciplines,
    };
}
async function loadEntityEnemyProfile(enemyId, species, model, defaultLabel) {
    const row = await model.findByPk(enemyId, {
        attributes: ['id', 'name', 'title', 'concept', 'threatTier', 'combatSpriteUrl'],
    });
    if (!row)
        return null;
    const [attrRows, skillRows] = await Promise.all([
        models_1.CharacterEntityAttribute.findAll({
            where: { entityType: species, entityId: enemyId },
            include: [{ model: models_1.DefinitionAttribute, as: 'definitionAttribute' }],
        }),
        models_1.CharacterEntitySkill.findAll({
            where: { entityType: species, entityId: enemyId },
            include: [{ model: models_1.DefinitionSkill, as: 'definitionSkill' }],
        }),
    ]);
    const rawAttrs = {};
    for (const attrRow of attrRows) {
        const name = attrRow.definitionAttribute?.name;
        if (name)
            rawAttrs[normalizeKey(name)] = Number(attrRow.value || 1);
    }
    const rawSkills = {};
    for (const skillRow of skillRows) {
        const name = skillRow.definitionSkill?.name;
        if (name)
            rawSkills[normalizeKey(name)] = Number(skillRow.value || 0);
    }
    const threatTier = Number(row.threatTier || 1);
    return {
        id: row.id,
        name: row.name,
        epithet: row.title || row.concept || defaultLabel,
        species,
        threatTier,
        level: threatTier,
        tier: tierLabelFromThreatTier(threatTier),
        combatSpriteUrl: row.combatSpriteUrl || null,
        spriteUrl: row.combatSpriteUrl || null,
        attributes: mapAttributesToCombatFormat(rawAttrs),
        abilities: mapSkillsToCombatFormat(rawSkills),
    };
}
async function resolveNpcEnemyFromDatabase(enemyId, speciesHint) {
    const normalizedSpecies = String(speciesHint || '').toUpperCase().trim();
    if (normalizedSpecies === 'VAMPIRE') {
        const found = await loadVampireEnemyProfile(enemyId);
        if (found)
            return found;
    }
    else {
        const hinted = NON_VAMPIRE_MODELS.find((m) => m.species === normalizedSpecies);
        if (hinted) {
            const found = await loadEntityEnemyProfile(enemyId, hinted.species, hinted.model, hinted.defaultLabel);
            if (found)
                return found;
        }
    }
    const results = await Promise.all([
        loadVampireEnemyProfile(enemyId),
        ...NON_VAMPIRE_MODELS.map((m) => loadEntityEnemyProfile(enemyId, m.species, m.model, m.defaultLabel)),
    ]);
    return results.find(Boolean) || null;
}
function parseEnemiesList(raw) {
    if (!raw)
        return [];
    if (Array.isArray(raw))
        return raw;
    if (typeof raw === 'string') {
        try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        }
        catch {
            return [];
        }
    }
    return [];
}
const startCombatSession = async (req, res) => {
    try {
        const { characterId, contextType = 'AFK_MISSION', contextRefId = null, enemiesOverride = null, } = req.body;
        if (!characterId) {
            return res.status(400).json({ error: 'characterId é obrigatório.' });
        }
        const character = await loadFullVampireForCombat(characterId);
        if (!character) {
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        }
        if (!isAuthorizedForCharacter(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        await ensureBasicSkillsUnlocked(characterId);
        const equippedRows = await models_1.CharacterCombatSkill.findAll({
            where: { characterVampireId: characterId, isEquipped: true },
            include: [{ model: models_1.DefinitionCombatSkill, as: 'skill' }],
            order: [['slotOrder', 'ASC']],
        });
        const equippedSkills = equippedRows
            .map((r) => r.skill)
            .filter(Boolean)
            .slice(0, 3);
        let enemies = parseEnemiesList(enemiesOverride);
        let backdropUrl = null;
        let resolvedArenaId = null;
        let fallbackLocationId = character.currentLocationId || null;
        if (contextType === 'AFK_MISSION' && contextRefId) {
            const activeMission = await models_1.CharacterActiveMission.findByPk(contextRefId);
            if (activeMission) {
                const [mission, actions] = await Promise.all([
                    models_1.DefinitionMissionIdle.findByPk(activeMission.definitionMissionIdleId),
                    models_1.DefinitionMissionIdleAction.findAll({
                        where: { missionId: activeMission.definitionMissionIdleId },
                        order: [['stepOrder', 'ASC']],
                    }),
                ]);
                if (mission?.locationId) {
                    fallbackLocationId = mission.locationId;
                }
                const combatAction = actions.find((a) => parseEnemiesList(a.combatEnemiesJson).length > 0);
                if (combatAction) {
                    if (enemies.length === 0) {
                        enemies = parseEnemiesList(combatAction.combatEnemiesJson);
                    }
                    if (combatAction.arenaId) {
                        resolvedArenaId = combatAction.arenaId;
                    }
                    if (combatAction.arenaBackdropUrl) {
                        backdropUrl = combatAction.arenaBackdropUrl;
                    }
                }
            }
        }
        else if (contextType === 'CHRONICLE_NODE' && contextRefId) {
            const choice = await models_1.DefinitionStoryChoice.findByPk(contextRefId);
            if (choice) {
                const choiceEnemies = parseEnemiesList(choice.combatEnemiesJson);
                if (enemies.length === 0 && choiceEnemies.length > 0) {
                    enemies = choiceEnemies;
                }
                if (choice.arenaId) {
                    resolvedArenaId = choice.arenaId;
                }
                if (choice.arenaBackdropUrl) {
                    backdropUrl = choice.arenaBackdropUrl;
                }
            }
        }
        if (fallbackLocationId) {
            const loc = await models_1.DefinitionLocation.findByPk(fallbackLocationId, {
                attributes: ['id', 'arenaId', 'arenaBackdropUrl'],
            });
            if (!resolvedArenaId && loc?.arenaId) {
                resolvedArenaId = loc.arenaId;
            }
            if (!backdropUrl && loc?.arenaBackdropUrl) {
                backdropUrl = loc.arenaBackdropUrl;
            }
        }
        let resolvedArena = null;
        if (resolvedArenaId) {
            const arenaRow = await models_1.DefinitionArena.findByPk(resolvedArenaId);
            if (arenaRow) {
                backdropUrl = arenaRow.backdropUrl || backdropUrl;
                resolvedArena = {
                    id: arenaRow.id,
                    slug: arenaRow.slug,
                    name: arenaRow.name,
                    backdropUrl: arenaRow.backdropUrl,
                    floorUrl: arenaRow.floorUrl || null,
                    backdropTranslateY: Number(arenaRow.backdropTranslateY ?? -25),
                    floorTranslateY: Number(arenaRow.floorTranslateY ?? 1),
                    playerLeftPct: Number(arenaRow.playerLeftPct ?? 28),
                    playerBottomPct: Number(arenaRow.playerBottomPct ?? 26),
                    playerScale: Number(arenaRow.playerScale ?? 1.42),
                    enemyLeftPct: Number(arenaRow.enemyLeftPct ?? 72),
                    enemyBottomPct: Number(arenaRow.enemyBottomPct ?? 28),
                    enemyScale: Number(arenaRow.enemyScale ?? 1.32),
                    playerFlipX: Boolean(arenaRow.playerFlipX ?? false),
                    enemyFlipX: Boolean(arenaRow.enemyFlipX ?? true),
                };
            }
        }
        if (enemies.length === 0) {
            enemies = [
                {
                    id: 'enemy-gangrel-default',
                    name: 'Vetor, o Bruto',
                    epithet: 'Batedor Gangrel',
                    clan: 'Gangrel',
                    species: 'VAMPIRE',
                    level: 1,
                    tier: 'Neófito',
                    attributes: { forca: 2, destreza: 2, vigor: 2, raciocinio: 2, determinacao: 2, manipulacao: 1 },
                    abilities: { briga: 2, armasBrancas: 1, armasDeFogo: 1, furtividade: 1, esquiva: 1, lideranca: 1, subterfugio: 1, ocultismo: 1 },
                },
                {
                    id: 'enemy-tremere-default',
                    name: 'Soren, o Acólito',
                    epithet: 'Feiticeiro Tremere',
                    clan: 'Tremere',
                    species: 'VAMPIRE',
                    level: 1,
                    tier: 'Neófito',
                    attributes: { forca: 1, destreza: 2, vigor: 2, raciocinio: 2, determinacao: 2, manipulacao: 2 },
                    abilities: { briga: 1, armasBrancas: 1, armasDeFogo: 1, furtividade: 1, esquiva: 1, lideranca: 1, subterfugio: 1, ocultismo: 2 },
                },
            ];
        }
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const dbEnemyProfileMap = new Map();
        const idsNeedingFullProfile = Array.from(new Set(enemies
            .filter((e) => e?.id && uuidRegex.test(String(e.id)) && !hasCompleteInlineStats(e))
            .map((e) => ({ id: String(e.id), species: e?.species }))));
        if (idsNeedingFullProfile.length > 0) {
            const resolvedProfiles = await Promise.all(idsNeedingFullProfile.map(async (item) => {
                const profile = await resolveNpcEnemyFromDatabase(item.id, item.species);
                return { id: item.id, profile };
            }));
            for (const { id, profile } of resolvedProfiles) {
                if (profile) {
                    dbEnemyProfileMap.set(id, profile);
                }
            }
        }
        const missingSpriteIds = enemies
            .filter((e) => !e?.spriteUrl &&
            !e?.combatSpriteUrl &&
            e?.id &&
            uuidRegex.test(String(e.id)) &&
            !dbEnemyProfileMap.has(String(e.id)))
            .map((e) => String(e.id));
        const dbSpriteMap = new Map();
        if (missingSpriteIds.length > 0) {
            const [vRows, hRows, huRows, wRows, mRows] = await Promise.all([
                models_1.CharacterVampire.findAll({ where: { id: { [sequelize_1.Op.in]: missingSpriteIds } }, attributes: ['id', 'combatSpriteUrl'] }),
                models_1.CharacterHuman.findAll({ where: { id: { [sequelize_1.Op.in]: missingSpriteIds } }, attributes: ['id', 'combatSpriteUrl'] }),
                models_1.CharacterHunter.findAll({ where: { id: { [sequelize_1.Op.in]: missingSpriteIds } }, attributes: ['id', 'combatSpriteUrl'] }),
                models_1.CharacterWerewolf.findAll({ where: { id: { [sequelize_1.Op.in]: missingSpriteIds } }, attributes: ['id', 'combatSpriteUrl'] }),
                models_1.CharacterMage.findAll({ where: { id: { [sequelize_1.Op.in]: missingSpriteIds } }, attributes: ['id', 'combatSpriteUrl'] }),
            ]);
            for (const row of [...vRows, ...hRows, ...huRows, ...wRows, ...mRows]) {
                if (row.combatSpriteUrl) {
                    dbSpriteMap.set(String(row.id), row.combatSpriteUrl);
                }
            }
        }
        const enrichedEnemies = enemies.map((e) => {
            const enemyId = e?.id ? String(e.id) : '';
            const dbProfile = enemyId ? dbEnemyProfileMap.get(enemyId) : null;
            if (dbProfile) {
                const resolvedSprite = dbProfile.combatSpriteUrl || e?.spriteUrl || e?.combatSpriteUrl || null;
                return {
                    ...e,
                    ...dbProfile,
                    spriteUrl: resolvedSprite,
                    combatSpriteUrl: resolvedSprite,
                };
            }
            return {
                ...e,
                spriteUrl: e?.spriteUrl || e?.combatSpriteUrl || (enemyId ? dbSpriteMap.get(enemyId) : null) || null,
            };
        });
        const { attributes, skills, disciplines } = extractSheetMaps(character);
        const { weapons: equippedWeapons, armorLevel } = extractEquippedGear(character);
        const clanName = character.DefinitionClan?.name || 'Brujah';
        const isTraining = contextType === 'TRAINING';
        const maxHp = Math.max(4, Number(character.healthMax || 4));
        const totalDmg = Number(character.healthDamageSuperficial || 0) + Number(character.healthDamageAggravated || 0);
        if (!isTraining && totalDmg >= maxHp) {
            return res.status(403).json({
                error: 'Você está gravemente ferido (Vitalidade esgotada) e não pode combater. Retorne ao Refúgio para se curar ou procure um médico.',
            });
        }
        const session = await models_1.CharacterCombatSession.create({
            characterVampireId: characterId,
            contextType,
            contextRefId,
            enemiesJson: enrichedEnemies,
            status: 'ACTIVE',
        });
        const startSup = isTraining ? 0 : Number(character.healthDamageSuperficial || 0);
        const startAgg = isTraining ? 0 : Number(character.healthDamageAggravated || 0);
        return res.status(201).json({
            combatSessionId: session.id,
            contextType,
            contextRefId,
            backdropUrl: backdropUrl || null,
            arena: resolvedArena,
            player: {
                id: character.id,
                name: character.name,
                clan: clanName,
                generation: character.generation,
                avatarUrl: character.avatarUrl,
                spriteUrl: character.combatSpriteUrl || null,
                combatSpriteUrl: character.combatSpriteUrl || null,
                hunger: character.hunger,
                healthMax: maxHp,
                healthDamageSuperficial: startSup,
                healthDamageAggravated: startAgg,
                willpowerMax: character.willpowerMax,
                willpowerDamageSuperficial: isTraining ? 0 : character.willpowerDamageSuperficial,
                attributes,
                skills,
                disciplines,
                equippedWeapons,
                armorLevel,
            },
            equippedSkills,
            enemies: enrichedEnemies,
        });
    }
    catch (error) {
        console.error('Error starting combat session:', error);
        return res.status(500).json({ error: 'Erro ao iniciar sessão de combate.' });
    }
};
exports.startCombatSession = startCombatSession;
const finishCombatSession = async (req, res) => {
    try {
        const { combatSessionId, outcome, playerState, defeatedEnemyIds = [], combatLogSummary = [], } = req.body;
        if (!combatSessionId || !['VICTORY', 'DEFEAT'].includes(outcome)) {
            return res.status(400).json({ error: 'combatSessionId e outcome (VICTORY/DEFEAT) são obrigatórios.' });
        }
        const softKilledNpcs = [];
        let characterVitals = null;
        const txResult = await db_1.default.transaction(async (t) => {
            const session = await models_1.CharacterCombatSession.findByPk(combatSessionId, {
                transaction: t,
                lock: t.LOCK.UPDATE,
            });
            if (!session) {
                return { errorStatus: 404, error: 'Sessão de combate não encontrada.' };
            }
            if (session.status !== 'ACTIVE') {
                return { errorStatus: 409, error: 'Esta sessão de combate já foi finalizada.' };
            }
            const character = await models_1.CharacterVampire.findByPk(session.characterVampireId, {
                transaction: t,
                lock: t.LOCK.UPDATE,
            });
            if (!character) {
                return { errorStatus: 404, error: 'Personagem não encontrado.' };
            }
            if (!isAuthorizedForCharacter(req, character)) {
                return { errorStatus: 403, error: 'Acesso negado: este personagem não pertence ao seu usuário.' };
            }
            // 1. Persistir estado real de Vitalidade (convertendo HP da Arena 10+Vigor para caixas V5), Força de Vontade e Fome
            if (playerState && typeof playerState === 'object') {
                const maxBoxes = Math.max(4, Number(character.healthMax || 4));
                let sup = Number(character.healthDamageSuperficial || 0);
                let agg = Number(character.healthDamageAggravated || 0);
                if (typeof playerState.arenaHpDamage === 'number' && typeof playerState.arenaMaxHp === 'number' && playerState.arenaMaxHp > 0) {
                    if (outcome === 'DEFEAT') {
                        sup = maxBoxes;
                        agg = 0;
                    }
                    else {
                        const ratio = Math.max(0, Math.min(1, playerState.arenaHpDamage / playerState.arenaMaxHp));
                        const convertedBoxes = Math.min(maxBoxes, Math.floor(ratio * maxBoxes));
                        sup = Math.min(maxBoxes - agg, convertedBoxes);
                    }
                }
                else {
                    sup = Math.max(0, Math.min(maxBoxes, Number(playerState.superficialDamage ?? sup)));
                    agg = Math.max(0, Math.min(maxBoxes, Number(playerState.aggravatedDamage ?? agg)));
                }
                const wp = Math.max(0, Math.min(character.willpowerMax, Number(playerState.willpowerDamage ?? character.willpowerDamageSuperficial)));
                const hunger = Math.max(0, Math.min(5, Number(playerState.hunger ?? character.hunger)));
                character.healthDamageSuperficial = sup;
                character.healthDamageAggravated = agg;
                character.willpowerDamageSuperficial = wp;
                character.hunger = hunger;
                await character.save({ transaction: t });
            }
            // 2. Soft-Death apenas de NPCs que realmente pertencem à sessão (nunca em TRAINING)
            const sessionEnemies = Array.isArray(session.enemiesJson) ? session.enemiesJson : [];
            const validSessionEnemyIds = new Set(sessionEnemies.map((e) => String(e?.id || '')).filter(Boolean));
            const allowedDefeatedIds = session.contextType !== 'TRAINING' && Array.isArray(defeatedEnemyIds)
                ? defeatedEnemyIds.map(String).filter((id) => validSessionEnemyIds.has(id))
                : [];
            if (outcome === 'VICTORY' && allowedDefeatedIds.length > 0) {
                const npcTargets = await models_1.CharacterVampire.findAll({
                    where: {
                        id: { [sequelize_1.Op.in]: allowedDefeatedIds },
                        isNpc: true,
                        isProtected: false,
                        status: { [sequelize_1.Op.ne]: 'DEAD' },
                    },
                    transaction: t,
                    lock: t.LOCK.UPDATE,
                });
                for (const npc of npcTargets) {
                    npc.status = 'DEAD';
                    npc.killedByCharacterId = character.id;
                    npc.diedAt = new Date();
                    npc.deathCause = `Derrotado em combate tático por ${character.name}`;
                    await npc.save({ transaction: t });
                    softKilledNpcs.push(npc.name);
                }
            }
            // 3. Atualizar Missão AFK associada (se houver)
            if (session.contextType === 'AFK_MISSION' && session.contextRefId) {
                const activeMission = await models_1.CharacterActiveMission.findByPk(session.contextRefId, {
                    transaction: t,
                    lock: t.LOCK.UPDATE,
                });
                if (activeMission && activeMission.reportJson) {
                    try {
                        const report = JSON.parse(activeMission.reportJson);
                        report.combatResolved = true;
                        report.combatOutcome = outcome;
                        if (outcome === 'DEFEAT') {
                            report.isSuccess = false;
                        }
                        activeMission.reportJson = JSON.stringify(report);
                        await activeMission.save({ transaction: t });
                    }
                    catch {
                        // ignore parse errors
                    }
                }
            }
            session.status = outcome;
            session.resultJson = {
                outcome,
                playerState,
                defeatedEnemyIds: allowedDefeatedIds,
                softKilledNpcs,
                combatLogSummary: Array.isArray(combatLogSummary) ? combatLogSummary.slice(0, 20) : [],
            };
            await session.save({ transaction: t });
            await CharacterService_1.CharacterService.logActivity(character.id, 'COMBAT_ARENA', session.id, {
                outcome,
                contextType: session.contextType,
                contextRefId: session.contextRefId,
                softKilledNpcs,
            }, t);
            characterVitals = {
                healthMax: character.healthMax,
                healthDamageSuperficial: character.healthDamageSuperficial,
                healthDamageAggravated: character.healthDamageAggravated,
                willpowerMax: character.willpowerMax,
                willpowerDamageSuperficial: character.willpowerDamageSuperficial,
                hunger: character.hunger,
            };
            return { ok: true };
        });
        if ('errorStatus' in txResult && typeof txResult.errorStatus === 'number') {
            return res.status(txResult.errorStatus).json({ error: txResult.error });
        }
        return res.status(200).json({
            success: true,
            outcome,
            softKilledNpcs,
            characterVitals,
        });
    }
    catch (error) {
        console.error('Error finishing combat session:', error);
        return res.status(500).json({ error: 'Erro ao finalizar sessão de combate.' });
    }
};
exports.finishCombatSession = finishCombatSession;
