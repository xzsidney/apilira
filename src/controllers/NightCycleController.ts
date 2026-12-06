import { Request, Response } from 'express';
import { NightCycleError, NightCycleService } from '../services/NightCycleService';

export const getNightStatus = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });

    const status = await NightCycleService.getNightStatus(characterId);
    return res.status(200).json(status);
  } catch (error: any) {
    console.error('Erro ao buscar status da noite:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor' });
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
  } catch (error: any) {
    console.error('Erro ao calcular trânsito:', error);
    return res.status(500).json({ error: error.message || 'Erro ao calcular trânsito' });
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

    const result = await NightCycleService.executeTravel(
      characterId,
      String(toLocationId),
      modeId
    );
    return res.status(200).json(result);
  } catch (error: any) {
    if (error instanceof NightCycleError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('Erro ao realizar deslocamento:', error);
    return res.status(500).json({ error: error.message || 'Erro ao realizar deslocamento' });
  }
};

export const awakenNewNight = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });

    const result = await NightCycleService.awakenNewNight(characterId);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Erro ao despertar para nova noite:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor' });
  }
};

export const takeShelter = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    const { shelterType } = req.body;

    if (!characterId || !shelterType) {
      return res.status(400).json({ error: 'characterId e shelterType são obrigatórios' });
    }

    const result = await NightCycleService.takeEmergencyShelter(characterId, shelterType);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Erro ao buscar abrigo de emergência:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor' });
  }
};

export const applySunDamage = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });

    const result = await NightCycleService.applySunDamage(characterId);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Erro ao aplicar dano solar:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor' });
  }
};

export const returnToHaven = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });

    const result = await NightCycleService.returnToHaven(characterId);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Erro ao retornar ao refúgio:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor' });
  }
};

export const bookHotelRoom = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    const { stars } = req.body;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });

    const result = await NightCycleService.bookHotel(characterId, Number(stars) || 1);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Erro ao reservar hotel:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor' });
  }
};

export const sewerRatHunt = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });

    const result = await NightCycleService.huntSewerRats(characterId);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Erro ao caçar nos esgotos:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor' });
  }
};

export const healCharacter = async (req: Request, res: Response) => {
  try {
    const { characterId } = req.params;
    const { method = 'HAVEN_MEND' } = req.body || {};
    if (!characterId) return res.status(400).json({ error: 'characterId é obrigatório' });

    const result = await NightCycleService.healInHaven(characterId, method);
    return res.status(200).json(result);
  } catch (error: any) {
    if (error instanceof NightCycleError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('Erro ao curar personagem:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor' });
  }
};

