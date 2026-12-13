import { Request, Response } from 'express';
import { NightCycleError, NightCycleService } from '../services/NightCycleService';
import { CharacterVampire } from '../models';
import { AuthenticatedRequest, isAuthorizedForCharacter } from '../middlewares/authMiddleware';

async function verifyCharacterOwnership(req: Request, res: Response, characterId: string): Promise<boolean> {
  const character = await CharacterVampire.findByPk(characterId, { attributes: ['id', 'userId', 'isNpc'] });
  if (!character) {
    res.status(404).json({ error: 'Personagem não encontrado' });
    return false;
  }
  if (!isAuthorizedForCharacter(req as AuthenticatedRequest, character)) {
    res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
    return false;
  }
  return true;
}

function handleNightCycleError(res: Response, error: unknown, context: string) {
  if (error instanceof NightCycleError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(`${context}:`, error);
  return res.status(500).json({ error: 'Erro interno do servidor' });
}

export const getNightStatus = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const status = await NightCycleService.getNightStatus(characterId);
    return res.status(200).json(status);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao buscar status da noite');
  }
};

export const calculateTransit = async (req: Request, res: Response) => {
  try {
    const { fromLocationId, toLocationId, characterId } = req.body;
    const transit = await NightCycleService.calculateTransit(
      fromLocationId,
      toLocationId,
      characterId ? String(characterId) : undefined
    );
    return res.status(200).json(transit);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao calcular trânsito');
  }
};

export const travelToDistrict = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    const { toLocationId, modeId } = req.body;

    if (!characterId || !toLocationId || !modeId) {
      return res.status(400).json({
        error: 'characterId, toLocationId e modeId são obrigatórios'
      });
    }
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const result = await NightCycleService.executeTravel(
      characterId,
      String(toLocationId),
      modeId
    );
    return res.status(200).json(result);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao realizar deslocamento');
  }
};

export const awakenNewNight = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const result = await NightCycleService.awakenNewNight(characterId);
    return res.status(200).json(result);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao despertar para nova noite');
  }
};

export const takeShelter = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    const { shelterType } = req.body;

    if (!characterId || !shelterType) {
      return res.status(400).json({ error: 'characterId e shelterType são obrigatórios' });
    }
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const result = await NightCycleService.takeEmergencyShelter(characterId, shelterType);
    return res.status(200).json(result);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao buscar abrigo de emergência');
  }
};

export const applySunDamage = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const result = await NightCycleService.applySunDamage(characterId);
    return res.status(200).json(result);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao aplicar dano solar');
  }
};

export const returnToHaven = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const result = await NightCycleService.returnToHaven(characterId);
    return res.status(200).json(result);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao retornar ao refúgio');
  }
};

export const bookHotelRoom = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    const { stars } = req.body;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const result = await NightCycleService.bookHotel(characterId, Number(stars) || 1);
    return res.status(200).json(result);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao reservar hotel');
  }
};

export const sewerRatHunt = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const result = await NightCycleService.huntSewerRats(characterId);
    return res.status(200).json(result);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao caçar nos esgotos');
  }
};

export const healCharacter = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    const { method = 'HAVEN_MEND' } = req.body || {};
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });
    if (!(await verifyCharacterOwnership(req, res, characterId))) return;

    const result = await NightCycleService.healInHaven(characterId, method);
    return res.status(200).json(result);
  } catch (error) {
    return handleNightCycleError(res, error, 'Erro ao curar personagem');
  }
};

