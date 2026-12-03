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
     * Rotina leve de manutenção (5%): expira tags vencidas e reduz heat_level antigo.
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
        return { expiredTags, cooledDistricts };
    }
}
exports.WorldDirectorService = WorldDirectorService;
