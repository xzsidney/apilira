"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeTextKey = normalizeTextKey;
exports.parseAllowedRequirements = parseAllowedRequirements;
exports.resolveMissionTier = resolveMissionTier;
exports.loadProgressionContext = loadProgressionContext;
exports.evaluateMissionProgression = evaluateMissionProgression;
const models_1 = require("../models");
const TIER_LABELS = {
    1: 'Grau I • Rua',
    2: 'Grau II • Tático',
    3: 'Grau III • Alto Risco',
    4: 'Grau IV • Épico',
};
const ROMAN_TIERS = {
    1: 'I',
    2: 'II',
    3: 'III',
    4: 'IV',
};
function normalizeTextKey(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}
function parseAllowedRequirements(raw) {
    if (!raw)
        return {};
    if (typeof raw === 'object')
        return raw;
    if (typeof raw === 'string') {
        try {
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : {};
        }
        catch {
            return {};
        }
    }
    return {};
}
function resolveMissionTier(mission) {
    const reqs = parseAllowedRequirements(mission.allowedRequirements);
    const explicitTier = Number(reqs.tier);
    let tier;
    if (explicitTier >= 1 && explicitTier <= 4) {
        tier = Math.round(explicitTier);
    }
    else {
        const diff = Number(mission.baseDifficulty || 1);
        if (diff <= 3)
            tier = 1;
        else if (diff <= 5)
            tier = 2;
        else if (diff <= 8)
            tier = 3;
        else
            tier = 4;
    }
    return {
        tier,
        tierLabel: TIER_LABELS[tier],
    };
}
async function loadProgressionContext(characterId, allMissions) {
    const [charAttrs, charSkills, knownLocations, activityLogs, allDistricts, havenRow, charRow] = await Promise.all([
        models_1.CharacterVampireAttribute.findAll({
            where: { characterVampireId: characterId },
            include: [{ model: models_1.DefinitionAttribute }],
        }),
        models_1.CharacterVampireSkill.findAll({
            where: { characterVampireId: characterId },
            include: [{ model: models_1.DefinitionSkill }],
        }),
        models_1.CharacterKnownLocation.findAll({
            where: { characterId },
        }),
        models_1.CharacterActivityLog.findAll({
            where: { characterId, activityType: 'IDLE_MISSION' },
        }),
        models_1.DefinitionLocation.findAll({
            where: { level: 3 },
            attributes: ['id', 'name'],
        }),
        models_1.CharacterHaven.findOne({
            where: { characterId },
            attributes: ['locationId'],
        }),
        models_1.CharacterVampire.findByPk(characterId, {
            attributes: ['homeLocationId'],
        }),
    ]);
    const attributes = new Map();
    for (const entry of charAttrs) {
        const name = entry.DefinitionAttribute?.name;
        if (name) {
            attributes.set(normalizeTextKey(name), {
                value: Number(entry.value ?? 1),
                displayName: name,
            });
        }
    }
    const skills = new Map();
    for (const entry of charSkills) {
        const name = entry.DefinitionSkill?.name;
        if (name) {
            skills.set(normalizeTextKey(name), {
                value: Number(entry.value ?? 0),
                displayName: name,
            });
        }
    }
    const discoveredLocationIds = new Set();
    for (const loc of knownLocations) {
        if (loc.status === 'DISCOVERED' && loc.locationId) {
            discoveredLocationIds.add(String(loc.locationId));
        }
    }
    const completedMissionIds = new Set();
    const completionCounts = new Map();
    for (const log of activityLogs) {
        let resultData = log.resultData;
        if (typeof resultData === 'string') {
            try {
                resultData = JSON.parse(resultData);
            }
            catch {
                resultData = {};
            }
        }
        if (resultData?.success === true && log.referenceId) {
            const refId = String(log.referenceId);
            completedMissionIds.add(refId);
            completionCounts.set(refId, (completionCounts.get(refId) || 0) + 1);
        }
    }
    const locationNames = new Map();
    for (const d of allDistricts) {
        locationNames.set(String(d.id), String(d.name));
    }
    const missionsIndex = allMissions.map((m) => {
        const { tier } = resolveMissionTier(m);
        return {
            id: String(m.id),
            title: String(m.title || 'Missão'),
            locationId: m.locationId ? String(m.locationId) : null,
            category: String(m.category || 'OPERATION'),
            tier,
        };
    });
    const havenLocationId = havenRow?.locationId
        ? String(havenRow.locationId)
        : charRow?.homeLocationId
            ? String(charRow.homeLocationId)
            : null;
    return {
        attributes,
        skills,
        discoveredLocationIds,
        havenLocationId,
        completedMissionIds,
        completionCounts,
        locationNames,
        missionsIndex,
    };
}
function evaluateMissionProgression(mission, context) {
    const { tier, tierLabel } = resolveMissionTier(mission);
    const allowed = parseAllowedRequirements(mission.allowedRequirements);
    const requirements = [];
    // 1. DISTRICT / HAVEN requirement
    const requireHaven = Boolean(mission.requireHavenInDistrict || allowed.requireHavenInDistrict);
    if (mission.locationId) {
        const locId = String(mission.locationId);
        const locName = context.locationNames.get(locId) || 'Território Alvo';
        if (requireHaven) {
            const met = context.havenLocationId === locId;
            requirements.push({
                type: 'DISTRICT',
                label: `Refúgio localizado em ${locName}`,
                met,
            });
        }
        else {
            const met = context.discoveredLocationIds.has(locId);
            requirements.push({
                type: 'DISTRICT',
                label: `Explorar o bairro ${locName}`,
                met,
            });
        }
    }
    // 2. ATTRIBUTE & SKILL requirements
    const minAttributes = allowed.minAttributes && typeof allowed.minAttributes === 'object' ? allowed.minAttributes : {};
    const minSkills = allowed.minSkills && typeof allowed.minSkills === 'object' ? allowed.minSkills : {};
    const hasExplicitAttr = Object.keys(minAttributes).length > 0;
    const hasExplicitSkill = Object.keys(minSkills).length > 0;
    if (hasExplicitAttr || hasExplicitSkill) {
        for (const [attrName, reqVal] of Object.entries(minAttributes)) {
            const required = Number(reqVal);
            if (!Number.isFinite(required) || required <= 0)
                continue;
            const found = context.attributes.get(normalizeTextKey(attrName));
            const current = found ? found.value : 1;
            requirements.push({
                type: 'ATTRIBUTE',
                label: `${attrName} ${required}`,
                met: current >= required,
                current,
                required,
            });
        }
        for (const [skillName, reqVal] of Object.entries(minSkills)) {
            const required = Number(reqVal);
            if (!Number.isFinite(required) || required <= 0)
                continue;
            const found = context.skills.get(normalizeTextKey(skillName));
            const current = found ? found.value : 0;
            requirements.push({
                type: 'SKILL',
                label: `${skillName} ${required}`,
                met: current >= required,
                current,
                required,
            });
        }
    }
    else if (tier >= 2) {
        const actions = Array.isArray(mission.Actions) ? [...mission.Actions] : [];
        actions.sort((a, b) => (a.stepOrder || 0) - (b.stepOrder || 0));
        const firstAction = actions[0];
        if (firstAction?.attributeReq) {
            const attrName = String(firstAction.attributeReq);
            const required = tier === 2 ? 2 : tier === 3 ? 3 : 4;
            const found = context.attributes.get(normalizeTextKey(attrName));
            const current = found ? found.value : 1;
            requirements.push({
                type: 'ATTRIBUTE',
                label: `${attrName} ${required}`,
                met: current >= required,
                current,
                required,
            });
        }
        if (firstAction?.skillReq && tier >= 3) {
            const skillName = String(firstAction.skillReq);
            const required = tier === 3 ? 2 : 3;
            const found = context.skills.get(normalizeTextKey(skillName));
            const current = found ? found.value : 0;
            requirements.push({
                type: 'SKILL',
                label: `${skillName} ${required}`,
                met: current >= required,
                current,
                required,
            });
        }
    }
    // 3. MISSION chain requirement
    const explicitMissionIds = [];
    if (allowed.requiredMissionId) {
        explicitMissionIds.push(String(allowed.requiredMissionId));
    }
    if (Array.isArray(allowed.requiredMissionIds)) {
        for (const id of allowed.requiredMissionIds) {
            if (id && !explicitMissionIds.includes(String(id))) {
                explicitMissionIds.push(String(id));
            }
        }
    }
    if (explicitMissionIds.length > 0) {
        for (const reqId of explicitMissionIds) {
            const target = context.missionsIndex.find((m) => m.id === reqId);
            const title = target ? target.title : 'Missão Pré-requisito';
            const met = context.completedMissionIds.has(reqId);
            requirements.push({
                type: 'MISSION',
                label: `Concluir "${title}"`,
                met,
            });
        }
    }
    else if (tier >= 2 && mission.locationId) {
        const locId = String(mission.locationId);
        const prevTier = (tier - 1);
        const prevTierMissions = context.missionsIndex.filter((m) => m.locationId === locId &&
            m.tier === prevTier &&
            m.category !== 'RECON' &&
            m.category !== 'EXPLORE');
        if (prevTierMissions.length > 0) {
            const met = prevTierMissions.some((m) => context.completedMissionIds.has(m.id));
            const locName = context.locationNames.get(locId) || 'este bairro';
            requirements.push({
                type: 'MISSION',
                label: `Concluir 1 missão Grau ${ROMAN_TIERS[prevTier]} em ${locName}`,
                met,
            });
        }
    }
    const isUnlocked = requirements.every((r) => r.met);
    const completedCount = context.completionCounts.get(String(mission.id)) || 0;
    return {
        tier,
        tierLabel,
        isUnlocked,
        requirements,
        completedCount,
    };
}
