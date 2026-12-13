"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NightCycleService = exports.NightCycleError = void 0;
const models_1 = require("../models");
const transitMatrix_1 = require("./transitMatrix");
class NightCycleError extends Error {
    statusCode;
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'NightCycleError';
    }
}
exports.NightCycleError = NightCycleError;
function extractHavenRetainers(haven) {
    if (!haven || haven.attributes == null)
        return [];
    let rawAttrs = haven.attributes;
    if (typeof rawAttrs === 'string') {
        try {
            rawAttrs = JSON.parse(rawAttrs);
        }
        catch {
            return [];
        }
    }
    if (!rawAttrs || !Array.isArray(rawAttrs.retainers))
        return [];
    return rawAttrs.retainers.filter((item) => typeof item === 'string');
}
class NightCycleService {
    /**
     * Converte minutos gastos na noite (0 = 20:00, 600 = 06:00) para string de hora formatada "HH:mm".
     */
    static formatNightHour(minutesSpent) {
        if (minutesSpent >= 600)
            return '06:00';
        const startHour = 20; // 20:00
        const totalMinutes = (startHour * 60) + Math.max(0, minutesSpent);
        const hour = Math.floor((totalMinutes / 60) % 24);
        const min = totalMinutes % 60;
        return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    }
    /**
     * Converte a duração de uma missão em minutos de jogo (Noite de Nocturna).
     * Dificuldade 1-3 (1 min real) -> 60 min de jogo (1 hora)
     * Dificuldade 4-5 (3 min real) -> 120 min de jogo (2 horas)
     * Dificuldade 6 (5 min real) -> 180 min de jogo (3 horas)
     * Dificuldade 7-9 (10 min real) -> 300 min de jogo (5 horas)
     * Dificuldade 10 (30 min real) -> 480 min de jogo (8 horas)
     */
    static getMissionInGameMinutes(baseDifficulty, durationMinutesReal) {
        if (baseDifficulty <= 3)
            return 60;
        if (baseDifficulty <= 5)
            return 120;
        if (baseDifficulty === 6)
            return 180;
        if (baseDifficulty <= 9)
            return 300;
        return 600; // Dificuldade 10: 600 min (10 horas completas, atingindo 06:00 e disparando o Amanhecer/Alerta Solar)
    }
    /**
     * Calcula o tempo de deslocamento, distância viária e os 5 modais de transporte entre dois bairros.
     */
    static async calculateTransit(fromLocationId, toLocationId, characterId) {
        let currentNightMinutes = 0;
        let hasDriverRetainer = false;
        let resolvedFromId = fromLocationId;
        if (characterId) {
            const [character, haven] = await Promise.all([
                models_1.CharacterVampire.findByPk(characterId),
                models_1.CharacterHaven.findOne({ where: { characterId } })
            ]);
            if (character) {
                currentNightMinutes = character.nightMinutesSpent || 0;
                if (!resolvedFromId && character.currentLocationId) {
                    resolvedFromId = character.currentLocationId;
                }
            }
            const retainers = extractHavenRetainers(haven);
            hasDriverRetainer = retainers.includes('ret_driver');
        }
        const currentHourFormatted = this.formatNightHour(currentNightMinutes);
        const buildEnriched = (fromLocationName, toLocationName, transitMinutesInGame, isSameDistrict, isSameZone) => {
            const distanceKm = (0, transitMatrix_1.calculateRoadDistanceKm)(fromLocationName, toLocationName, isSameDistrict, isSameZone);
            const modes = (0, transitMatrix_1.computeTransitModes)(distanceKm, currentNightMinutes, hasDriverRetainer);
            const recommendedModeId = distanceKm < 2.2 ? 'walk' : 'transit';
            return {
                fromLocationName,
                toLocationName,
                transitMinutesInGame,
                isSameDistrict,
                isSameZone,
                distanceKm,
                currentNightMinutes,
                currentHourFormatted,
                modes,
                recommendedModeId
            };
        };
        if (!toLocationId) {
            return buildEnriched('Desconhecido', 'Desconhecido', 10, true, true);
        }
        if (!resolvedFromId || resolvedFromId === toLocationId) {
            const loc = await models_1.DefinitionLocation.findByPk(toLocationId);
            const name = loc?.name || 'Local de Destino';
            return buildEnriched(loc?.name || 'Local Atual', name, 10, true, true);
        }
        const [fromLoc, toLoc] = await Promise.all([
            models_1.DefinitionLocation.findByPk(resolvedFromId),
            models_1.DefinitionLocation.findByPk(toLocationId)
        ]);
        if (!fromLoc || !toLoc) {
            return buildEnriched(fromLoc?.name || 'Local de Partida', toLoc?.name || 'Local de Destino', 20, false, false);
        }
        if (fromLoc.id === toLoc.id) {
            return buildEnriched(fromLoc.name, toLoc.name, 10, true, true);
        }
        if (fromLoc.parentId && toLoc.parentId && fromLoc.parentId === toLoc.parentId) {
            return buildEnriched(fromLoc.name, toLoc.name, 20, false, true);
        }
        return buildEnriched(fromLoc.name, toLoc.name, 40, false, false);
    }
    /**
     * Executa viagem ponto A -> ponto B com autoridade de servidor (tempo, distância, saldo e Motorista Ghoul).
     */
    static async executeTravel(characterId, toLocationId, modeId) {
        if (!(0, transitMatrix_1.isValidTransitModeId)(modeId)) {
            throw new NightCycleError(400, 'Meio de transporte inválido.');
        }
        const travelOutcome = await models_1.sequelize.transaction(async (t) => {
            const [character, targetLocation] = await Promise.all([
                models_1.CharacterVampire.findByPk(characterId, { transaction: t, lock: t.LOCK.UPDATE }),
                models_1.DefinitionLocation.findByPk(toLocationId, { transaction: t })
            ]);
            if (!character) {
                throw new NightCycleError(404, 'Personagem não encontrado.');
            }
            if (!targetLocation || targetLocation.level !== 3) {
                throw new NightCycleError(404, 'Bairro de destino não encontrado.');
            }
            if ((character.nightMinutesSpent || 0) >= 600) {
                if (!character.isRestingInHaven) {
                    throw new NightCycleError(400, 'O Sol já raiou em Nocturna (06:00)! Use um Abrigo Temporário ou o Retorno de Emergência ao Refúgio.');
                }
                throw new NightCycleError(400, 'Ainda é dia em Nocturna (06:00). Desperte para uma Nova Noite antes de sair às ruas.');
            }
            const activeMission = await models_1.CharacterActiveMission.findOne({
                where: { characterId, status: 'IN_PROGRESS' },
                transaction: t
            });
            if (activeMission) {
                throw new NightCycleError(400, 'Você possui uma operação em andamento. Conclua ou cancele a operação antes de se deslocar.');
            }
            const totalHealthDmg = (character.healthDamageSuperficial || 0) + (character.healthDamageAggravated || 0);
            if (totalHealthDmg >= (character.healthMax || 4)) {
                throw new NightCycleError(403, 'Você está gravemente ferido (Vitalidade esgotada) e não pode andar pela cidade. Retorne ao Refúgio para se curar ou procure um médico.');
            }
            const transit = await this.calculateTransit(character.currentLocationId || null, toLocationId, characterId);
            const modes = transit.modes || [];
            const selectedMode = modes.find((m) => m.id === modeId);
            if (!selectedMode) {
                throw new NightCycleError(400, 'Modal de transporte indisponível para esta rota.');
            }
            if (!selectedMode.unlocked) {
                throw new NightCycleError(403, selectedMode.lockedReason || 'Meio de transporte bloqueado para este personagem.');
            }
            const currentMoney = character.money || 0;
            if (currentMoney < selectedMode.cost) {
                throw new NightCycleError(400, `Saldo insuficiente para viajar de ${selectedMode.label} (necessário R$ ${selectedMode.cost}, saldo R$ ${currentMoney}).`);
            }
            const distanceKm = transit.distanceKm ?? 0;
            if (!transit.isSameDistrict) {
                character.money = Math.max(0, currentMoney - selectedMode.cost);
                character.nightMinutesSpent = (character.nightMinutesSpent || 0) + selectedMode.minutes;
                character.currentLocationId = toLocationId;
                character.isRestingInHaven = false;
                character.emergencyHavenType = 'NONE';
                await character.save({ transaction: t });
            }
            else if (!character.currentLocationId) {
                character.currentLocationId = toLocationId;
                character.isRestingInHaven = false;
                await character.save({ transaction: t });
            }
            const isSunHazardTriggered = (character.nightMinutesSpent || 0) >= 600 && !character.isRestingInHaven;
            return {
                transit,
                targetLocationName: targetLocation.name,
                selectedMode,
                distanceKm,
                isSunHazardTriggered,
                characterMoney: character.money,
            };
        });
        const nightStatus = await this.getNightStatus(characterId);
        const { transit, targetLocationName, selectedMode, distanceKm, isSunHazardTriggered, characterMoney } = travelOutcome;
        const message = transit.isSameDistrict
            ? `Você já se encontra em ${targetLocationName}.`
            : `Deslocamento concluído até ${targetLocationName} (${selectedMode.label}, +${selectedMode.minutes} min${selectedMode.cost > 0 ? `, -R$ ${selectedMode.cost}` : ''}).`;
        return {
            success: true,
            message,
            travel: {
                fromLocationName: transit.fromLocationName,
                toLocationName: targetLocationName,
                distanceKm,
                modeId: selectedMode.id,
                modeLabel: selectedMode.label,
                minutesSpent: transit.isSameDistrict ? 0 : selectedMode.minutes,
                costSpent: transit.isSameDistrict ? 0 : selectedMode.cost,
                arrivalHourFormatted: nightStatus.currentHourFormatted,
                isSunHazardTriggered
            },
            nightStatus,
            characterMoney
        };
    }
    /**
     * Obtém o status completo da noite e localização do personagem.
     */
    static async getNightStatus(characterId) {
        const character = await models_1.CharacterVampire.findByPk(characterId);
        if (!character)
            throw new Error('Personagem não encontrado');
        let havenLocation = null;
        const haven = await models_1.CharacterHaven.findOne({ where: { characterId } });
        if (haven) {
            havenLocation = await models_1.DefinitionLocation.findByPk(haven.locationId);
        }
        if (!character.currentLocationId && havenLocation) {
            character.currentLocationId = havenLocation.id;
            character.isRestingInHaven = true;
            await character.save();
        }
        const currentLoc = character.currentLocationId ? await models_1.DefinitionLocation.findByPk(character.currentLocationId) : null;
        const minutesSpent = character.nightMinutesSpent || 0;
        const isDaytime = minutesSpent >= 600; // 600 min = 10 horas úteis (06:00 da manhã)
        const hoursRemaining = Math.max(0, (600 - minutesSpent) / 60);
        const isSunHazardActive = isDaytime && !character.isRestingInHaven;
        return {
            nightMinutesSpent: minutesSpent,
            currentHourFormatted: this.formatNightHour(minutesSpent),
            hoursRemaining: Number(hoursRemaining.toFixed(1)),
            isDaytime,
            isRestingInHaven: character.isRestingInHaven,
            emergencyHavenType: character.emergencyHavenType || 'NONE',
            isSunHazardActive,
            currentLocation: currentLoc ? { id: currentLoc.id, name: currentLoc.name } : null,
            havenLocation: havenLocation ? { id: havenLocation.id, name: havenLocation.name } : null
        };
    }
    /**
     * Retorna o personagem com segurança para o seu Refúgio.
     */
    static async returnToHaven(characterId) {
        const character = await models_1.CharacterVampire.findByPk(characterId);
        if (!character)
            throw new Error('Personagem não encontrado');
        const haven = await models_1.CharacterHaven.findOne({ where: { characterId } });
        if (haven && haven.locationId) {
            character.currentLocationId = haven.locationId;
        }
        // Se estiver retornando durante o dia / alerta solar (>= 600 min), aplica a penalidade tripla
        if ((character.nightMinutesSpent || 0) >= 600) {
            character.healthDamageAggravated = Math.min(character.healthMax, character.healthDamageAggravated + 1);
            character.hunger = Math.min(5, character.hunger + 1);
            character.willpowerDamageSuperficial = Math.min(character.willpowerMax, character.willpowerDamageSuperficial + 1);
        }
        character.isRestingInHaven = true;
        character.emergencyHavenType = 'NONE';
        await character.save();
        // Aborta automaticamente qualquer missão ativa em andamento
        const activeMissions = await models_1.CharacterActiveMission.findAll({
            where: { characterId, status: 'IN_PROGRESS' }
        });
        for (const m of activeMissions) {
            m.status = 'CANCELLED';
            await m.save();
        }
        return this.getNightStatus(characterId);
    }
    /**
     * Avança o tempo noturno do personagem e atualiza a localização física.
     */
    static async advanceNightTime(characterId, transitMinutes, missionMinutes, newLocationId) {
        const character = await models_1.CharacterVampire.findByPk(characterId);
        if (!character)
            throw new Error('Personagem não encontrado');
        const totalMinutes = transitMinutes + missionMinutes;
        character.nightMinutesSpent = (character.nightMinutesSpent || 0) + totalMinutes;
        character.isRestingInHaven = false; // Personagem foi para a rua agir
        if (newLocationId) {
            character.currentLocationId = newLocationId;
        }
        const isSunHazardTriggered = character.nightMinutesSpent >= 600;
        await character.save();
        return {
            character,
            minutesAdded: totalMinutes,
            isSunHazardTriggered
        };
    }
    /**
     * Desperta o vampiro para uma nova noite (Rouse Check do V5).
     */
    static async awakenNewNight(characterId) {
        const character = await models_1.CharacterVampire.findByPk(characterId);
        if (!character)
            throw new Error('Personagem não encontrado');
        // Rola Rouse Check (1d10, 6 ou mais é sucesso)
        const diceRoll = Math.floor(Math.random() * 10) + 1;
        const rouseSuccess = diceRoll >= 6;
        let hungerIncreased = false;
        if (!rouseSuccess) {
            if (character.hunger < 5) {
                character.hunger += 1;
                hungerIncreased = true;
            }
        }
        // Regra V5: Recupera 1 ponto de Força de Vontade Superficial por noite de sono
        let willpowerHealed = 0;
        if (character.willpowerDamageSuperficial > 0) {
            character.willpowerDamageSuperficial = Math.max(0, character.willpowerDamageSuperficial - 1);
            willpowerHealed = 1;
        }
        // Descanso no Refúgio também recupera 1 caixa de dano leve (ou 1 agravado se não houver superficial)
        if (character.healthDamageSuperficial > 0) {
            character.healthDamageSuperficial = Math.max(0, character.healthDamageSuperficial - 1);
        }
        else if (character.healthDamageAggravated > 0) {
            character.healthDamageAggravated = Math.max(0, character.healthDamageAggravated - 1);
        }
        // Reseta o relógio noturno para as 20:00 (0 minutos gastos)
        character.nightMinutesSpent = 0;
        character.isRestingInHaven = true;
        character.emergencyHavenType = 'NONE';
        character.lastNightCycleDate = new Date();
        character.isAwake = true;
        await character.save();
        return {
            character,
            rouseSuccess,
            diceRoll,
            hungerIncreased,
            willpowerHealed
        };
    }
    /**
     * Cura ferimentos no Refúgio (Remendar Sangue V5) ou via Médico Clandestino.
     */
    static async healInHaven(characterId, method = 'HAVEN_MEND') {
        return models_1.sequelize.transaction(async (t) => {
            const character = await models_1.CharacterVampire.findByPk(characterId, {
                transaction: t,
                lock: t.LOCK.UPDATE,
            });
            if (!character)
                throw new NightCycleError(404, 'Personagem não encontrado');
            if (character.healthDamageSuperficial === 0 && character.healthDamageAggravated === 0) {
                return {
                    success: true,
                    method,
                    message: 'Sua Vitalidade já está intacta.',
                    character,
                };
            }
            if (method === 'CLANDESTINE_MEDIC') {
                const cost = (character.money || 0) >= 150 ? 150 : 0;
                character.money = Math.max(0, (character.money || 0) - cost);
                character.healthDamageSuperficial = 0;
                character.healthDamageAggravated = Math.max(0, (character.healthDamageAggravated || 0) - 2);
                await character.save({ transaction: t });
                return {
                    success: true,
                    method,
                    costPaid: cost,
                    message: cost > 0
                        ? `Médico Clandestino tratou seus ferimentos (-R$ ${cost}).`
                        : 'Atendimento médico de emergência realizado.',
                    character,
                };
            }
            // HAVEN_MEND (Remendar Sangue V5)
            if ((character.hunger || 0) >= 5) {
                throw new NightCycleError(400, 'Sua Fome está no limite (5/5). Alimente-se no Refúgio ou procure o Médico Clandestino.');
            }
            const diceRoll = Math.floor(Math.random() * 10) + 1;
            const rouseSuccess = diceRoll >= 6;
            if (!rouseSuccess) {
                character.hunger = Math.min(5, (character.hunger || 0) + 1);
            }
            if ((character.healthDamageSuperficial || 0) > 0) {
                character.healthDamageSuperficial = Math.max(0, character.healthDamageSuperficial - 2);
            }
            else if ((character.healthDamageAggravated || 0) > 0) {
                character.healthDamageAggravated = Math.max(0, character.healthDamageAggravated - 1);
            }
            await character.save({ transaction: t });
            return {
                success: true,
                method,
                diceRoll,
                rouseSuccess,
                message: rouseSuccess
                    ? `Você remendou seus ferimentos usando a Vitae sem aumentar a Fome (Rouse: ${diceRoll}).`
                    : `Você remendou seus ferimentos, mas a Fome aumentou para ${character.hunger}/5 (Rouse: ${diceRoll}).`,
                character,
            };
        });
    }
    /**
     * Aplica Dano Agravado Solar caso o vampiro esteja na rua após as 06:00.
     */
    static async applySunDamage(characterId) {
        const character = await models_1.CharacterVampire.findByPk(characterId);
        if (!character)
            throw new Error('Personagem não encontrado');
        // Aplica 1 Dano Agravado de Vitalidade
        character.healthDamageAggravated = Math.min(character.healthMax, character.healthDamageAggravated + 1);
        // Checa se a vida toda foi consumida por dano agravado
        const isTorpor = character.healthDamageAggravated >= character.healthMax;
        await character.save();
        return {
            character,
            damageApplied: 1,
            isTorpor
        };
    }
    /**
     * Executa uma Ação de Abrigo de Emergência contra o Sol.
     */
    static async takeEmergencyShelter(characterId, shelterType) {
        const character = await models_1.CharacterVampire.findByPk(characterId, {
            include: [
                { model: models_1.CharacterVampireAttribute, include: [{ model: models_1.DefinitionAttribute }] },
                { model: models_1.CharacterVampireSkill, include: [{ model: models_1.DefinitionSkill }] },
                { model: models_1.CharacterVampireBackground, include: [{ model: models_1.DefinitionBackground }] }
            ]
        });
        if (!character)
            throw new Error('Personagem não encontrado');
        let haven = await models_1.CharacterHaven.findOne({ where: { characterId } });
        const havenLocationId = haven?.locationId || character.currentLocationId;
        if (shelterType === 'GO_HOME') {
            // Retorno ao refúgio: calcula trânsito até a casa
            const transit = await this.calculateTransit(character.currentLocationId, havenLocationId);
            // Dano solar no caminho: 1 dano agravado para cada 20 min de trânsito (mínimo 1)
            const damageTaken = Math.max(1, Math.floor(transit.transitMinutesInGame / 20));
            character.healthDamageAggravated = Math.min(character.healthMax, character.healthDamageAggravated + damageTaken);
            character.hunger = Math.min(5, character.hunger + 1);
            character.willpowerDamageSuperficial = Math.min(character.willpowerMax, character.willpowerDamageSuperficial + 1);
            character.currentLocationId = havenLocationId;
            character.isRestingInHaven = true;
            character.emergencyHavenType = 'NONE';
            await character.save();
            // Aborta missões ativas que o vampiro estivesse executando na rua
            const activeMissions = await models_1.CharacterActiveMission.findAll({
                where: { characterId, status: 'IN_PROGRESS' }
            });
            for (const m of activeMissions) {
                m.status = 'CANCELLED';
                await m.save();
            }
            return {
                success: true,
                message: `Fuga Desesperada ao Refúgio: Você correu pelas ruas sob o sol da manhã. Sofreu ${damageTaken} Dano Agravado, aumentou sua Fome (+1) pelo esforço e perdeu -1 Força de Vontade pelo pânico do Rötschreck!`,
                damageTaken,
                moneySpent: 0,
                character
            };
        }
        if (shelterType === 'BUY_MOTEL') {
            const motelCost = 400;
            if (character.money < motelCost) {
                return {
                    success: false,
                    message: `Dinheiro insuficiente! Você precisa de R$ ${motelCost} para alugar um quarto com blackout de emergência.`,
                    damageTaken: 0,
                    moneySpent: 0,
                    character
                };
            }
            character.money -= motelCost;
            character.isRestingInHaven = true;
            character.emergencyHavenType = 'MOTEL';
            await character.save();
            // Aborta missões ativas na rua
            const activeMissions = await models_1.CharacterActiveMission.findAll({
                where: { characterId, status: 'IN_PROGRESS' }
            });
            for (const m of activeMissions) {
                m.status = 'CANCELLED';
                await m.save();
            }
            return {
                success: true,
                message: `Você pagou R$ ${motelCost} em uma suíte fechada com cortinas grossas. Está protegido do sol até o anoitecer.`,
                damageTaken: 0,
                moneySpent: motelCost,
                character
            };
        }
        if (shelterType === 'BREACH_SEWER') {
            // Teste de Força + Ladroagem vs Dificuldade 6
            const getAttr = (name) => {
                const found = character.CharacterVampireAttributes?.find((a) => a.DefinitionAttribute?.name === name);
                return found ? found.value : 1;
            };
            const getSkill = (name) => {
                const found = character.CharacterVampireSkills?.find((a) => a.DefinitionSkill?.name === name);
                return found ? found.value : 0;
            };
            const dicePool = getAttr('Força') + getSkill('Ladroagem');
            let successes = 0;
            for (let i = 0; i < dicePool; i++) {
                const roll = Math.floor(Math.random() * 10) + 1;
                if (roll >= 6)
                    successes++;
            }
            if (successes > 0) {
                character.isRestingInHaven = true;
                character.emergencyHavenType = 'SEWER';
                await character.save();
                // Aborta missões ativas na rua
                const activeMissions = await models_1.CharacterActiveMission.findAll({
                    where: { characterId, status: 'IN_PROGRESS' }
                });
                for (const m of activeMissions) {
                    m.status = 'CANCELLED';
                    await m.save();
                }
                return {
                    success: true,
                    message: `Sucesso! Você arrancou o bueiro com força e escorregou para a escuridão úmida dos esgotos, a salvo do sol.`,
                    damageTaken: 0,
                    moneySpent: 0,
                    character
                };
            }
            else {
                // Falhou: queima sob o sol e toma 1 dano agravado
                character.healthDamageAggravated = Math.min(character.healthMax, character.healthDamageAggravated + 1);
                await character.save();
                return {
                    success: false,
                    message: `Falha! A tampa de ferro estava travada e os raios solares queimaram sua pele (+1 Dano Agravado). Tente novamente ou busque outra saída!`,
                    damageTaken: 1,
                    moneySpent: 0,
                    character
                };
            }
        }
        if (shelterType === 'ALLY_HAVEN') {
            // Busca se tem Aliados, Contatos ou Mentor
            const backgrounds = character.CharacterVampireBackgrounds || [];
            const hasAlly = backgrounds.some((b) => ['Aliados', 'Mentor', 'Contatos'].includes(b.DefinitionBackground?.name) && b.value > 0);
            if (!hasAlly) {
                return {
                    success: false,
                    message: `Você não possui Aliados ou Mentores influentes neste distrito para acolhê-lo durante o dia.`,
                    damageTaken: 0,
                    moneySpent: 0,
                    character
                };
            }
            character.isRestingInHaven = true;
            character.emergencyHavenType = 'ALLY';
            await character.save();
            // Aborta missões ativas na rua
            const activeMissions = await models_1.CharacterActiveMission.findAll({
                where: { characterId, status: 'IN_PROGRESS' }
            });
            for (const m of activeMissions) {
                m.status = 'CANCELLED';
                await m.save();
            }
            return {
                success: true,
                message: `Seu aliado abriu as portas do porão privativo. Você descansa seguro sob os cuidados de sua rede de contatos.`,
                damageTaken: 0,
                moneySpent: 0,
                character
            };
        }
        return {
            success: false,
            message: 'Tipo de abrigo inválido.',
            damageTaken: 0,
            moneySpent: 0,
            character
        };
    }
    /**
     * Aluga um quarto de hotel/motel de 1 a 5 estrelas.
     */
    static async bookHotel(characterId, stars) {
        const character = await models_1.CharacterVampire.findByPk(characterId);
        if (!character)
            throw new Error('Personagem não encontrado');
        const HOTEL_TIERS = {
            1: { name: 'Pensão "O Repouso das Sombras"', cost: 150, willpowerHeal: 1, hungerBonus: 0, desc: 'Quarto simples com cortinas velhas e tranca de metal.' },
            2: { name: 'Motel Neon Blackout', cost: 350, willpowerHeal: 2, hungerBonus: 0, desc: 'Persiana blackout reforçada, sem janelas para a avenida.' },
            3: { name: 'Grand Hotel Nocturna', cost: 800, willpowerHeal: 3, hungerBonus: 0, desc: 'Suíte executiva com isolamento acústico e serviço discreto.' },
            4: { name: 'Palace Boutique Hotel', cost: 1800, willpowerHeal: 4, hungerBonus: 0, desc: 'Suíte de luxo com cortinas automatizadas à prova de luz.' },
            5: { name: 'The Elysium Royal Suite', cost: 4000, willpowerHeal: 10, hungerBonus: 1, desc: 'Suíte presidencial blindada em cobertura, com cofre e bolsa de sangue O-negativo fresca.' }
        };
        const tier = HOTEL_TIERS[stars] || HOTEL_TIERS[2];
        if (character.money < tier.cost) {
            return {
                success: false,
                message: `Saldo insuficiente! Você tem R$ ${character.money} e o ${tier.name} custa R$ ${tier.cost}.`,
                hotelName: tier.name,
                moneySpent: 0,
                willpowerHealed: 0,
                hungerReduced: 0,
                character
            };
        }
        character.money -= tier.cost;
        character.isRestingInHaven = true;
        character.emergencyHavenType = 'MOTEL';
        // Cura Força de Vontade
        let healedWp = 0;
        if (tier.willpowerHeal > 0 && character.willpowerDamageSuperficial > 0) {
            healedWp = Math.min(character.willpowerDamageSuperficial, tier.willpowerHeal);
            character.willpowerDamageSuperficial -= healedWp;
        }
        // Bônus de Sangue (Suíte 5 estrelas)
        let hungerReduced = 0;
        if (tier.hungerBonus > 0 && character.hunger > 1) {
            character.hunger = Math.max(1, character.hunger - tier.hungerBonus);
            hungerReduced = tier.hungerBonus;
        }
        await character.save();
        // Aborta missões ativas na rua
        const activeMissions = await models_1.CharacterActiveMission.findAll({
            where: { characterId, status: 'IN_PROGRESS' }
        });
        for (const m of activeMissions) {
            m.status = 'CANCELLED';
            await m.save();
        }
        return {
            success: true,
            message: `Quarto reservado no ${tier.name}! Você está seguro contra os raios de sol.`,
            hotelName: tier.name,
            moneySpent: tier.cost,
            willpowerHealed: healedWp,
            hungerReduced,
            character
        };
    }
    /**
     * Caçada de emergência de ratos nos esgotos.
     */
    static async huntSewerRats(characterId) {
        const character = await models_1.CharacterVampire.findByPk(characterId, {
            include: [
                { model: models_1.CharacterVampireAttribute, include: [{ model: models_1.DefinitionAttribute }] },
                { model: models_1.CharacterVampireSkill, include: [{ model: models_1.DefinitionSkill }] }
            ]
        });
        if (!character)
            throw new Error('Personagem não encontrado');
        const getAttr = (name) => {
            const found = character.CharacterVampireAttributes?.find((a) => a.DefinitionAttribute?.name === name);
            return found ? found.value : 1;
        };
        const getSkill = (name) => {
            const found = character.CharacterVampireSkills?.find((a) => a.DefinitionSkill?.name === name);
            return found ? found.value : 0;
        };
        // Parada: Destreza + Furtividade
        const pool = Math.max(2, getAttr('Destreza') + getSkill('Furtividade'));
        const rolls = [];
        let successes = 0;
        for (let i = 0; i < pool; i++) {
            const roll = Math.floor(Math.random() * 10) + 1;
            rolls.push(roll);
            if (roll >= 6)
                successes++;
        }
        let hungerReduced = false;
        let msg = '';
        if (successes > 0) {
            // Regra V5: Sangue animal só sacia até Fome 4. Se Fome for 5, reduz para 4.
            if (character.hunger >= 5) {
                character.hunger = 4;
                hungerReduced = true;
                msg = 'Você capturou e drenou uma ninhada de ratos gordos no lodo. O sangue animal saciou o frenesi imediato (Fome reduziu para 4).';
            }
            else {
                msg = 'Você capturou alguns ratos, mas o sangue frio de roedores não é suficiente para saciar um vampiro com Fome menor que 5.';
            }
        }
        else {
            msg = 'Os ratos fugiram pelas fendas dos canos antes que você pudesse pegá-los.';
        }
        character.isRestingInHaven = true;
        character.emergencyHavenType = 'SEWER';
        await character.save();
        // Aborta missões ativas na rua
        const activeMissions = await models_1.CharacterActiveMission.findAll({
            where: { characterId, status: 'IN_PROGRESS' }
        });
        for (const m of activeMissions) {
            m.status = 'CANCELLED';
            await m.save();
        }
        return {
            success: successes > 0,
            message: msg,
            hungerReduced,
            diceRolls: rolls,
            successes,
            character
        };
    }
}
exports.NightCycleService = NightCycleService;
