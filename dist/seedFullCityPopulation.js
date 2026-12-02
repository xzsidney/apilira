"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const sequelize_1 = require("sequelize");
const models_1 = require("./models");
const SYSTEM_NPC_USER_ID = '00000000-0000-0000-0000-000000000000';
const ZONE_FILES = [
    'zona_sul.json',
    'zona_leste.json',
    'zona_central.json',
    'zona_oeste.json',
    'zona_norte.json',
];
const CLAN_DISCIPLINES = {
    Assamita: ['Rapidez', 'Ofuscação', 'Feitiçaria de Sangue'],
    Brujah: ['Potência', 'Rapidez', 'Presença'],
    Gangrel: ['Proteano / Metamorfose', 'Fortitude', 'Animalismo'],
    Giovanni: ['Esquecimento', 'Dominação', 'Fortitude'],
    Lasombra: ['Esquecimento', 'Dominação', 'Potência'],
    Malkaviano: ['Auspícios', 'Ofuscação', 'Dominação'],
    Nosferatu: ['Ofuscação', 'Animalismo', 'Potência'],
    Ravnos: ['Ofuscação', 'Presença', 'Animalismo'],
    'Seguidores de Set': ['Presença', 'Ofuscação', 'Proteano / Metamorfose'],
    Toreador: ['Presença', 'Rapidez', 'Auspícios'],
    Tremere: ['Feitiçaria de Sangue', 'Auspícios', 'Dominação'],
    Tzimisce: ['Proteano / Metamorfose', 'Dominação', 'Animalismo'],
    Ventrue: ['Dominação', 'Presença', 'Fortitude'],
};
const PROFILE_PRIMARY_ATTRS = {
    PHYSICAL: ['Força', 'Vigor', 'Destreza', 'Autocontrole', 'Determinação'],
    SOCIAL: ['Carisma', 'Manipulação', 'Autocontrole', 'Aparência', 'Raciocínio'],
    MENTAL: ['Inteligência', 'Raciocínio', 'Percepção', 'Determinação', 'Manipulação'],
    STEALTH: ['Destreza', 'Raciocínio', 'Autocontrole', 'Percepção', 'Determinação'],
    OCCULT: ['Determinação', 'Inteligência', 'Raciocínio', 'Carisma', 'Percepção'],
};
const PROFILE_PRIMARY_SKILLS = {
    PHYSICAL: ['Briga', 'Armas de Fogo', 'Armas Brancas', 'Atletismo', 'Intimidação', 'Condução'],
    SOCIAL: ['Persuasão', 'Lábia', 'Subterfúgio', 'Etiqueta', 'Política', 'Liderança', 'Manha'],
    MENTAL: ['Investigação', 'Tecnologia', 'Erudição', 'Medicina', 'Finanças', 'Percepção', 'Sagacidade'],
    STEALTH: ['Furtividade', 'Ladroagem', 'Percepção', 'Sobrevivência', 'Manha', 'Atletismo'],
    OCCULT: ['Ocultismo', 'Erudição', 'Investigação', 'Percepção', 'Medicina', 'Subterfúgio'],
};
function resolvePopulationDir() {
    const candidates = [
        path_1.default.join(__dirname, 'data', 'population'),
        path_1.default.join(__dirname, '..', 'src', 'data', 'population'),
    ];
    for (const dir of candidates) {
        if (fs_1.default.existsSync(dir))
            return dir;
    }
    throw new Error('Diretório data/population não encontrado.');
}
function buildBalancedAttributes(profile, tier, allAttributes) {
    const primaries = PROFILE_PRIMARY_ATTRS[profile];
    const clampedTier = Math.max(1, Math.min(5, tier));
    return allAttributes.map((attr) => {
        const rank = primaries.indexOf(attr.name);
        let value = 2;
        if (clampedTier === 1) {
            value = rank === 0 || rank === 1 ? 3 : rank >= 2 ? 2 : 1;
        }
        else if (clampedTier === 2) {
            value = rank === 0 || rank === 1 ? 3 : rank >= 2 ? 2 : 2;
            if (rank === 0 && (profile === 'PHYSICAL' || profile === 'SOCIAL' || profile === 'MENTAL')) {
                value = 4;
            }
        }
        else if (clampedTier === 3) {
            value = rank === 0 || rank === 1 ? 4 : rank >= 2 ? 3 : 2;
        }
        else if (clampedTier === 4) {
            value = rank === 0 ? 5 : rank === 1 || rank === 2 ? 4 : rank >= 3 ? 3 : 2;
        }
        else {
            // Tier 5 (Príncipe): no máximo 2 atributos 5, restante 3–4 (nunca full 5)
            value = rank === 0 || rank === 1 ? 5 : rank >= 2 ? 4 : 3;
        }
        return { id: attr.id, value };
    });
}
function buildBalancedSkills(profile, tier, allSkills) {
    const primaries = PROFILE_PRIMARY_SKILLS[profile];
    const secondaryCommon = ['Percepção', 'Manha', 'Atletismo', 'Subterfúgio', 'Sagacidade'];
    const clampedTier = Math.max(1, Math.min(5, tier));
    return allSkills.map((skill) => {
        const pIdx = primaries.indexOf(skill.name);
        let value = 0;
        if (pIdx !== -1) {
            if (clampedTier === 1)
                value = pIdx <= 2 ? 2 : 1;
            else if (clampedTier === 2)
                value = pIdx <= 2 ? 3 : 2;
            else if (clampedTier === 3)
                value = pIdx <= 1 ? 4 : 3;
            else if (clampedTier === 4)
                value = pIdx <= 2 ? 4 : 3;
            else
                value = pIdx <= 1 ? 5 : 4;
        }
        else if (secondaryCommon.includes(skill.name)) {
            value = clampedTier >= 4 ? 3 : clampedTier >= 2 ? 2 : 1;
        }
        else if (clampedTier >= 4) {
            value = 1;
        }
        return { id: skill.id, value };
    });
}
async function syncEntityAttributesAndSkills(entityType, entityId, profile, tier, allAttributes, allSkills) {
    const attrValues = buildBalancedAttributes(profile, tier, allAttributes);
    const existingAttrs = await models_1.CharacterEntityAttribute.findAll({
        where: { entityType, entityId },
    });
    const attrMap = new Map(existingAttrs.map((r) => [r.definitionAttributeId, r]));
    for (const item of attrValues) {
        const existing = attrMap.get(item.id);
        if (existing) {
            if (existing.value !== item.value) {
                await existing.update({ value: item.value });
            }
        }
        else {
            await models_1.CharacterEntityAttribute.create({
                entityType,
                entityId,
                definitionAttributeId: item.id,
                value: item.value,
            });
        }
    }
    const skillValues = buildBalancedSkills(profile, tier, allSkills);
    const existingSkills = await models_1.CharacterEntitySkill.findAll({
        where: { entityType, entityId },
    });
    const skillMap = new Map(existingSkills.map((r) => [r.definitionSkillId, r]));
    for (const item of skillValues) {
        if (item.value === 0 && !skillMap.has(item.id))
            continue;
        const existing = skillMap.get(item.id);
        if (existing) {
            if (existing.value !== item.value) {
                await existing.update({ value: item.value });
            }
        }
        else {
            await models_1.CharacterEntitySkill.create({
                entityType,
                entityId,
                definitionSkillId: item.id,
                value: item.value,
            });
        }
    }
}
async function syncVampireStats(vampireId, clanName, profile, tier, allAttributes, allSkills, disciplineByName) {
    const attrValues = buildBalancedAttributes(profile, tier, allAttributes);
    for (const item of attrValues) {
        await models_1.CharacterVampireAttribute.upsert({
            characterVampireId: vampireId,
            definitionAttributeId: item.id,
            value: item.value,
        });
    }
    const skillValues = buildBalancedSkills(profile, tier, allSkills);
    const existingSkills = await models_1.CharacterVampireSkill.findAll({
        where: { characterVampireId: vampireId },
    });
    const existingSkillSet = new Set(existingSkills.map((s) => s.definitionSkillId));
    for (const item of skillValues) {
        if (item.value === 0 && !existingSkillSet.has(item.id))
            continue;
        await models_1.CharacterVampireSkill.upsert({
            characterVampireId: vampireId,
            definitionSkillId: item.id,
            value: item.value,
        });
    }
    // Rebalanceia disciplinas (reduz antigas extra para 0 sem DELETE e define as 2-3 do clã)
    const clanDiscNames = CLAN_DISCIPLINES[clanName] ?? ['Presença', 'Ofuscação', 'Fortitude'];
    const tierLevels = tier >= 5
        ? [4, 4, 3]
        : tier === 4
            ? [4, 3, 2]
            : tier === 3
                ? [3, 2, 1]
                : tier === 2
                    ? [2, 1]
                    : [1];
    const targetDiscValues = new Map();
    clanDiscNames.slice(0, tierLevels.length).forEach((dName, idx) => {
        const dId = disciplineByName.get(dName);
        if (dId)
            targetDiscValues.set(dId, tierLevels[idx]);
    });
    const existingDiscs = await models_1.CharacterVampireDiscipline.findAll({
        where: { characterVampireId: vampireId },
    });
    for (const existing of existingDiscs) {
        const targetVal = targetDiscValues.get(existing.definitionDisciplineId) ?? 0;
        if (existing.value !== targetVal) {
            await existing.update({ value: targetVal });
        }
    }
    for (const [discId, val] of targetDiscValues.entries()) {
        await models_1.CharacterVampireDiscipline.upsert({
            characterVampireId: vampireId,
            definitionDisciplineId: discId,
            value: val,
        });
    }
}
async function main() {
    await models_1.sequelize.authenticate();
    console.log('Conectado ao MySQL. Carregando catálogos e bairros...');
    const popDir = resolvePopulationDir();
    // Carrega todos os catálogos canônicos
    const districts = await models_1.DefinitionLocation.findAll({ where: { level: 3 } });
    const districtByName = new Map(districts.map((d) => [d.name, d.id]));
    const clans = await models_1.DefinitionClan.findAll();
    const clanByName = new Map(clans.map((c) => [c.name, c.id]));
    const predators = await models_1.DefinitionPredator.findAll();
    const predatorByName = new Map(predators.map((p) => [p.name, p.id]));
    const resonances = await models_1.DefinitionResonance.findAll();
    const findResonanceId = (kw) => {
        if (!kw)
            return resonances[0]?.id ?? null;
        const found = resonances.find((r) => r.name.toLowerCase().includes(kw.toLowerCase()));
        return found?.id ?? resonances[0]?.id ?? null;
    };
    const bloodPotencies = await models_1.DefinitionBloodPotency.findAll();
    const bpByLevel = new Map(bloodPotencies.map((bp) => [bp.level, bp.id]));
    const allAttrs = (await models_1.DefinitionAttribute.findAll()).map((a) => ({ id: a.id, name: a.name }));
    const allSkills = (await models_1.DefinitionSkill.findAll()).map((s) => ({ id: s.id, name: s.name }));
    const disciplines = await models_1.DefinitionDiscipline.findAll();
    const disciplineByName = new Map(disciplines.map((d) => [d.name, d.id]));
    const creeds = await models_1.DefinitionHunterCreed.findAll();
    const creedBySlug = new Map(creeds.map((c) => [c.slug, c.id]));
    const edges = await models_1.DefinitionHunterEdge.findAll();
    const edgeBySlug = new Map(edges.map((e) => [e.slug, e.id]));
    const auspices = await models_1.DefinitionWerewolfAuspice.findAll();
    const auspiceBySlug = new Map(auspices.map((a) => [a.slug, a.id]));
    const tribes = await models_1.DefinitionWerewolfTribe.findAll();
    const tribeBySlug = new Map(tribes.map((t) => [t.slug, t.id]));
    const gifts = await models_1.DefinitionWerewolfGift.findAll();
    const giftBySlug = new Map(gifts.map((g) => [g.slug, g.id]));
    const traditions = await models_1.DefinitionMageTradition.findAll();
    const traditionBySlug = new Map(traditions.map((t) => [t.slug, t.id]));
    const spheres = await models_1.DefinitionMageSphere.findAll();
    const sphereBySlug = new Map(spheres.map((s) => [s.slug, s.id]));
    const loadedZones = ZONE_FILES.map((file) => JSON.parse(fs_1.default.readFileSync(path_1.default.join(popDir, file), 'utf8')));
    // Mapa unificado nome+espécie -> UUID gravado no banco (para Ghouls e WorldRelationships)
    const resolvedIdByKey = new Map();
    const summaryCounts = {
        VAMPIRE: { created: 0, updated: 0 },
        HUMAN: { created: 0, updated: 0 },
        HUNTER: { created: 0, updated: 0 },
        WEREWOLF: { created: 0, updated: 0 },
        MAGE: { created: 0, updated: 0 },
    };
    // PASSO 1: Processa Vampiros primeiro (necessário para domitorVampireId dos Carniçais)
    for (const zone of loadedZones) {
        for (const npc of zone.npcs) {
            if (npc.species !== 'VAMPIRE')
                continue;
            const locationId = districtByName.get(npc.districtName);
            if (!locationId) {
                throw new Error(`Bairro não encontrado para ${npc.name}: "${npc.districtName}"`);
            }
            const clanId = npc.clanName ? clanByName.get(npc.clanName) ?? null : null;
            if (!clanId) {
                throw new Error(`Clã não encontrado para ${npc.name}: "${npc.clanName}"`);
            }
            const predatorId = npc.predatorName ? predatorByName.get(npc.predatorName) ?? null : null;
            const tier = Math.max(1, Math.min(5, npc.threatTier));
            const gen = npc.generation ?? (tier >= 5 ? 6 : tier === 4 ? 7 : tier === 3 ? 9 : tier === 2 ? 10 : 12);
            const bpLevel = tier >= 5 ? 4 : tier === 4 ? 3 : tier === 3 ? 2 : 1;
            const bloodPotencyId = bpByLevel.get(bpLevel) ?? bpByLevel.get(1) ?? null;
            const healthMax = tier >= 5 ? 9 : tier === 4 ? 8 : tier === 3 ? 7 : tier === 2 ? 6 : 5;
            const willpowerMax = tier >= 5 ? 8 : tier === 4 ? 7 : tier === 3 ? 6 : tier === 2 ? 5 : 4;
            const expTotal = tier >= 5 ? 90 : tier === 4 ? 60 : tier === 3 ? 35 : tier === 2 ? 15 : 0;
            // Localiza primeiro por nome exato; se não achar e tiver legacyReplaceId, reaproveita o registro legado!
            let vampire = await models_1.CharacterVampire.findOne({ where: { name: npc.name, isNpc: true } });
            if (!vampire && npc.legacyReplaceId) {
                vampire = await models_1.CharacterVampire.findByPk(npc.legacyReplaceId);
            }
            const payload = {
                userId: SYSTEM_NPC_USER_ID,
                isNpc: true,
                clanId,
                predatorId,
                resonanceId: findResonanceId('sangu'),
                bloodPotencyId,
                name: npc.name,
                concept: `${npc.title} • ${npc.concept}`,
                chronicle: 'Nocturna: Fronteiras Ocultas',
                sire: npc.sire ?? null,
                generation: gen,
                hunger: 1,
                humanity: tier >= 4 ? 6 : 7,
                stains: 0,
                healthMax,
                healthDamageSuperficial: 0,
                healthDamageAggravated: 0,
                willpowerMax,
                willpowerDamageSuperficial: 0,
                willpowerDamageAggravated: 0,
                appearance: npc.appearance,
                distinguishingFeatures: `${npc.spot} | Papel: ${npc.roleTag}`,
                history: `${npc.history} [Local no bairro: ${npc.spot}]`,
                experienceTotal: expTotal,
                experienceSpent: expTotal,
                money: tier * 1500,
                isAwake: true,
                homeLocationId: locationId,
                currentLocationId: locationId,
                isRestingInHaven: true,
                status: 'ALIVE',
                threatTier: tier,
                isUnique: true,
            };
            if (vampire) {
                await vampire.update(payload);
                summaryCounts.VAMPIRE.updated += 1;
            }
            else {
                vampire = await models_1.CharacterVampire.create(payload);
                summaryCounts.VAMPIRE.created += 1;
            }
            await syncVampireStats(vampire.id, npc.clanName, npc.archetypeProfile, tier, allAttrs, allSkills, disciplineByName);
            resolvedIdByKey.set(`VAMPIRE:${npc.name}`, vampire.id);
        }
    }
    // PASSO 2: Humanos, Caçadores, Lobisomens e Magos
    for (const zone of loadedZones) {
        for (const npc of zone.npcs) {
            if (npc.species === 'VAMPIRE')
                continue;
            const locationId = districtByName.get(npc.districtName);
            if (!locationId) {
                throw new Error(`Bairro não encontrado para ${npc.name}: "${npc.districtName}"`);
            }
            const tier = Math.max(1, Math.min(5, npc.threatTier));
            const mergedTags = Array.from(new Set([...(npc.tags || []), npc.spot, npc.roleTag]));
            if (npc.species === 'HUMAN') {
                const healthMax = Math.min(7, 4 + Math.floor(tier / 2));
                const willpowerMax = Math.min(7, 3 + tier);
                const domitorId = npc.domitorName
                    ? resolvedIdByKey.get(`VAMPIRE:${npc.domitorName}`) ?? null
                    : null;
                let human = await models_1.CharacterHuman.findOne({ where: { name: npc.name, isNpc: true } });
                const payload = {
                    userId: null,
                    isNpc: true,
                    name: npc.name,
                    title: npc.title,
                    concept: npc.concept,
                    chronicle: 'Nocturna: Fronteiras Ocultas',
                    appearance: npc.appearance,
                    history: `${npc.history} [Local no bairro: ${npc.spot}]`,
                    healthMax,
                    healthDamageSuperficial: 0,
                    healthDamageAggravated: 0,
                    willpowerMax,
                    willpowerDamageSuperficial: 0,
                    willpowerDamageAggravated: 0,
                    experienceTotal: tier * 10,
                    experienceSpent: tier * 10,
                    money: (npc.wealthTier ?? 1) * 800,
                    homeLocationId: locationId,
                    currentLocationId: locationId,
                    activeSchedule: npc.activeSchedule,
                    status: 'ALIVE',
                    threatTier: tier,
                    isUnique: true,
                    tagsJson: mergedTags,
                    occupation: npc.occupation ?? null,
                    wealthTier: npc.wealthTier ?? 1,
                    resonanceId: findResonanceId(npc.resonanceKeyword),
                    resonanceIntensity: (tier >= 2 ? 'INTENSE' : 'FLEETING'),
                    supernaturalAwareness: npc.supernaturalAwareness ?? 'OBLIVIOUS',
                    isGhoul: Boolean(npc.isGhoul),
                    domitorVampireId: domitorId,
                };
                if (human) {
                    await human.update(payload);
                    summaryCounts.HUMAN.updated += 1;
                }
                else {
                    human = await models_1.CharacterHuman.create(payload);
                    summaryCounts.HUMAN.created += 1;
                }
                await syncEntityAttributesAndSkills('HUMAN', human.id, npc.archetypeProfile, tier, allAttrs, allSkills);
                resolvedIdByKey.set(`HUMAN:${npc.name}`, human.id);
            }
            else if (npc.species === 'HUNTER') {
                const creedId = npc.creedSlug ? creedBySlug.get(npc.creedSlug) ?? null : null;
                if (!creedId)
                    throw new Error(`Credo H5 não encontrado: "${npc.creedSlug}" (${npc.name})`);
                let hunter = await models_1.CharacterHunter.findOne({ where: { name: npc.name, isNpc: true } });
                const payload = {
                    userId: null,
                    isNpc: true,
                    name: npc.name,
                    title: npc.title,
                    concept: npc.concept,
                    chronicle: 'Nocturna: Fronteiras Ocultas',
                    appearance: npc.appearance,
                    history: `${npc.history} [Local no bairro: ${npc.spot}]`,
                    healthMax: 5 + Math.min(3, tier - 1),
                    healthDamageSuperficial: 0,
                    healthDamageAggravated: 0,
                    willpowerMax: 4 + Math.min(3, tier),
                    willpowerDamageSuperficial: 0,
                    willpowerDamageAggravated: 0,
                    experienceTotal: tier * 15,
                    experienceSpent: tier * 15,
                    money: tier * 650,
                    homeLocationId: locationId,
                    currentLocationId: locationId,
                    activeSchedule: npc.activeSchedule,
                    status: 'ALIVE',
                    threatTier: tier,
                    isUnique: true,
                    tagsJson: mergedTags,
                    creedId,
                    drive: npc.drive ?? 'OATH',
                    cellName: npc.cellName ?? null,
                    desperation: Math.min(4, tier),
                    danger: Math.min(4, tier),
                };
                if (hunter) {
                    await hunter.update(payload);
                    summaryCounts.HUNTER.updated += 1;
                }
                else {
                    hunter = await models_1.CharacterHunter.create(payload);
                    summaryCounts.HUNTER.created += 1;
                }
                for (const eSlug of npc.edgeSlugs ?? []) {
                    const edgeId = edgeBySlug.get(eSlug);
                    if (!edgeId)
                        throw new Error(`Edge H5 não encontrado: "${eSlug}" (${npc.name})`);
                    await models_1.CharacterHunterEdge.findOrCreate({
                        where: { characterHunterId: hunter.id, definitionHunterEdgeId: edgeId },
                        defaults: { characterHunterId: hunter.id, definitionHunterEdgeId: edgeId },
                    });
                }
                await syncEntityAttributesAndSkills('HUNTER', hunter.id, npc.archetypeProfile, tier, allAttrs, allSkills);
                resolvedIdByKey.set(`HUNTER:${npc.name}`, hunter.id);
            }
            else if (npc.species === 'WEREWOLF') {
                const auspiceId = npc.auspiceSlug ? auspiceBySlug.get(npc.auspiceSlug) ?? null : null;
                const tribeId = npc.tribeSlug ? tribeBySlug.get(npc.tribeSlug) ?? null : null;
                if (!auspiceId || !tribeId) {
                    throw new Error(`Auspício/Tribo W5 não encontrado para ${npc.name}: ${npc.auspiceSlug} / ${npc.tribeSlug}`);
                }
                let werewolf = await models_1.CharacterWerewolf.findOne({ where: { name: npc.name, isNpc: true } });
                const payload = {
                    userId: null,
                    isNpc: true,
                    name: npc.name,
                    title: npc.title,
                    concept: npc.concept,
                    chronicle: 'Nocturna: Fronteiras Ocultas',
                    appearance: npc.appearance,
                    history: `${npc.history} [Local no bairro: ${npc.spot}]`,
                    healthMax: 6 + Math.min(4, tier),
                    healthDamageSuperficial: 0,
                    healthDamageAggravated: 0,
                    willpowerMax: 4 + Math.min(4, tier),
                    willpowerDamageSuperficial: 0,
                    willpowerDamageAggravated: 0,
                    experienceTotal: tier * 20,
                    experienceSpent: tier * 20,
                    money: tier * 500,
                    homeLocationId: locationId,
                    currentLocationId: locationId,
                    activeSchedule: npc.activeSchedule,
                    status: 'ALIVE',
                    threatTier: tier,
                    isUnique: true,
                    tagsJson: mergedTags,
                    auspiceId,
                    tribeId,
                    packName: npc.packName ?? null,
                    rage: Math.min(4, Math.max(1, tier)),
                    renownGlory: npc.archetypeProfile === 'PHYSICAL' ? tier : Math.max(1, tier - 1),
                    renownHonor: npc.archetypeProfile === 'SOCIAL' ? tier : Math.max(1, tier - 1),
                    renownWisdom: npc.archetypeProfile === 'OCCULT' ? tier : Math.max(1, tier - 1),
                    harano: 0,
                    hauglosk: 0,
                    currentForm: 'HOMID',
                };
                if (werewolf) {
                    await werewolf.update(payload);
                    summaryCounts.WEREWOLF.updated += 1;
                }
                else {
                    werewolf = await models_1.CharacterWerewolf.create(payload);
                    summaryCounts.WEREWOLF.created += 1;
                }
                for (const gSlug of npc.giftSlugs ?? []) {
                    const giftId = giftBySlug.get(gSlug);
                    if (!giftId)
                        throw new Error(`Dom W5 não encontrado: "${gSlug}" (${npc.name})`);
                    await models_1.CharacterWerewolfGift.findOrCreate({
                        where: { characterWerewolfId: werewolf.id, definitionWerewolfGiftId: giftId },
                        defaults: { characterWerewolfId: werewolf.id, definitionWerewolfGiftId: giftId },
                    });
                }
                await syncEntityAttributesAndSkills('WEREWOLF', werewolf.id, npc.archetypeProfile, tier, allAttrs, allSkills);
                resolvedIdByKey.set(`WEREWOLF:${npc.name}`, werewolf.id);
            }
            else if (npc.species === 'MAGE') {
                const traditionId = npc.traditionSlug ? traditionBySlug.get(npc.traditionSlug) ?? null : null;
                if (!traditionId)
                    throw new Error(`Tradição M20 não encontrada: "${npc.traditionSlug}" (${npc.name})`);
                const areteVal = Math.max(1, Math.min(4, npc.arete ?? tier));
                let mage = await models_1.CharacterMage.findOne({ where: { name: npc.name, isNpc: true } });
                const payload = {
                    userId: null,
                    isNpc: true,
                    name: npc.name,
                    title: npc.title,
                    concept: npc.concept,
                    chronicle: 'Nocturna: Fronteiras Ocultas',
                    appearance: npc.appearance,
                    history: `${npc.history} [Local no bairro: ${npc.spot}]`,
                    healthMax: 5 + Math.min(2, Math.floor(tier / 2)),
                    healthDamageSuperficial: 0,
                    healthDamageAggravated: 0,
                    willpowerMax: 5 + Math.min(4, tier),
                    willpowerDamageSuperficial: 0,
                    willpowerDamageAggravated: 0,
                    experienceTotal: tier * 25,
                    experienceSpent: tier * 25,
                    money: tier * 1200,
                    homeLocationId: locationId,
                    currentLocationId: locationId,
                    activeSchedule: npc.activeSchedule,
                    status: 'ALIVE',
                    threatTier: tier,
                    isUnique: true,
                    tagsJson: mergedTags,
                    traditionId,
                    essence: npc.essence ?? 'QUESTING',
                    cabalName: npc.cabalName ?? null,
                    arete: areteVal,
                    quintessence: areteVal * 2,
                    paradox: 0,
                };
                if (mage) {
                    await mage.update(payload);
                    summaryCounts.MAGE.updated += 1;
                }
                else {
                    mage = await models_1.CharacterMage.create(payload);
                    summaryCounts.MAGE.created += 1;
                }
                for (const [sSlug, sVal] of Object.entries(npc.spheres ?? {})) {
                    const sphereId = sphereBySlug.get(sSlug);
                    if (!sphereId)
                        throw new Error(`Esfera M20 não encontrada: "${sSlug}" (${npc.name})`);
                    const existingSphere = await models_1.CharacterMageSphere.findOne({
                        where: { characterMageId: mage.id, definitionMageSphereId: sphereId },
                    });
                    if (existingSphere) {
                        if (existingSphere.value !== sVal)
                            await existingSphere.update({ value: sVal });
                    }
                    else {
                        await models_1.CharacterMageSphere.create({
                            characterMageId: mage.id,
                            definitionMageSphereId: sphereId,
                            value: sVal,
                        });
                    }
                }
                await syncEntityAttributesAndSkills('MAGE', mage.id, npc.archetypeProfile, tier, allAttrs, allSkills);
                resolvedIdByKey.set(`MAGE:${npc.name}`, mage.id);
            }
        }
    }
    // PASSO 3: Vínculos sociais (world_relationships) — 100% idempotente sem apagar vínculos existentes
    let relCreated = 0;
    let relUpdated = 0;
    for (const zone of loadedZones) {
        for (const rel of zone.relationships ?? []) {
            const sourceId = resolvedIdByKey.get(`${rel.sourceSpecies}:${rel.sourceName}`);
            const targetId = resolvedIdByKey.get(`${rel.targetSpecies}:${rel.targetName}`);
            if (!sourceId || !targetId) {
                console.warn(`Relação ignorada (ID não resolvido): ${rel.sourceName} -> ${rel.targetName}`);
                continue;
            }
            const existing = await models_1.WorldRelationship.findOne({
                where: {
                    sourceType: rel.sourceSpecies,
                    sourceId,
                    targetType: rel.targetSpecies,
                    targetId,
                    relationType: rel.relationType,
                },
            });
            if (existing) {
                await existing.update({
                    affinity: rel.affinity,
                    notesJson: { note: rel.note, zone: zone.zoneName },
                });
                relUpdated += 1;
            }
            else {
                await models_1.WorldRelationship.create({
                    sourceType: rel.sourceSpecies,
                    sourceId,
                    targetType: rel.targetSpecies,
                    targetId,
                    relationType: rel.relationType,
                    affinity: rel.affinity,
                    notesJson: { note: rel.note, zone: zone.zoneName },
                });
                relCreated += 1;
            }
        }
    }
    // Verifica se sobrou algum nome de teste antigo
    const leftoverTest = await models_1.CharacterVampire.count({
        where: {
            name: { [sequelize_1.Op.in]: ['Teste 001', 'ass', 'd', 'A novo teste', 'Senhro vampo', 'SPL'] },
        },
    });
    console.log('====================================================');
    console.log('SEED COMPLETO DE NOCTURNA CONCLUÍDO COM SUCESSO!');
    console.log('Resumo por espécie:', JSON.stringify(summaryCounts));
    console.log(`Relacionamentos: ${relCreated} criados, ${relUpdated} atualizados.`);
    console.log(`Nomes antigos de teste restantes em CharacterVampire: ${leftoverTest}`);
    console.log('====================================================');
    await models_1.sequelize.close();
}
main().catch(async (err) => {
    console.error('Erro fatal no seedFullCityPopulation:', err);
    try {
        await models_1.sequelize.close();
    }
    catch { }
    process.exit(1);
});
