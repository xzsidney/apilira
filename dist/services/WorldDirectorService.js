"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorldDirectorService = void 0;
exports.computeHeatDifficultyPenalty = computeHeatDifficultyPenalty;
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
const CharacterService_1 = require("./CharacterService");
const TAG_CATALOG = {
    PROCURADO_POLICIA: {
        label: 'Procurado pela Polícia',
        description: 'Autoridades locais emitiram alerta com seu perfil após incidente recente. Operações de rua sofrem +2 de dificuldade.',
        severity: 'HIGH',
        difficultyModifier: 2,
        blocksStreetOps: false,
        defaultDurationMinutes: 180,
    },
    QUEBRA_MASCARA: {
        label: 'Quebra de Máscara',
        description: 'Seu rastro sobrenatural chamou atenção da Corte e da Segunda Inquisição. Operações sofrem +3 de dificuldade.',
        severity: 'CRITICAL',
        difficultyModifier: 3,
        blocksStreetOps: false,
        defaultDurationMinutes: 240,
    },
    RASTRO_SANGUE: {
        label: 'Rastro de Sangue',
        description: 'Informantes e testemunhas notaram brutalidade excessiva na região (+1 de dificuldade em campo).',
        severity: 'MEDIUM',
        difficultyModifier: 1,
        blocksStreetOps: false,
        defaultDurationMinutes: 120,
    },
    FERIDO_GRAVE: {
        label: 'Ferido Grave',
        description: 'Ferimentos severos sofridos em operação enquanto procurado impedem novas incursões de rua até recuperação.',
        severity: 'HIGH',
        difficultyModifier: 2,
        blocksStreetOps: true,
        defaultDurationMinutes: 60,
    },
    DETIDO_DELEGACIA: {
        label: 'Detido / Sob Custódia',
        description: 'Interceptado por forças policiais durante fuga. Operações de rua bloqueadas temporariamente.',
        severity: 'CRITICAL',
        difficultyModifier: 3,
        blocksStreetOps: true,
        defaultDurationMinutes: 90,
    },
};
function pickRandomTemplate(templates, fallback) {
    if (Array.isArray(templates) && templates.length > 0) {
        const valid = templates.filter((t) => typeof t === 'string' && t.trim().length > 0);
        if (valid.length > 0) {
            return valid[Math.floor(Math.random() * valid.length)];
        }
    }
    return fallback;
}
function interpolateTemplate(template, vars) {
    return template
        .replace(/\{\{playerName\}\}/g, vars.playerName)
        .replace(/\{\{districtName\}\}/g, vars.districtName)
        .replace(/\{\{missionTitle\}\}/g, vars.missionTitle);
}
function computeHeatDifficultyPenalty(heatLevel) {
    if (!heatLevel || heatLevel <= 0)
        return 0;
    return Math.min(3, Math.ceil(Math.min(5, heatLevel) / 2));
}
class WorldDirectorService {
    /**
     * Expira tags vencidas de um personagem (ou globalmente se characterId omitido).
     */
    static async expireOverdueTags(characterId) {
        const where = {
            status: 'ACTIVE',
            expiresAt: { [sequelize_1.Op.lte]: new Date() },
        };
        if (characterId) {
            where.characterId = characterId;
        }
        const [affected] = await models_1.CharacterStatusTag.update({ status: 'EXPIRED' }, { where });
        return affected;
    }
    /**
     * Calcula o impacto ativo do bairro (heat_level) e das Tags do personagem na dificuldade.
     */
    static async getCharacterOperationalModifiers(characterId, districtId) {
        await this.expireOverdueTags(characterId);
        const activeTags = await models_1.CharacterStatusTag.findAll({
            where: {
                characterId,
                status: 'ACTIVE',
                [sequelize_1.Op.or]: [{ expiresAt: null }, { expiresAt: { [sequelize_1.Op.gt]: new Date() } }],
            },
            order: [['createdAt', 'DESC']],
        });
        let districtHeatLevel = 0;
        let districtScarcity = 0;
        if (districtId) {
            const state = await models_1.WorldDistrictState.findOne({ where: { districtId } });
            if (state) {
                districtHeatLevel = Math.max(0, Math.min(5, state.heatLevel || 0));
                districtScarcity = Math.max(0, Math.min(3, state.scarcity || 0));
            }
        }
        const districtHeatPenalty = computeHeatDifficultyPenalty(districtHeatLevel);
        const tagPenalty = Math.min(4, activeTags.reduce((sum, tag) => sum + (tag.difficultyModifier || 0), 0));
        const blocksStreetOps = activeTags.some((tag) => Boolean(tag.blocksStreetOps));
        return {
            districtHeatLevel,
            districtScarcity,
            districtHeatPenalty,
            tagPenalty,
            totalDifficultyModifier: Math.min(5, districtHeatPenalty + tagPenalty),
            blocksStreetOps,
            activeTags,
        };
    }
    /**
     * Aplica Tag ao personagem de forma segura (renova se já existir ativa com mesmo código).
     */
    static async applyCharacterTag(params) {
        const meta = TAG_CATALOG[params.tagCode] || {
            label: params.tagCode.replace(/_/g, ' '),
            description: 'Marca operacional registrada pelo Diretor de Mundo.',
            severity: 'MEDIUM',
            difficultyModifier: 1,
            blocksStreetOps: false,
            defaultDurationMinutes: 120,
        };
        const duration = params.durationMinutes ?? meta.defaultDurationMinutes;
        const expiresAt = duration && duration > 0 ? new Date(Date.now() + duration * 60_000) : null;
        const existing = await models_1.CharacterStatusTag.findOne({
            where: {
                characterId: params.characterId,
                tagCode: params.tagCode,
                status: 'ACTIVE',
            },
        });
        if (existing) {
            existing.expiresAt = expiresAt;
            if (params.districtId)
                existing.districtId = params.districtId;
            if (params.sourceNewsId)
                existing.sourceNewsId = params.sourceNewsId;
            if (params.cleanupMissionId)
                existing.cleanupMissionId = params.cleanupMissionId;
            await existing.save();
            return existing;
        }
        return models_1.CharacterStatusTag.create({
            characterId: params.characterId,
            tagCode: params.tagCode,
            label: meta.label,
            description: meta.description,
            severity: meta.severity,
            blocksStreetOps: meta.blocksStreetOps,
            difficultyModifier: meta.difficultyModifier,
            districtId: params.districtId ?? null,
            sourceNewsId: params.sourceNewsId ?? null,
            cleanupMissionId: params.cleanupMissionId ?? null,
            status: 'ACTIVE',
            expiresAt,
        });
    }
    /**
     * Processa um evento de jogo de forma determinística, idempotente e com cooldown anti-spam.
     */
    static async processEvent(payload) {
        const result = {
            processed: false,
            newsCreated: 0,
            newsGrouped: 0,
            tagsApplied: [],
            heatDeltaApplied: 0,
        };
        // 1. Idempotência por chave única
        if (payload.idempotencyKey) {
            const alreadyProcessed = await models_1.WorldNewsFeed.findOne({
                where: {
                    idempotencyKey: {
                        [sequelize_1.Op.or]: [payload.idempotencyKey, { [sequelize_1.Op.like]: `${payload.idempotencyKey}:%` }],
                    },
                },
                attributes: ['id'],
            });
            if (alreadyProcessed) {
                return { ...result, skippedReason: 'IDEMPOTENT_DUPLICATE' };
            }
        }
        // 2. Buscar regras ativas compatíveis com o evento
        const candidateRules = await models_1.WorldDirectorRule.findAll({
            where: {
                isActive: true,
                triggerEvent: payload.triggerEvent,
            },
        });
        const matchedRules = candidateRules.filter((rule) => {
            if (rule.targetMissionId && rule.targetMissionId !== payload.missionId)
                return false;
            if (rule.targetDistrictId && rule.targetDistrictId !== payload.districtId)
                return false;
            return true;
        });
        if (matchedRules.length === 0) {
            return { ...result, processed: true };
        }
        // Resolver nomes para interpolação (sem jamais citar hora virtual do jogador)
        let playerName = payload.characterName || '';
        if (!playerName && payload.characterId) {
            const char = await models_1.CharacterVampire.findByPk(payload.characterId, { attributes: ['name'] });
            playerName = char?.name || 'Membro não identificado';
        }
        let districtName = payload.districtName || '';
        if (!districtName && payload.districtId) {
            const loc = await models_1.DefinitionLocation.findByPk(payload.districtId, { attributes: ['name'] });
            districtName = loc?.name || 'Nocturna';
        }
        const vars = {
            playerName: playerName || 'Suspeito não identificado',
            districtName: districtName || 'Nocturna',
            missionTitle: payload.missionTitle || 'Operação Urbana',
        };
        for (let i = 0; i < matchedRules.length; i++) {
            const rule = matchedRules[i];
            let newsIdForTag = null;
            // A) Atualizar estado territorial do bairro (com teto 0..5)
            if (payload.districtId && rule.heatDelta !== 0) {
                const [districtState] = await models_1.WorldDistrictState.findOrCreate({
                    where: { districtId: payload.districtId },
                    defaults: {
                        districtId: payload.districtId,
                        heatLevel: 0,
                        scarcity: 0,
                    },
                });
                const nextHeat = Math.max(0, Math.min(5, (districtState.heatLevel || 0) + rule.heatDelta));
                const deltaApplied = nextHeat - (districtState.heatLevel || 0);
                districtState.heatLevel = nextHeat;
                districtState.lastIncidentAt = new Date();
                await districtState.save();
                result.heatDeltaApplied += deltaApplied;
            }
            // B) Mídia com cooldown anti-spam por (rule_id + district_id)
            const cooldownMins = Math.max(0, rule.cooldownMinutes || 0);
            const cooldownThreshold = new Date(Date.now() - cooldownMins * 60_000);
            const recentNews = cooldownMins > 0
                ? await models_1.WorldNewsFeed.findOne({
                    where: {
                        ruleId: rule.id,
                        districtId: payload.districtId ?? null,
                        createdAt: { [sequelize_1.Op.gte]: cooldownThreshold },
                    },
                    order: [['createdAt', 'DESC']],
                })
                : null;
            if (recentNews) {
                recentNews.incidentCount = (recentNews.incidentCount || 1) + 1;
                await recentNews.save();
                newsIdForTag = recentNews.id;
                result.newsGrouped += 1;
            }
            else {
                const rawHeadline = pickRandomTemplate(rule.headlineTemplates, `Ocorrência registrada em ${vars.districtName}`);
                const rawBody = pickRandomTemplate(rule.bodyTemplates, `Movimentação incomum registrada em ${vars.districtName} agora há pouco.`);
                const uniqueKey = payload.idempotencyKey
                    ? matchedRules.length === 1
                        ? payload.idempotencyKey
                        : `${payload.idempotencyKey}:${rule.id}`
                    : null;
                try {
                    const createdNews = await models_1.WorldNewsFeed.create({
                        channel: rule.channel,
                        headline: interpolateTemplate(rawHeadline, vars),
                        body: interpolateTemplate(rawBody, vars),
                        severity: rule.severity,
                        districtId: payload.districtId ?? null,
                        relatedCharacterId: payload.characterId || null,
                        sourceType: 'AUTO_DIRECTOR',
                        ruleId: rule.id,
                        incidentCount: 1,
                        idempotencyKey: uniqueKey,
                        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                    });
                    newsIdForTag = createdNews.id;
                    result.newsCreated += 1;
                }
                catch (err) {
                    // Se colidiu por idempotency_key concorrente, aborta duplicação silenciosamente
                    if (err?.name === 'SequelizeUniqueConstraintError') {
                        return { ...result, skippedReason: 'CONCURRENT_IDEMPOTENT_DUPLICATE' };
                    }
                    throw err;
                }
            }
            // C) Aplicar Tag pessoal ao personagem culpado (independente do cooldown da mídia)
            if (rule.applyTagCode && payload.characterId) {
                await this.applyCharacterTag({
                    characterId: payload.characterId,
                    tagCode: rule.applyTagCode,
                    durationMinutes: rule.tagDurationMinutes,
                    districtId: payload.districtId ?? null,
                    sourceNewsId: newsIdForTag,
                    cleanupMissionId: rule.unlockCleanupMissionId ?? null,
                });
                result.tagsApplied.push(rule.applyTagCode);
            }
        }
        result.processed = true;
        return result;
    }
    /**
     * Punição adicional caso o jogador falhe em operação já estando PROCURADO ou com QUEBRA_MASCARA.
     */
    static async applyWantedRecklessnessPenalty(characterId, districtId) {
        const activeWanted = await models_1.CharacterStatusTag.findOne({
            where: {
                characterId,
                status: 'ACTIVE',
                tagCode: { [sequelize_1.Op.in]: ['PROCURADO_POLICIA', 'QUEBRA_MASCARA'] },
                [sequelize_1.Op.or]: [{ expiresAt: null }, { expiresAt: { [sequelize_1.Op.gt]: new Date() } }],
            },
        });
        if (!activeWanted)
            return null;
        await CharacterService_1.CharacterService.applyImpact(characterId, {
            healthDamageSuperficial: 1,
        });
        await this.applyCharacterTag({
            characterId,
            tagCode: 'FERIDO_GRAVE',
            durationMinutes: 60,
            districtId: districtId ?? null,
        });
        return '🚨 Por operar estando PROCURADO e falhar, você sofreu 1 de dano à Vitalidade e recebeu a marca FERIDO GRAVE (operações de rua bloqueadas por 60 min).';
    }
    /**
     * Remove/limpa Tags ativas do personagem (ex.: após missão de limpeza ou suborno em Crônica).
     */
    static async clearCharacterTags(characterId, tagCodes) {
        const where = {
            characterId,
            status: 'ACTIVE',
        };
        if (tagCodes && tagCodes.length > 0) {
            where.tagCode = { [sequelize_1.Op.in]: tagCodes };
        }
        const [affected] = await models_1.CharacterStatusTag.update({ status: 'CLEARED' }, { where });
        return affected;
    }
    /**
     * Resolve o status de um NPC entre as 5 espécies (para Rota A ALIVE / Rota B DEAD).
     */
    static async getNpcStatus(npcId, species) {
        const candidates = [
            { type: 'HUMAN', model: models_1.CharacterHuman },
            { type: 'VAMPIRE', model: models_1.CharacterVampire },
            { type: 'HUNTER', model: models_1.CharacterHunter },
            { type: 'WEREWOLF', model: models_1.CharacterWerewolf },
            { type: 'MAGE', model: models_1.CharacterMage },
        ];
        const ordered = species
            ? candidates.filter((c) => c.type === species.toUpperCase())
            : candidates;
        for (const c of ordered) {
            const found = await c.model.findByPk(npcId, {
                attributes: ['id', 'name', 'status', 'isProtected'],
            });
            if (found) {
                return {
                    exists: true,
                    status: String(found.status || 'ALIVE'),
                    isProtected: Boolean(found.isProtected),
                    name: String(found.name || 'Desconhecido'),
                    species: c.type,
                };
            }
        }
        return null;
    }
    /**
     * Soft-Death de NPC comum + Efeito Borboleta via world_relationships.
     * NPCs com isProtected = true nunca morrem: fogem feridos e acionam retaliação.
     */
    static async applySoftDeath(params) {
        const butterflyNotes = [];
        if (params.idempotencyKey) {
            const existingNews = await models_1.WorldNewsFeed.findOne({
                where: { idempotencyKey: params.idempotencyKey },
                attributes: ['id'],
            });
            if (existingNews) {
                return { applied: false, protectedFled: false, butterflyTriggered: false, butterflyNotes };
            }
        }
        const modelMap = {
            HUMAN: models_1.CharacterHuman,
            VAMPIRE: models_1.CharacterVampire,
            HUNTER: models_1.CharacterHunter,
            WEREWOLF: models_1.CharacterWerewolf,
            MAGE: models_1.CharacterMage,
        };
        let targetNpc = null;
        let targetSpecies = (params.species || 'HUMAN');
        if (params.npcId) {
            const speciesOrder = params.species
                ? [params.species]
                : ['HUMAN', 'VAMPIRE', 'HUNTER', 'WEREWOLF', 'MAGE'];
            for (const sp of speciesOrder) {
                const found = await modelMap[sp].findByPk(params.npcId);
                if (found) {
                    targetNpc = found;
                    targetSpecies = sp;
                    break;
                }
            }
        }
        else {
            // Sorteia 1 mortal comum vivo não-protegido (preferencialmente no bairro do incidente)
            const whereBase = { isNpc: true, isProtected: false, status: 'ALIVE' };
            if (params.districtId) {
                targetNpc = await models_1.CharacterHuman.findOne({
                    where: { ...whereBase, currentLocationId: params.districtId },
                    order: [models_1.CharacterHuman.sequelize.random()],
                });
            }
            if (!targetNpc) {
                targetNpc = await models_1.CharacterHuman.findOne({
                    where: whereBase,
                    order: [models_1.CharacterHuman.sequelize.random()],
                });
            }
            targetSpecies = 'HUMAN';
        }
        if (!targetNpc || targetNpc.status === 'DEAD') {
            return { applied: false, protectedFled: false, butterflyTriggered: false, butterflyNotes };
        }
        const effectiveDistrictId = params.districtId || targetNpc.currentLocationId || null;
        let districtName = 'Nocturna';
        if (effectiveDistrictId) {
            const loc = await models_1.DefinitionLocation.findByPk(effectiveDistrictId, { attributes: ['name'] });
            if (loc?.name)
                districtName = loc.name;
        }
        // Proteção canônica: chefes/NPCs protegidos não morrem por ação solo
        if (targetNpc.isProtected) {
            targetNpc.status = 'INJURED';
            await targetNpc.save();
            await models_1.WorldNewsFeed.create({
                channel: 'SCHRECKNET',
                headline: `${targetNpc.name} escapou ferido(a) de emboscada em ${districtName}`,
                body: `Fontes da Corte confirmam que ${targetNpc.name} sobreviveu a um ataque violento e recuou para local seguro. Retaliações são esperadas.`,
                severity: 'WARNING',
                districtId: effectiveDistrictId,
                relatedCharacterId: params.killerCharacterId,
                relatedNpcSpecies: targetSpecies,
                relatedNpcId: targetNpc.id,
                sourceType: 'AUTO_DIRECTOR',
                incidentCount: 1,
                idempotencyKey: params.idempotencyKey || null,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            });
            return {
                applied: false,
                protectedFled: true,
                npcName: targetNpc.name,
                npcSpecies: targetSpecies,
                butterflyTriggered: false,
                butterflyNotes: [`🛡️ ${targetNpc.name} é figura protegida e escapou ferido(a) do confronto.`],
            };
        }
        // Soft-Death (nunca DELETE)
        targetNpc.status = 'DEAD';
        targetNpc.killedByCharacterId = params.killerCharacterId;
        targetNpc.diedAt = new Date();
        targetNpc.deathDistrictId = effectiveDistrictId;
        targetNpc.deathCause = params.deathCause;
        await targetNpc.save();
        await models_1.WorldNewsFeed.create({
            channel: 'GAZETA',
            headline: `Corpo encontrado em ${districtName}: ${targetNpc.name} é vítima de violência`,
            body: `Autoridades isolaram a cena em ${districtName} agora há pouco após o falecimento de ${targetNpc.name}. Causa preliminar: ${params.deathCause}.`,
            severity: 'WARNING',
            districtId: effectiveDistrictId,
            relatedCharacterId: params.killerCharacterId,
            relatedNpcSpecies: targetSpecies,
            relatedNpcId: targetNpc.id,
            sourceType: 'AUTO_DIRECTOR',
            incidentCount: 1,
            idempotencyKey: params.idempotencyKey || null,
            expiresAt: new Date(Date.now() + 36 * 60 * 60 * 1000),
        });
        // Efeito Borboleta: consultar world_relationships
        const relations = await models_1.WorldRelationship.findAll({
            where: {
                [sequelize_1.Op.or]: [
                    { sourceType: targetSpecies, sourceId: targetNpc.id },
                    { targetType: targetSpecies, targetId: targetNpc.id },
                ],
            },
        });
        let butterflyTriggered = false;
        const retaliatoryTypes = new Set(['ALLY', 'FAMILY', 'CELL', 'PACKMATE', 'SIRE', 'DOMITOR', 'CONTACT']);
        for (const rel of relations) {
            if (!retaliatoryTypes.has(rel.relationType))
                continue;
            const isSourceVictim = rel.sourceType === targetSpecies && rel.sourceId === targetNpc.id;
            const allyType = isSourceVictim ? rel.targetType : rel.sourceType;
            const allyId = isSourceVictim ? rel.targetId : rel.sourceId;
            const allyModel = modelMap[allyType];
            if (!allyModel)
                continue;
            const ally = await allyModel.findByPk(allyId);
            if (!ally || !ally.isNpc || ally.status === 'DEAD')
                continue;
            if (allyType !== 'VAMPIRE') {
                const currentTags = Array.isArray(ally.tagsJson) ? ally.tagsJson : [];
                if (!currentTags.includes('VINGANCA_ATIVA')) {
                    ally.tagsJson = [...currentTags, 'VINGANCA_ATIVA'];
                    await ally.save();
                }
            }
            if (effectiveDistrictId) {
                const [dState] = await models_1.WorldDistrictState.findOrCreate({
                    where: { districtId: effectiveDistrictId },
                    defaults: { districtId: effectiveDistrictId, heatLevel: 0, scarcity: 0 },
                });
                dState.heatLevel = Math.min(5, (dState.heatLevel || 0) + 1);
                dState.lastIncidentAt = new Date();
                await dState.save();
            }
            await models_1.WorldNewsFeed.create({
                channel: 'SCHRECKNET',
                headline: `Alerta de Retaliação: ${ally.name} busca vingança por ${targetNpc.name}`,
                body: `Vínculos próximos a ${targetNpc.name} detectaram sua morte em ${districtName}. ${ally.name} entrou em estado de VINGANÇA ATIVA e elevou a vigilância na região.`,
                severity: 'CRITICAL',
                districtId: effectiveDistrictId,
                relatedCharacterId: params.killerCharacterId,
                relatedNpcSpecies: allyType,
                relatedNpcId: ally.id,
                sourceType: 'AUTO_DIRECTOR',
                incidentCount: 1,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            });
            butterflyTriggered = true;
            butterflyNotes.push(`🦋 Efeito Borboleta: ${ally.name} (${allyType}) entrou em VINGANÇA ATIVA pela morte de ${targetNpc.name}!`);
        }
        return {
            applied: true,
            protectedFled: false,
            npcName: targetNpc.name,
            npcSpecies: targetSpecies,
            butterflyTriggered,
            butterflyNotes,
        };
    }
    /**
     * Rotina leve de manutenção (5%): expira tags vencidas, reduz heat_level antigo e repõe mortais comuns.
     */
    static async runMaintenance() {
        const expiredTags = await this.expireOverdueTags();
        // Esfria bairros sem incidentes nas últimas 2 horas reais
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
        const hotDistricts = await models_1.WorldDistrictState.findAll({
            where: {
                [sequelize_1.Op.and]: [
                    { [sequelize_1.Op.or]: [{ heatLevel: { [sequelize_1.Op.gt]: 0 } }, { scarcity: { [sequelize_1.Op.gt]: 0 } }] },
                    { [sequelize_1.Op.or]: [{ lastIncidentAt: null }, { lastIncidentAt: { [sequelize_1.Op.lte]: twoHoursAgo } }] },
                ],
            },
        });
        let cooledDistricts = 0;
        for (const d of hotDistricts) {
            d.heatLevel = Math.max(0, (d.heatLevel || 0) - 1);
            if ((d.scarcity || 0) > 0) {
                d.scarcity = Math.max(0, d.scarcity - 1);
            }
            await d.save();
            cooledDistricts++;
        }
        // Reposição automática de mortais comuns (isProtected = false) abaixo da cota mínima (2 por bairro)
        let repopulatedMortals = 0;
        const districts = await models_1.DefinitionLocation.findAll({
            where: { level: 3 },
            attributes: ['id', 'name'],
        });
        const aliveHumans = await models_1.CharacterHuman.findAll({
            where: { isNpc: true, status: 'ALIVE' },
            attributes: ['id', 'currentLocationId'],
        });
        const countsByDistrict = new Map();
        for (const h of aliveHumans) {
            if (h.currentLocationId) {
                countsByDistrict.set(h.currentLocationId, (countsByDistrict.get(h.currentLocationId) || 0) + 1);
            }
        }
        const occupations = ['Morador Local', 'Comerciante Noturno', 'Motorista de Aplicativo', 'Atendente 24h', 'Segurança Privado'];
        for (const dist of districts) {
            if (repopulatedMortals >= 10)
                break;
            const count = countsByDistrict.get(dist.id) || 0;
            if (count < 2) {
                const occ = occupations[Math.floor(Math.random() * occupations.length)];
                await models_1.CharacterHuman.create({
                    isNpc: true,
                    name: `${occ} de ${dist.name}`,
                    occupation: occ,
                    concept: 'Cidadão comum de Nocturna',
                    homeLocationId: dist.id,
                    currentLocationId: dist.id,
                    activeSchedule: 'BOTH',
                    status: 'ALIVE',
                    threatTier: 1,
                    isUnique: false,
                    isProtected: false,
                });
                repopulatedMortals++;
            }
        }
        return { expiredTags, cooledDistricts, repopulatedMortals };
    }
}
exports.WorldDirectorService = WorldDirectorService;
