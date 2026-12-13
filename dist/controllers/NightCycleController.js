"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.healCharacter = exports.sewerRatHunt = exports.bookHotelRoom = exports.returnToHaven = exports.applySunDamage = exports.takeShelter = exports.awakenNewNight = exports.travelToDistrict = exports.calculateTransit = exports.getNightStatus = void 0;
const NightCycleService_1 = require("../services/NightCycleService");
const models_1 = require("../models");
const authMiddleware_1 = require("../middlewares/authMiddleware");
async function verifyCharacterOwnership(req, res, characterId) {
    const character = await models_1.CharacterVampire.findByPk(characterId, { attributes: ['id', 'userId', 'isNpc'] });
    if (!character) {
        res.status(404).json({ error: 'Personagem não encontrado' });
        return false;
    }
    if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
        res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        return false;
    }
    return true;
}
function handleNightCycleError(res, error, context) {
    if (error instanceof NightCycleService_1.NightCycleError) {
        return res.status(error.statusCode).json({ error: error.message });
    }
    console.error(`${context}:`, error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
}
const getNightStatus = async (req, res) => {
    try {
        const { characterId } = req.params;
        if (!characterId)
            return res.status(400).json({ error: 'characterId é obrigatório' });
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const status = await NightCycleService_1.NightCycleService.getNightStatus(characterId);
        return res.status(200).json(status);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao buscar status da noite');
    }
};
exports.getNightStatus = getNightStatus;
const calculateTransit = async (req, res) => {
    try {
        const { fromLocationId, toLocationId, characterId } = req.body;
        const transit = await NightCycleService_1.NightCycleService.calculateTransit(fromLocationId, toLocationId, characterId ? String(characterId) : undefined);
        return res.status(200).json(transit);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao calcular trânsito');
    }
};
exports.calculateTransit = calculateTransit;
const travelToDistrict = async (req, res) => {
    try {
        const { characterId } = req.params;
        const { toLocationId, modeId } = req.body;
        if (!characterId || !toLocationId || !modeId) {
            return res.status(400).json({
                error: 'characterId, toLocationId e modeId são obrigatórios'
            });
        }
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const result = await NightCycleService_1.NightCycleService.executeTravel(characterId, String(toLocationId), modeId);
        return res.status(200).json(result);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao realizar deslocamento');
    }
};
exports.travelToDistrict = travelToDistrict;
const awakenNewNight = async (req, res) => {
    try {
        const { characterId } = req.params;
        if (!characterId)
            return res.status(400).json({ error: 'characterId é obrigatório' });
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const result = await NightCycleService_1.NightCycleService.awakenNewNight(characterId);
        return res.status(200).json(result);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao despertar para nova noite');
    }
};
exports.awakenNewNight = awakenNewNight;
const takeShelter = async (req, res) => {
    try {
        const { characterId } = req.params;
        const { shelterType } = req.body;
        if (!characterId || !shelterType) {
            return res.status(400).json({ error: 'characterId e shelterType são obrigatórios' });
        }
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const result = await NightCycleService_1.NightCycleService.takeEmergencyShelter(characterId, shelterType);
        return res.status(200).json(result);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao buscar abrigo de emergência');
    }
};
exports.takeShelter = takeShelter;
const applySunDamage = async (req, res) => {
    try {
        const { characterId } = req.params;
        if (!characterId)
            return res.status(400).json({ error: 'characterId é obrigatório' });
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const result = await NightCycleService_1.NightCycleService.applySunDamage(characterId);
        return res.status(200).json(result);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao aplicar dano solar');
    }
};
exports.applySunDamage = applySunDamage;
const returnToHaven = async (req, res) => {
    try {
        const { characterId } = req.params;
        if (!characterId)
            return res.status(400).json({ error: 'characterId é obrigatório' });
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const result = await NightCycleService_1.NightCycleService.returnToHaven(characterId);
        return res.status(200).json(result);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao retornar ao refúgio');
    }
};
exports.returnToHaven = returnToHaven;
const bookHotelRoom = async (req, res) => {
    try {
        const { characterId } = req.params;
        const { stars } = req.body;
        if (!characterId)
            return res.status(400).json({ error: 'characterId é obrigatório' });
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const result = await NightCycleService_1.NightCycleService.bookHotel(characterId, Number(stars) || 1);
        return res.status(200).json(result);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao reservar hotel');
    }
};
exports.bookHotelRoom = bookHotelRoom;
const sewerRatHunt = async (req, res) => {
    try {
        const { characterId } = req.params;
        if (!characterId)
            return res.status(400).json({ error: 'characterId é obrigatório' });
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const result = await NightCycleService_1.NightCycleService.huntSewerRats(characterId);
        return res.status(200).json(result);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao caçar nos esgotos');
    }
};
exports.sewerRatHunt = sewerRatHunt;
const healCharacter = async (req, res) => {
    try {
        const { characterId } = req.params;
        const { method = 'HAVEN_MEND' } = req.body || {};
        if (!characterId)
            return res.status(400).json({ error: 'characterId é obrigatório' });
        if (!(await verifyCharacterOwnership(req, res, characterId)))
            return;
        const result = await NightCycleService_1.NightCycleService.healInHaven(characterId, method);
        return res.status(200).json(result);
    }
    catch (error) {
        return handleNightCycleError(res, error, 'Erro ao curar personagem');
    }
};
exports.healCharacter = healCharacter;
