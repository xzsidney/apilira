"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.establishInitialHaven = exports.upgradeHaven = exports.consumeHavenBloodBag = exports.hireRetainer = exports.getCharacterActivityLogs = exports.toggleEquipEquipment = exports.buyEquipment = exports.awakenCharacterVampire = exports.deleteCharacterVampire = exports.updateCharacterVampire = exports.getAllCharacterVampiresByUser = exports.getCharacterVampireById = exports.createCharacterVampire = exports.getAvailableSires = void 0;
const authMiddleware_1 = require("../middlewares/authMiddleware");
const models_1 = require("../models");
const sequelize_1 = require("sequelize");
const CharacterVampire_1 = require("../models/CharacterVampire");
const CharacterVampireAttribute_1 = require("../models/CharacterVampireAttribute");
const CharacterVampireSkill_1 = require("../models/CharacterVampireSkill");
const CharacterVampireDiscipline_1 = require("../models/CharacterVampireDiscipline");
const CharacterVampirePower_1 = require("../models/CharacterVampirePower");
const CharacterVampireMeritFlaw_1 = require("../models/CharacterVampireMeritFlaw");
const CharacterVampireBackground_1 = require("../models/CharacterVampireBackground");
const CharacterVampireEquipment_1 = require("../models/CharacterVampireEquipment");
const models_2 = require("../models");
// Limite de segurança de atributos/perícias/disciplinas para evolução de jogador
const clampStatValue = (val, min = 0, max = 5) => {
    const n = Number(val);
    if (!Number.isFinite(n))
        return min;
    return Math.max(min, Math.min(max, Math.floor(n)));
};
const getAvailableSires = async (req, res) => {
    try {
        const { clanId } = req.query;
        if (!clanId) {
            return res.status(400).json({ error: 'clanId é obrigatório' });
        }
        // Busca NPCs ou Vampiros do mesmo clã que sejam de geração mais antiga (menor que 12, que é o padrão do neófito)
        const sires = await CharacterVampire_1.CharacterVampire.findAll({
            where: {
                clanId: String(clanId),
                generation: {
                    [sequelize_1.Op.lt]: 12
                }
            },
            attributes: ['id', 'name', 'generation', 'concept']
        });
        res.json(sires);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar senhores disponíveis' });
    }
};
exports.getAvailableSires = getAvailableSires;
const createCharacterVampire = async (req, res) => {
    const transaction = await models_1.sequelize.transaction();
    try {
        const authReq = req;
        const userId = authReq.userId || req.body.userId;
        // Regra de 1 personagem ativo por conta para JOGADOR (MESTRE e ADMIN podem criar múltiplos)
        if (authReq.userRole !== 'MESTRE' && authReq.userRole !== 'ADMIN') {
            const existingCount = await CharacterVampire_1.CharacterVampire.count({
                where: { userId, isNpc: false },
                transaction
            });
            if (existingCount >= 1) {
                await transaction.rollback();
                return res.status(409).json({
                    error: 'Cada jogador pode manter apenas 1 personagem ativo em Nocturna. Exclua o personagem atual na Ficha para criar um novo.'
                });
            }
        }
        const { attributes, skills, disciplines, powers, meritsFlaws, backgrounds, equipments, ...characterData } = req.body;
        characterData.userId = userId;
        // Segurança (Regras Fixas Imutáveis na Criação de Neófitos)
        characterData.generation = 12;
        characterData.isRestingInHaven = false;
        if (!(0, authMiddleware_1.isNarratorOrAdmin)(authReq)) {
            characterData.isNpc = false;
            characterData.money = 500;
            characterData.experienceTotal = 0;
            characterData.experienceSpent = 0;
            characterData.humanity = 7;
            characterData.hunger = 1;
        }
        else if (characterData.money === undefined || characterData.money === null || Number(characterData.money) <= 0) {
            characterData.money = 500;
        }
        // Busca a Potência de Sangue nível 1 para garantir o ID correto
        const bp1 = await models_2.DefinitionBloodPotency.findOne({ where: { level: 1 } });
        if (bp1) {
            characterData.bloodPotencyId = bp1.id;
        }
        // Cria o personagem principal
        const character = await CharacterVampire_1.CharacterVampire.create(characterData, { transaction });
        // Insere as coleções nas tabelas associativas se existirem
        if (attributes && attributes.length > 0) {
            const mapped = attributes.map((a) => ({ ...a, characterVampireId: character.id }));
            await CharacterVampireAttribute_1.CharacterVampireAttribute.bulkCreate(mapped, { transaction });
        }
        if (skills && skills.length > 0) {
            const mapped = skills.map((s) => ({ ...s, characterVampireId: character.id }));
            await CharacterVampireSkill_1.CharacterVampireSkill.bulkCreate(mapped, { transaction });
        }
        let finalDisciplines = disciplines || [];
        if (finalDisciplines.length === 0) {
            const clan = await models_2.DefinitionClan.findByPk(characterData.clanId);
            if (clan && clan.disciplines) {
                const discNames = clan.disciplines.split(',').map((s) => s.trim());
                const dbDiscs = await models_2.DefinitionDiscipline.findAll({ where: { name: { [sequelize_1.Op.in]: discNames } } });
                if (dbDiscs.length > 0)
                    finalDisciplines.push({ definitionDisciplineId: dbDiscs[0].id, value: 2 });
                if (dbDiscs.length > 1)
                    finalDisciplines.push({ definitionDisciplineId: dbDiscs[1].id, value: 1 });
            }
        }
        if (finalDisciplines.length > 0) {
            const mapped = finalDisciplines.map((d) => ({ ...d, characterVampireId: character.id }));
            await CharacterVampireDiscipline_1.CharacterVampireDiscipline.bulkCreate(mapped, { transaction });
        }
        if (powers && powers.length > 0) {
            const mapped = powers.map((p) => ({ ...p, characterVampireId: character.id }));
            await CharacterVampirePower_1.CharacterVampirePower.bulkCreate(mapped, { transaction });
        }
        if (meritsFlaws && meritsFlaws.length > 0) {
            const mapped = meritsFlaws.map((m) => ({ ...m, characterVampireId: character.id }));
            await CharacterVampireMeritFlaw_1.CharacterVampireMeritFlaw.bulkCreate(mapped, { transaction });
        }
        if (backgrounds && backgrounds.length > 0) {
            const mapped = backgrounds.map((b) => ({ ...b, characterVampireId: character.id }));
            await CharacterVampireBackground_1.CharacterVampireBackground.bulkCreate(mapped, { transaction });
        }
        if (equipments && equipments.length > 0) {
            const mapped = equipments.map((e) => ({ ...e, characterVampireId: character.id }));
            await CharacterVampireEquipment_1.CharacterVampireEquipment.bulkCreate(mapped, { transaction });
        }
        await transaction.commit();
        res.status(201).json(character);
    }
    catch (error) {
        await transaction.rollback();
        console.error('Erro ao criar Ficha do Vampiro:', error);
        res.status(500).json({ error: 'Erro interno ao salvar a ficha' });
    }
};
exports.createCharacterVampire = createCharacterVampire;
const getCharacterVampireById = async (req, res) => {
    try {
        const { id } = req.params;
        // Busca o personagem com TODAS as associações para montar a ficha completa!
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, {
            include: [
                { model: models_2.DefinitionClan, attributes: ['name', 'weakness'] },
                { model: models_2.DefinitionPredator, attributes: ['name'] },
                { model: models_2.DefinitionResonance, attributes: ['name'] },
                { model: models_2.DefinitionBloodPotency, attributes: ['level', 'bloodSurge', 'mendAmount', 'disciplineBonus', 'baneSeverity', 'feedingPenalty'] },
                {
                    model: CharacterVampireAttribute_1.CharacterVampireAttribute,
                    separate: true,
                    include: [{ model: models_2.DefinitionAttribute, attributes: ['name', 'type'] }]
                },
                {
                    model: CharacterVampireSkill_1.CharacterVampireSkill,
                    separate: true,
                    include: [{ model: models_2.DefinitionSkill, attributes: ['name', 'type'] }]
                },
                {
                    model: CharacterVampireDiscipline_1.CharacterVampireDiscipline,
                    separate: true,
                    include: [{ model: models_2.DefinitionDiscipline, attributes: ['name'] }]
                },
                {
                    model: CharacterVampirePower_1.CharacterVampirePower,
                    separate: true,
                    include: [{ model: models_2.DefinitionDisciplinePower, attributes: ['name', 'level'] }]
                },
                {
                    model: CharacterVampireBackground_1.CharacterVampireBackground,
                    separate: true,
                    include: [{ model: models_2.DefinitionBackground, attributes: ['name', 'description'] }]
                },
                {
                    model: CharacterVampireMeritFlaw_1.CharacterVampireMeritFlaw,
                    separate: true,
                    include: [{ model: models_2.DefinitionMeritFlaw, attributes: ['name', 'description', 'type'] }]
                },
                {
                    model: CharacterVampireEquipment_1.CharacterVampireEquipment,
                    separate: true,
                    include: [{ model: models_2.DefinitionEquipment }]
                },
                {
                    model: models_2.CharacterHaven,
                    as: 'Haven',
                    include: [{ model: models_2.DefinitionLocation, attributes: ['id', 'name', 'level'] }]
                }
            ]
        });
        if (!character) {
            return res.status(404).json({ error: 'Personagem não encontrado' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character, true)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        res.json(character);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar personagem' });
    }
};
exports.getCharacterVampireById = getCharacterVampireById;
const getAllCharacterVampiresByUser = async (req, res) => {
    try {
        const authReq = req;
        const userId = authReq.userId || req.user?.id; // Pegando do authMiddleware
        if (!userId) {
            return res.status(401).json({ error: 'Não autorizado' });
        }
        const characters = await CharacterVampire_1.CharacterVampire.findAll({
            where: { userId, isNpc: false },
            include: [
                { model: models_2.DefinitionClan, attributes: ['name'] },
                { model: models_2.DefinitionPredator, attributes: ['name'] },
                {
                    model: models_2.CharacterHaven,
                    as: 'Haven',
                    attributes: ['id', 'locationId', 'securityLevel', 'luxuryLevel', 'attributes']
                }
            ]
        });
        res.json(characters);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar personagens do usuário' });
    }
};
exports.getAllCharacterVampiresByUser = getAllCharacterVampiresByUser;
const updateCharacterVampire = async (req, res) => {
    const transaction = await models_1.sequelize.transaction();
    try {
        const { id } = req.params;
        const { name, concept, sire, ambition, desire, history, avatarUrl, experienceTotal, experienceSpent, healthMax, healthDamageSuperficial, healthDamageAggravated, willpowerMax, willpowerDamageSuperficial, willpowerDamageAggravated, humanity, hunger, bloodPotencyId, resonanceId, money, attributes, skills, disciplines, backgrounds, meritsFlaws } = req.body;
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, { transaction });
        if (!character) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Personagem não encontrado' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            await transaction.rollback();
            return res.status(403).json({ error: 'Acesso negado: você não tem permissão para editar este personagem.' });
        }
        const isAdminOrMaster = (0, authMiddleware_1.isNarratorOrAdmin)(req);
        if (isAdminOrMaster) {
            await character.update({
                name, concept, sire, ambition, desire, history, avatarUrl,
                experienceTotal, experienceSpent,
                healthMax, healthDamageSuperficial, healthDamageAggravated,
                willpowerMax, willpowerDamageSuperficial, willpowerDamageAggravated,
                humanity, hunger, bloodPotencyId, resonanceId, money
            }, { transaction });
        }
        else {
            // Jogador só pode editar bio e gastar XP já conquistado (nunca editar dinheiro, vida, fome, humanidade ou XP total)
            const safeExpSpent = experienceSpent !== undefined
                ? Math.max(character.experienceSpent || 0, Math.min(character.experienceTotal || 0, Number(experienceSpent) || 0))
                : character.experienceSpent;
            await character.update({
                name, concept, sire, ambition, desire, history, avatarUrl,
                experienceSpent: safeExpSpent,
            }, { transaction });
        }
        // Atualiza coleções filhas se fornecidas
        if (attributes) {
            await CharacterVampireAttribute_1.CharacterVampireAttribute.destroy({ where: { characterVampireId: id }, transaction });
            const mapped = attributes.map((a) => ({
                characterVampireId: id,
                definitionAttributeId: a.definitionAttributeId,
                value: isAdminOrMaster ? a.value : clampStatValue(a.value, 1, 5)
            }));
            await CharacterVampireAttribute_1.CharacterVampireAttribute.bulkCreate(mapped, { transaction });
        }
        if (skills) {
            await CharacterVampireSkill_1.CharacterVampireSkill.destroy({ where: { characterVampireId: id }, transaction });
            const mapped = skills.map((s) => ({
                characterVampireId: id,
                definitionSkillId: s.definitionSkillId,
                value: isAdminOrMaster ? s.value : clampStatValue(s.value, 0, 5),
                specialty: s.specialty
            }));
            await CharacterVampireSkill_1.CharacterVampireSkill.bulkCreate(mapped, { transaction });
        }
        if (disciplines) {
            await CharacterVampireDiscipline_1.CharacterVampireDiscipline.destroy({ where: { characterVampireId: id }, transaction });
            const mapped = disciplines.map((d) => ({
                characterVampireId: id,
                definitionDisciplineId: d.definitionDisciplineId,
                value: isAdminOrMaster ? d.value : clampStatValue(d.value, 0, 5)
            }));
            await CharacterVampireDiscipline_1.CharacterVampireDiscipline.bulkCreate(mapped, { transaction });
        }
        if (backgrounds) {
            await CharacterVampireBackground_1.CharacterVampireBackground.destroy({ where: { characterVampireId: id }, transaction });
            const mapped = backgrounds.map((b) => ({
                characterVampireId: id,
                definitionBackgroundId: b.definitionBackgroundId,
                value: b.value,
                details: b.details
            }));
            await CharacterVampireBackground_1.CharacterVampireBackground.bulkCreate(mapped, { transaction });
        }
        if (meritsFlaws) {
            await CharacterVampireMeritFlaw_1.CharacterVampireMeritFlaw.destroy({ where: { characterVampireId: id }, transaction });
            const mapped = meritsFlaws.map((m) => ({
                characterVampireId: id,
                definitionMeritFlawId: m.definitionMeritFlawId,
                details: m.details
            }));
            await CharacterVampireMeritFlaw_1.CharacterVampireMeritFlaw.bulkCreate(mapped, { transaction });
        }
        await transaction.commit();
        res.json({ message: 'Personagem atualizado com sucesso', character });
    }
    catch (error) {
        await transaction.rollback();
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar personagem' });
    }
};
exports.updateCharacterVampire = updateCharacterVampire;
const deleteCharacterVampire = async (req, res) => {
    try {
        const { id } = req.params;
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id);
        if (!character) {
            return res.status(404).json({ error: 'Personagem não encontrado' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: você não tem permissão para excluir este personagem.' });
        }
        // A deleção em cascata (ON DELETE CASCADE) do banco cuidará das tabelas filhas!
        await character.destroy();
        res.status(204).send();
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao excluir personagem' });
    }
};
exports.deleteCharacterVampire = deleteCharacterVampire;
const awakenCharacterVampire = async (req, res) => {
    try {
        const { id } = req.params;
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id);
        if (!character) {
            return res.status(404).json({ message: 'Personagem nao encontrado' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        if (character.isAwake) {
            return res.status(400).json({ message: 'Personagem ja esta acordado' });
        }
        // Rouse Check (1d10)
        const roll = Math.floor(Math.random() * 10) + 1;
        let newHunger = character.hunger;
        let message = 'Voce acordou. A Fome esta sob controle.';
        if (roll <= 5) {
            newHunger = Math.min(5, character.hunger + 1);
            message = 'Sua besta se agita. Voce acordou com mais fome.';
        }
        await character.update({
            isAwake: true,
            hunger: newHunger
        });
        res.json({ message, character });
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao despertar personagem' });
    }
};
exports.awakenCharacterVampire = awakenCharacterVampire;
// --- EQUIPMENT MANAGEMENT ---
const buyEquipment = async (req, res) => {
    const transaction = await models_1.sequelize.transaction();
    try {
        const { id } = req.params;
        const { definitionEquipmentId } = req.body;
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!character) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            await transaction.rollback();
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        const equipment = await models_2.DefinitionEquipment.findByPk(definitionEquipmentId, { transaction });
        if (!equipment) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Equipamento não catalogado.' });
        }
        // Extrai o valor numérico de custo
        let itemPrice = 0;
        if (equipment.cost) {
            const cleanNum = equipment.cost.replace(/\D/g, '');
            if (cleanNum && parseInt(cleanNum, 10) > 0) {
                itemPrice = parseInt(cleanNum, 10);
            }
            else {
                const dotCount = (equipment.cost.match(/●/g) || []).length;
                if (dotCount === 1)
                    itemPrice = 500;
                else if (dotCount === 2)
                    itemPrice = 1500;
                else if (dotCount === 3)
                    itemPrice = 4000;
                else if (dotCount === 4)
                    itemPrice = 10000;
                else if (dotCount >= 5)
                    itemPrice = 25000;
                else
                    itemPrice = 300;
            }
        }
        else {
            itemPrice = 300;
        }
        if ((character.money || 0) < itemPrice) {
            await transaction.rollback();
            return res.status(400).json({
                error: `Saldo insuficiente! Você possui R$ ${Number(character.money || 0).toLocaleString('pt-BR')}, mas o item custa R$ ${Number(itemPrice).toLocaleString('pt-BR')}.`
            });
        }
        // Debita o valor da carteira
        character.money = Math.max(0, (character.money || 0) - itemPrice);
        await character.save({ transaction });
        // Adiciona ou incrementa no inventário
        const existing = await CharacterVampireEquipment_1.CharacterVampireEquipment.findOne({
            where: { characterVampireId: id, definitionEquipmentId },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        let invItem;
        if (existing) {
            existing.quantity += 1;
            await existing.save({ transaction });
            invItem = existing;
        }
        else {
            invItem = await CharacterVampireEquipment_1.CharacterVampireEquipment.create({
                characterVampireId: id,
                definitionEquipmentId,
                quantity: 1,
                equipped: false
            }, { transaction });
        }
        await transaction.commit();
        return res.status(200).json({
            item: invItem,
            newMoney: character.money,
            pricePaid: itemPrice,
            message: `"${equipment.name}" adquirido por R$ ${Number(itemPrice).toLocaleString('pt-BR')}!`
        });
    }
    catch (error) {
        await transaction.rollback();
        console.error('Erro ao comprar equipamento:', error);
        res.status(500).json({ error: 'Erro ao processar a compra de equipamento.' });
    }
};
exports.buyEquipment = buyEquipment;
const toggleEquipEquipment = async (req, res) => {
    try {
        const { id, equipmentId } = req.params;
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, { attributes: ['id', 'userId'] });
        if (!character)
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        const existing = await CharacterVampireEquipment_1.CharacterVampireEquipment.findOne({
            where: { characterVampireId: id, definitionEquipmentId: equipmentId }
        });
        if (!existing)
            return res.status(404).json({ error: 'Equipamento não encontrado no inventário.' });
        existing.equipped = !existing.equipped;
        await existing.save();
        return res.json(existing);
    }
    catch (error) {
        console.error('Erro ao equipar/desequipar item:', error);
        res.status(500).json({ error: 'Erro ao equipar/desequipar item.' });
    }
};
exports.toggleEquipEquipment = toggleEquipEquipment;
const getCharacterActivityLogs = async (req, res) => {
    try {
        const { id } = req.params;
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, { attributes: ['id', 'userId', 'isNpc'] });
        if (!character)
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character, true)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        const logs = await models_2.CharacterActivityLog.findAll({
            where: { characterId: id },
            order: [['createdAt', 'DESC']],
            limit: 10
        });
        const missionIds = Array.from(new Set(logs
            .filter((l) => l.activityType === 'IDLE_MISSION' && Boolean(l.referenceId))
            .map((l) => String(l.referenceId))));
        const missionsMap = new Map();
        if (missionIds.length > 0) {
            const missions = await models_2.DefinitionMissionIdle.findAll({
                where: { id: { [sequelize_1.Op.in]: missionIds } },
                include: [
                    { model: models_2.DefinitionLocation, as: 'Location', attributes: ['name'] },
                    { model: models_2.DefinitionMissionIdleAction, as: 'Actions' }
                ]
            });
            for (const m of missions) {
                const mData = m.toJSON();
                if (typeof mData.rewardsJson === 'string') {
                    try {
                        mData.rewards = JSON.parse(mData.rewardsJson);
                    }
                    catch { }
                }
                missionsMap.set(String(mData.id), mData);
            }
        }
        const enriched = logs.map((log) => {
            try {
                const data = typeof log.toJSON === 'function' ? log.toJSON() : log;
                if (typeof data.resultData === 'string') {
                    try {
                        data.resultData = JSON.parse(data.resultData);
                    }
                    catch { }
                }
                if (data.resultData) {
                    if (typeof data.resultData.rewards === 'string') {
                        try {
                            data.resultData.rewards = JSON.parse(data.resultData.rewards);
                        }
                        catch { }
                    }
                    if (typeof data.resultData.report === 'string') {
                        try {
                            data.resultData.report = JSON.parse(data.resultData.report);
                        }
                        catch { }
                    }
                }
                if (data.activityType === 'IDLE_MISSION' && data.referenceId) {
                    const mData = missionsMap.get(String(data.referenceId));
                    if (mData) {
                        data.mission = mData;
                    }
                }
                return data;
            }
            catch (err) {
                return typeof log.toJSON === 'function' ? log.toJSON() : log;
            }
        });
        return res.json(enriched);
    }
    catch (error) {
        console.error('Erro ao buscar logs de atividade:', error);
        return res.json([]);
    }
};
exports.getCharacterActivityLogs = getCharacterActivityLogs;
// --- HAVEN & RETAINERS MANAGEMENT ---
const RETAINER_PRICE_MAP = {
    ret_guard: 4000,
    ret_hacker: 5000,
    ret_medic: 6000,
    ret_driver: 4500,
};
const hireRetainer = async (req, res) => {
    const transaction = await models_1.sequelize.transaction();
    try {
        const { id } = req.params;
        const { retainerId } = req.body;
        if (!retainerId || typeof retainerId !== 'string' || !(retainerId in RETAINER_PRICE_MAP)) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Especialista inválido.' });
        }
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!character) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Personagem não encontrado' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            await transaction.rollback();
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        const price = RETAINER_PRICE_MAP[retainerId];
        if ((character.money || 0) < price) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Saldo insuficiente em carteira.' });
        }
        let haven = await models_2.CharacterHaven.findOne({
            where: { characterId: id },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!haven) {
            haven = await models_2.CharacterHaven.create({
                characterId: id,
                locationId: character.currentLocationId || '530d1b31-4171-4770-ae4a-5c12e84cba36',
                securityLevel: 1,
                luxuryLevel: 1,
                attributes: { retainers: [] }
            }, { transaction });
        }
        const attr = haven.attributes || {};
        const retainers = Array.isArray(attr.retainers) ? [...attr.retainers] : [];
        if (retainers.includes(retainerId)) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Este especialista já está a serviço do seu refúgio.' });
        }
        retainers.push(retainerId);
        haven.attributes = { ...attr, retainers };
        await haven.save({ transaction });
        character.money = Math.max(0, (character.money || 0) - price);
        await character.save({ transaction });
        await transaction.commit();
        res.json({
            message: 'Especialista contratado com sucesso!',
            retainers,
            newMoney: character.money
        });
    }
    catch (error) {
        await transaction.rollback();
        console.error('Erro ao contratar especialista:', error);
        res.status(500).json({ error: 'Erro ao contratar especialista' });
    }
};
exports.hireRetainer = hireRetainer;
const consumeHavenBloodBag = async (req, res) => {
    const transaction = await models_1.sequelize.transaction();
    try {
        const { id } = req.params;
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!character) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Personagem não encontrado' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            await transaction.rollback();
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        const haven = await models_2.CharacterHaven.findOne({
            where: { characterId: id },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!haven) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Você precisa estabelecer um Refúgio antes de usar a geladeira médica.' });
        }
        if (character.hunger <= 0) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Sua fome já está saciada (Fome 0).' });
        }
        const attr = haven.attributes || {};
        const retainers = Array.isArray(attr.retainers) ? attr.retainers : [];
        const maxBagsPerNight = retainers.includes('ret_medic') ? 2 : 1;
        const cycleKey = character.lastNightCycleDate
            ? new Date(character.lastNightCycleDate).toISOString().slice(0, 10)
            : 'initial';
        const usage = attr.bloodBagUsage && attr.bloodBagUsage.cycleKey === cycleKey
            ? Number(attr.bloodBagUsage.count || 0)
            : 0;
        if (usage >= maxBagsPerNight) {
            await transaction.rollback();
            return res.status(400).json({
                error: `Estoque da geladeira esgotado nesta noite (${usage}/${maxBagsPerNight} bolsas). Descanse para uma nova noite ou contrate o Médico Clandestino.`,
            });
        }
        haven.attributes = {
            ...attr,
            bloodBagUsage: { cycleKey, count: usage + 1 },
        };
        await haven.save({ transaction });
        character.hunger = Math.max(0, character.hunger - 1);
        await character.save({ transaction });
        await transaction.commit();
        res.json({
            message: 'Você consumiu uma bolsa de sangue O- da geladeira do refúgio. Fome saciada em 1 ponto.',
            hunger: character.hunger
        });
    }
    catch (error) {
        await transaction.rollback();
        console.error('Erro ao consumir bolsa de sangue:', error);
        res.status(500).json({ error: 'Erro ao consumir bolsa de sangue' });
    }
};
exports.consumeHavenBloodBag = consumeHavenBloodBag;
const HAVEN_UPGRADE_FIELD_MAP = {
    security: 'securityLevel',
    luxury: 'luxuryLevel',
    obscurity: 'obscurityLevel',
    size: 'sizeLevel',
    escape_routes: 'escapeRoutesLevel',
    network: 'networkLevel',
    domain: 'domainLevel',
};
const upgradeHaven = async (req, res) => {
    const transaction = await models_1.sequelize.transaction();
    try {
        const { id } = req.params;
        const { type } = req.body;
        if (!type || !(type in HAVEN_UPGRADE_FIELD_MAP)) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Tipo de atributo do refúgio inválido.' });
        }
        const upgradeField = HAVEN_UPGRADE_FIELD_MAP[type];
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!character) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Personagem não encontrado' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            await transaction.rollback();
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        let haven = await models_2.CharacterHaven.findOne({
            where: { characterId: id },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!haven) {
            haven = await models_2.CharacterHaven.create({
                characterId: id,
                locationId: character.currentLocationId || '530d1b31-4171-4770-ae4a-5c12e84cba36',
                securityLevel: 1,
                luxuryLevel: 1,
                obscurityLevel: 1,
                sizeLevel: 1,
                escapeRoutesLevel: 1,
                networkLevel: 1,
                domainLevel: 1,
                attributes: { retainers: [] }
            }, { transaction });
        }
        const currentLevel = Number(haven[upgradeField] ?? 1);
        if (currentLevel >= 5) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Nível máximo atingido (Nível 5).' });
        }
        const upgradeCost = (currentLevel + 1) * 3500;
        if ((character.money || 0) < upgradeCost) {
            await transaction.rollback();
            return res.status(400).json({
                error: `Saldo insuficiente! Custa R$ ${Number(upgradeCost).toLocaleString('pt-BR')} para evoluir para Nível ${currentLevel + 1}.`
            });
        }
        character.money = Math.max(0, (character.money || 0) - upgradeCost);
        await character.save({ transaction });
        const nextLevel = currentLevel + 1;
        haven[upgradeField] = nextLevel;
        await haven.save({ transaction });
        await transaction.commit();
        res.json({
            message: `Refúgio evoluído com sucesso para Nível ${nextLevel}!`,
            haven,
            newMoney: character.money
        });
    }
    catch (error) {
        await transaction.rollback();
        console.error('Erro ao evoluir refúgio:', error);
        res.status(500).json({ error: 'Erro ao evoluir refúgio' });
    }
};
exports.upgradeHaven = upgradeHaven;
const INITIAL_REFUGE_CATALOG = {
    rua: { id: 'rua', name: 'A Rua / Beco', cost: 0, securityLevel: 1, luxuryLevel: 1 },
    esgoto: { id: 'esgoto', name: 'Esgoto / Subterrâneo', cost: 0, securityLevel: 1, luxuryLevel: 1 },
    mata: { id: 'mata', name: 'Mata / Toca Natural', cost: 0, securityLevel: 1, luxuryLevel: 1, natureOnly: true },
    galpao: { id: 'galpao', name: 'Galpão Abandonado', cost: 150, securityLevel: 1, luxuryLevel: 1 },
    kitnet: { id: 'kitnet', name: 'Quarto / Kitnet Simples', cost: 400, securityLevel: 2, luxuryLevel: 1 }
};
const NATURE_DISTRICT_NAMES = new Set([
    'serra da cantareira',
    'cantareira',
    'tremembe',
    'grajau',
    'interlagos',
    'butanta',
    'alto de pinheiros'
]);
function normalizeLocationName(name) {
    return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();
}
const establishInitialHaven = async (req, res) => {
    const transaction = await models_1.sequelize.transaction();
    try {
        const authReq = req;
        const { id } = req.params;
        const { locationId, refugeTypeId } = req.body;
        if (!locationId || !refugeTypeId) {
            await transaction.rollback();
            return res.status(400).json({ error: 'locationId e refugeTypeId são obrigatórios.' });
        }
        const tier = INITIAL_REFUGE_CATALOG[refugeTypeId];
        if (!tier) {
            await transaction.rollback();
            return res.status(400).json({ error: 'Tipo de refúgio inicial inválido.' });
        }
        const character = await CharacterVampire_1.CharacterVampire.findByPk(id, { transaction });
        if (!character) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Personagem não encontrado.' });
        }
        if (authReq.userRole !== 'MESTRE' && authReq.userRole !== 'ADMIN' && character.userId !== authReq.userId) {
            await transaction.rollback();
            return res.status(403).json({ error: 'Você não tem permissão para configurar o refúgio deste personagem.' });
        }
        const existingHaven = await models_2.CharacterHaven.findOne({ where: { characterId: id }, transaction });
        if (existingHaven) {
            await transaction.rollback();
            return res.status(409).json({ error: 'Este personagem já possui um Refúgio estabelecido.' });
        }
        const location = await models_2.DefinitionLocation.findOne({
            where: { id: locationId, level: 3 },
            transaction
        });
        if (!location) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Bairro não encontrado ou inválido para Refúgio.' });
        }
        if (tier.natureOnly) {
            const normalized = normalizeLocationName(location.name);
            if (!NATURE_DISTRICT_NAMES.has(normalized)) {
                await transaction.rollback();
                return res.status(400).json({
                    error: 'Mata / Toca Natural só pode ser estabelecida em bairros de mata (Cantareira, Tremembé, Grajaú, Interlagos, Butantã ou Alto de Pinheiros).'
                });
            }
        }
        if ((character.money || 0) < tier.cost) {
            await transaction.rollback();
            return res.status(400).json({
                error: `Saldo insuficiente para ${tier.name}. Custo: R$ ${tier.cost}, saldo atual: R$ ${character.money || 0}.`
            });
        }
        character.money = (character.money || 0) - tier.cost;
        character.currentLocationId = location.id;
        character.isRestingInHaven = true;
        character.isAwake = true;
        await character.save({ transaction });
        const haven = await models_2.CharacterHaven.create({
            characterId: id,
            locationId: location.id,
            securityLevel: tier.securityLevel,
            luxuryLevel: tier.luxuryLevel,
            attributes: {
                retainers: [],
                refugeTypeId: tier.id,
                name: tier.name
            }
        }, { transaction });
        const [knownLocation, createdKnown] = await models_2.CharacterKnownLocation.findOrCreate({
            where: { characterId: id, locationId: location.id },
            defaults: { characterId: id, locationId: location.id, status: 'DISCOVERED' },
            transaction
        });
        if (!createdKnown && knownLocation.status !== 'DISCOVERED' && knownLocation.status !== 'DOMINATED') {
            knownLocation.status = 'DISCOVERED';
            await knownLocation.save({ transaction });
        }
        await transaction.commit();
        return res.status(201).json({
            message: `${tier.name} estabelecido em ${location.name}!`,
            haven: {
                id: haven.id,
                characterId: haven.characterId,
                locationId: haven.locationId,
                name: tier.name,
                securityLevel: haven.securityLevel,
                luxuryLevel: haven.luxuryLevel,
                attributes: haven.attributes
            },
            characterMoney: character.money,
            location: {
                id: location.id,
                name: location.name
            }
        });
    }
    catch (error) {
        await transaction.rollback();
        console.error('Erro ao estabelecer refúgio inicial:', error);
        return res.status(500).json({ error: 'Erro interno ao estabelecer refúgio inicial.' });
    }
};
exports.establishInitialHaven = establishInitialHaven;
