import { Op, Transaction } from 'sequelize';
import {
  sequelize,
  CharacterVampire,
  CharacterHuman,
  CharacterHunter,
  CharacterWerewolf,
  CharacterMage,
  CharacterVampireAttribute,
  CharacterVampireSkill,
  CharacterVampireBackground,
  CharacterVampireMeritFlaw,
  CharacterVampireEquipment,
  CharacterVampireDiscipline,
  CharacterVampirePower,
  CharacterEntityAttribute,
  CharacterEntitySkill,
  CharacterEntityBackground,
  CharacterEntityMeritFlaw,
  CharacterEntityEquipment,
  CharacterHunterEdge,
  CharacterWerewolfGift,
  CharacterWerewolfRite,
  CharacterMageSphere,
  CharacterMageRote,
  WorldRelationship,
  DefinitionClan,
  DefinitionPredator,
  DefinitionResonance,
  DefinitionBloodPotency,
  DefinitionAttribute,
  DefinitionSkill,
  DefinitionBackground,
  DefinitionMeritFlaw,
  DefinitionEquipment,
  DefinitionDiscipline,
  DefinitionDisciplinePower,
  DefinitionLocation,
  DefinitionHunterCreed,
  DefinitionHunterEdge,
  DefinitionWerewolfAuspice,
  DefinitionWerewolfTribe,
  DefinitionWerewolfGift,
  DefinitionWerewolfRite,
  DefinitionMageTradition,
  DefinitionMageSphere,
  DefinitionMageRote,
} from '../models';
import { WorldSpeciesType } from '../models/WorldRelationship';
import { PopulationEntityType } from '../models/CharacterEntityAttribute';

export interface UnifiedPopulationDTO {
  id: string;
  species: WorldSpeciesType;
  name: string;
  title: string | null;
  concept: string | null;
  faction: string | null;
  avatarUrl: string | null;
  combatSpriteUrl: string | null;
  status: string;
  threatTier: number;
  activeSchedule: 'DAY' | 'NIGHT' | 'BOTH';
  isNpc: boolean;
  isUnique: boolean;
  isProtected: boolean;
  currentLocationId: string | null;
  homeLocationId: string | null;
}

export interface PopulationListFilters {
  species?: WorldSpeciesType;
  locationId?: string;
  isNpc?: boolean;
  status?: string;
  search?: string;
}

export function normalizeSpecies(raw: string): WorldSpeciesType | null {
  const upper = raw.trim().toUpperCase();
  if (upper === 'VAMPIRE' || upper === 'HUMAN' || upper === 'HUNTER' || upper === 'WEREWOLF' || upper === 'MAGE') {
    return upper;
  }
  return null;
}

function getModelBySpecies(species: WorldSpeciesType): any {
  switch (species) {
    case 'VAMPIRE':
      return CharacterVampire;
    case 'HUMAN':
      return CharacterHuman;
    case 'HUNTER':
      return CharacterHunter;
    case 'WEREWOLF':
      return CharacterWerewolf;
    case 'MAGE':
      return CharacterMage;
  }
}

function toUnifiedDTO(species: WorldSpeciesType, row: any): UnifiedPopulationDTO {
  let faction: string | null = null;
  if (species === 'VAMPIRE') {
    faction = row.DefinitionClan?.name ?? row.clan?.name ?? null;
  } else if (species === 'HUMAN') {
    faction = row.isGhoul ? 'Carniçal' : row.occupation ?? 'Mortal';
  } else if (species === 'HUNTER') {
    faction = row.creed?.name ?? row.cellName ?? null;
  } else if (species === 'WEREWOLF') {
    faction = row.tribe?.name ?? row.packName ?? null;
  } else if (species === 'MAGE') {
    faction = row.tradition?.name ?? row.cabalName ?? null;
  }

  return {
    id: row.id,
    species,
    name: row.name,
    title: row.title ?? row.concept ?? null,
    concept: row.concept ?? null,
    faction,
    avatarUrl: row.avatarUrl ?? null,
    combatSpriteUrl: row.combatSpriteUrl ?? null,
    status: row.status ?? 'ALIVE',
    threatTier: row.threatTier ?? 1,
    activeSchedule: row.activeSchedule ?? 'BOTH',
    isNpc: Boolean(row.isNpc),
    isUnique: row.isUnique !== undefined ? Boolean(row.isUnique) : true,
    isProtected: Boolean(row.isProtected),
    currentLocationId: row.currentLocationId ?? null,
    homeLocationId: row.homeLocationId ?? null,
  };
}

export async function getDistrictPopulation(
  locationId: string,
  options?: { schedule?: 'DAY' | 'NIGHT' | 'BOTH'; includeDead?: boolean }
): Promise<UnifiedPopulationDTO[]> {
  const schedule = options?.schedule;
  const includeDead = Boolean(options?.includeDead);

  const commonWhere: any = { currentLocationId: locationId };
  if (!includeDead) {
    commonWhere.status = { [Op.ne]: 'DEAD' };
  }

  const scheduleWhere: any = { ...commonWhere };
  if (schedule && schedule !== 'BOTH') {
    scheduleWhere.activeSchedule = { [Op.in]: [schedule, 'BOTH'] };
  }

  const vampireWhere: any = { currentLocationId: locationId };
  if (!includeDead) {
    vampireWhere.status = { [Op.ne]: 'DEAD' };
  }

  const [vampires, humans, hunters, werewolves, mages] = await Promise.all([
    (!schedule || schedule === 'NIGHT' || schedule === 'BOTH')
      ? CharacterVampire.findAll({
          where: vampireWhere,
          include: [{ model: DefinitionClan, attributes: ['id', 'name'] }],
          order: [['name', 'ASC']],
        })
      : Promise.resolve([]),
    CharacterHuman.findAll({
      where: scheduleWhere,
      order: [['name', 'ASC']],
    }),
    CharacterHunter.findAll({
      where: scheduleWhere,
      include: [{ model: DefinitionHunterCreed, as: 'creed', attributes: ['id', 'name'] }],
      order: [['name', 'ASC']],
    }),
    CharacterWerewolf.findAll({
      where: scheduleWhere,
      include: [
        { model: DefinitionWerewolfTribe, as: 'tribe', attributes: ['id', 'name'] },
        { model: DefinitionWerewolfAuspice, as: 'auspice', attributes: ['id', 'name'] },
      ],
      order: [['name', 'ASC']],
    }),
    CharacterMage.findAll({
      where: scheduleWhere,
      include: [{ model: DefinitionMageTradition, as: 'tradition', attributes: ['id', 'name'] }],
      order: [['name', 'ASC']],
    }),
  ]);

  const result: UnifiedPopulationDTO[] = [
    ...vampires.map((v) => toUnifiedDTO('VAMPIRE', v)),
    ...humans.map((h) => toUnifiedDTO('HUMAN', h)),
    ...hunters.map((h) => toUnifiedDTO('HUNTER', h)),
    ...werewolves.map((w) => toUnifiedDTO('WEREWOLF', w)),
    ...mages.map((m) => toUnifiedDTO('MAGE', m)),
  ];

  return result.sort((a, b) => a.name.localeCompare(b.name));
}

export async function listPopulation(filters: PopulationListFilters = {}) {
  const targetSpecies: WorldSpeciesType[] = filters.species
    ? [filters.species]
    : ['VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'];

  const buildWhere = (species: WorldSpeciesType) => {
    const where: any = {};
    if (filters.locationId) where.currentLocationId = filters.locationId;
    if (filters.isNpc !== undefined) where.isNpc = filters.isNpc;
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.name = { [Op.like]: `%${filters.search}%` };
    }
    return where;
  };

  const results: UnifiedPopulationDTO[] = [];
  const counts: Record<WorldSpeciesType, number> = {
    VAMPIRE: 0,
    HUMAN: 0,
    HUNTER: 0,
    WEREWOLF: 0,
    MAGE: 0,
  };

  await Promise.all(
    targetSpecies.map(async (sp) => {
      const where = buildWhere(sp);
      let rows: any[] = [];
      if (sp === 'VAMPIRE') {
        rows = await CharacterVampire.findAll({
          where,
          include: [{ model: DefinitionClan, attributes: ['id', 'name'] }],
          order: [['name', 'ASC']],
        });
      } else if (sp === 'HUMAN') {
        rows = await CharacterHuman.findAll({ where, order: [['name', 'ASC']] });
      } else if (sp === 'HUNTER') {
        rows = await CharacterHunter.findAll({
          where,
          include: [{ model: DefinitionHunterCreed, as: 'creed', attributes: ['id', 'name'] }],
          order: [['name', 'ASC']],
        });
      } else if (sp === 'WEREWOLF') {
        rows = await CharacterWerewolf.findAll({
          where,
          include: [{ model: DefinitionWerewolfTribe, as: 'tribe', attributes: ['id', 'name'] }],
          order: [['name', 'ASC']],
        });
      } else if (sp === 'MAGE') {
        rows = await CharacterMage.findAll({
          where,
          include: [{ model: DefinitionMageTradition, as: 'tradition', attributes: ['id', 'name'] }],
          order: [['name', 'ASC']],
        });
      }
      counts[sp] = rows.length;
      results.push(...rows.map((r) => toUnifiedDTO(sp, r)));
    })
  );

  results.sort((a, b) => a.name.localeCompare(b.name));

  return {
    total: results.length,
    counts,
    items: results,
  };
}

export async function enrichRelationships(relationships: any[]) {
  if (!relationships || relationships.length === 0) return [];

  const idsBySpecies: Record<WorldSpeciesType, Set<string>> = {
    VAMPIRE: new Set(),
    HUMAN: new Set(),
    HUNTER: new Set(),
    WEREWOLF: new Set(),
    MAGE: new Set(),
  };

  for (const rel of relationships) {
    const srcType = normalizeSpecies(String(rel.sourceType || ''));
    const tgtType = normalizeSpecies(String(rel.targetType || ''));
    if (srcType && rel.sourceId) idsBySpecies[srcType].add(rel.sourceId);
    if (tgtType && rel.targetId) idsBySpecies[tgtType].add(rel.targetId);
  }

  const resolvedMap = new Map<string, { name: string; avatarUrl: string | null }>();
  const speciesOrder: WorldSpeciesType[] = ['VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'];

  await Promise.all(
    speciesOrder.map(async (sp) => {
      const ids = Array.from(idsBySpecies[sp]);
      if (ids.length === 0) return;
      const ModelClass = getModelBySpecies(sp);
      const rows = await ModelClass.findAll({
        where: { id: { [Op.in]: ids } },
        attributes: ['id', 'name', 'avatarUrl'],
      });
      for (const row of rows) {
        resolvedMap.set(`${sp}:${row.id}`, {
          name: row.name,
          avatarUrl: row.avatarUrl ?? null,
        });
      }
    })
  );

  return relationships.map((rel) => {
    const plain = typeof rel.get === 'function' ? rel.get({ plain: true }) : rel;
    const srcInfo = resolvedMap.get(`${plain.sourceType}:${plain.sourceId}`);
    const tgtInfo = resolvedMap.get(`${plain.targetType}:${plain.targetId}`);
    return {
      ...plain,
      sourceName: srcInfo?.name ?? null,
      sourceAvatarUrl: srcInfo?.avatarUrl ?? null,
      targetName: tgtInfo?.name ?? null,
      targetAvatarUrl: tgtInfo?.avatarUrl ?? null,
    };
  });
}

export async function getPopulationDetail(species: WorldSpeciesType, id: string) {
  const ModelClass = getModelBySpecies(species);
  let character: any = null;

  if (species === 'VAMPIRE') {
    character = await CharacterVampire.findByPk(id, {
      include: [
        { model: DefinitionClan },
        { model: DefinitionPredator },
        { model: DefinitionResonance },
        { model: DefinitionBloodPotency },
        { model: DefinitionLocation, as: 'homeLocation', attributes: ['id', 'name', 'level'] },
        { model: DefinitionLocation, as: 'currentLocation', attributes: ['id', 'name', 'level'] },
        {
          model: CharacterVampireAttribute,
          separate: true,
          include: [{ model: DefinitionAttribute, attributes: ['id', 'name', 'type'] }],
        },
        {
          model: CharacterVampireSkill,
          separate: true,
          include: [{ model: DefinitionSkill, attributes: ['id', 'name', 'type'] }],
        },
        {
          model: CharacterVampireBackground,
          separate: true,
          include: [{ model: DefinitionBackground, attributes: ['id', 'name', 'description'] }],
        },
        {
          model: CharacterVampireMeritFlaw,
          separate: true,
          include: [{ model: DefinitionMeritFlaw, attributes: ['id', 'name', 'type', 'description'] }],
        },
        {
          model: CharacterVampireEquipment,
          separate: true,
          include: [{ model: DefinitionEquipment }],
        },
        {
          model: CharacterVampireDiscipline,
          separate: true,
          include: [{ model: DefinitionDiscipline, attributes: ['id', 'name'] }],
        },
        {
          model: CharacterVampirePower,
          separate: true,
          include: [{ model: DefinitionDisciplinePower, attributes: ['id', 'name', 'level'] }],
        },
      ],
    });
  } else {
    const includes: any[] = [
      { model: DefinitionLocation, as: 'homeLocation', attributes: ['id', 'name', 'level'] },
      { model: DefinitionLocation, as: 'currentLocation', attributes: ['id', 'name', 'level'] },
    ];
    if (species === 'HUMAN') {
      includes.push(
        { model: DefinitionResonance, as: 'resonance' },
        { model: CharacterVampire, as: 'domitorVampire', attributes: ['id', 'name'] },
        { model: DefinitionDiscipline, as: 'ghoulDiscipline', attributes: ['id', 'name'] }
      );
    } else if (species === 'HUNTER') {
      includes.push(
        { model: DefinitionHunterCreed, as: 'creed' },
        {
          model: CharacterHunterEdge,
          as: 'edges',
          include: [{ model: DefinitionHunterEdge, as: 'definitionEdge' }],
        }
      );
    } else if (species === 'WEREWOLF') {
      includes.push(
        { model: DefinitionWerewolfAuspice, as: 'auspice' },
        { model: DefinitionWerewolfTribe, as: 'tribe' },
        {
          model: CharacterWerewolfGift,
          as: 'gifts',
          include: [{ model: DefinitionWerewolfGift, as: 'definitionGift' }],
        },
        {
          model: CharacterWerewolfRite,
          as: 'rites',
          include: [{ model: DefinitionWerewolfRite, as: 'definitionRite' }],
        }
      );
    } else if (species === 'MAGE') {
      includes.push(
        { model: DefinitionMageTradition, as: 'tradition' },
        {
          model: CharacterMageSphere,
          as: 'spheres',
          include: [{ model: DefinitionMageSphere, as: 'definitionSphere' }],
        },
        {
          model: CharacterMageRote,
          as: 'rotes',
          include: [{ model: DefinitionMageRote, as: 'definitionRote' }],
        }
      );
    }

    character = await ModelClass.findByPk(id, { include: includes });
  }

  if (!character) return null;

  const rawRelationships = await WorldRelationship.findAll({
    where: {
      [Op.or]: [
        { sourceType: species, sourceId: id },
        { targetType: species, targetId: id },
      ],
    },
    order: [['createdAt', 'DESC']],
  });

  const relationships = await enrichRelationships(rawRelationships);

  if (species === 'VAMPIRE') {
    return {
      species,
      character,
      relationships,
    };
  }

  const entityType = species as PopulationEntityType;
  const [attributes, skills, backgrounds, meritsFlaws, equipments] = await Promise.all([
    CharacterEntityAttribute.findAll({
      where: { entityType, entityId: id },
      include: [{ model: DefinitionAttribute, as: 'definitionAttribute', attributes: ['id', 'name', 'type'] }],
    }),
    CharacterEntitySkill.findAll({
      where: { entityType, entityId: id },
      include: [{ model: DefinitionSkill, as: 'definitionSkill', attributes: ['id', 'name', 'type'] }],
    }),
    CharacterEntityBackground.findAll({
      where: { entityType, entityId: id },
      include: [{ model: DefinitionBackground, as: 'definitionBackground', attributes: ['id', 'name', 'description'] }],
    }),
    CharacterEntityMeritFlaw.findAll({
      where: { entityType, entityId: id },
      include: [{ model: DefinitionMeritFlaw, as: 'definitionMeritFlaw', attributes: ['id', 'name', 'type', 'description'] }],
    }),
    CharacterEntityEquipment.findAll({
      where: { entityType, entityId: id },
      include: [{ model: DefinitionEquipment, as: 'definitionEquipment' }],
    }),
  ]);

  return {
    species,
    character,
    attributes,
    skills,
    backgrounds,
    meritsFlaws,
    equipments,
    relationships,
  };
}

async function syncEntityCollections(
  entityType: PopulationEntityType,
  entityId: string,
  payload: any,
  transaction: Transaction
) {
  if (Array.isArray(payload.attributes)) {
    await CharacterEntityAttribute.destroy({ where: { entityType, entityId }, transaction });
    if (payload.attributes.length > 0) {
      await CharacterEntityAttribute.bulkCreate(
        payload.attributes.map((a: any) => ({
          entityType,
          entityId,
          definitionAttributeId: a.definitionAttributeId,
          value: a.value ?? 1,
        })),
        { transaction }
      );
    }
  }

  if (Array.isArray(payload.skills)) {
    await CharacterEntitySkill.destroy({ where: { entityType, entityId }, transaction });
    if (payload.skills.length > 0) {
      await CharacterEntitySkill.bulkCreate(
        payload.skills.map((s: any) => ({
          entityType,
          entityId,
          definitionSkillId: s.definitionSkillId,
          value: s.value ?? 0,
          specialty: s.specialty ?? null,
        })),
        { transaction }
      );
    }
  }

  if (Array.isArray(payload.backgrounds)) {
    await CharacterEntityBackground.destroy({ where: { entityType, entityId }, transaction });
    if (payload.backgrounds.length > 0) {
      await CharacterEntityBackground.bulkCreate(
        payload.backgrounds.map((b: any) => ({
          entityType,
          entityId,
          definitionBackgroundId: b.definitionBackgroundId,
          value: b.value ?? 1,
          details: b.details ?? null,
        })),
        { transaction }
      );
    }
  }

  if (Array.isArray(payload.meritsFlaws)) {
    await CharacterEntityMeritFlaw.destroy({ where: { entityType, entityId }, transaction });
    if (payload.meritsFlaws.length > 0) {
      await CharacterEntityMeritFlaw.bulkCreate(
        payload.meritsFlaws.map((m: any) => ({
          entityType,
          entityId,
          definitionMeritFlawId: m.definitionMeritFlawId,
          details: m.details ?? null,
        })),
        { transaction }
      );
    }
  }

  if (Array.isArray(payload.equipments)) {
    await CharacterEntityEquipment.destroy({ where: { entityType, entityId }, transaction });
    if (payload.equipments.length > 0) {
      await CharacterEntityEquipment.bulkCreate(
        payload.equipments.map((e: any) => ({
          entityType,
          entityId,
          definitionEquipmentId: e.definitionEquipmentId,
          quantity: e.quantity ?? 1,
          equipped: Boolean(e.equipped),
        })),
        { transaction }
      );
    }
  }
}

async function syncSpeciesPowers(
  species: WorldSpeciesType,
  entityId: string,
  payload: any,
  transaction: Transaction
) {
  if (species === 'HUNTER' && Array.isArray(payload.edges)) {
    await CharacterHunterEdge.destroy({ where: { characterHunterId: entityId }, transaction });
    if (payload.edges.length > 0) {
      await CharacterHunterEdge.bulkCreate(
        payload.edges.map((e: any) => ({
          characterHunterId: entityId,
          definitionHunterEdgeId: e.definitionHunterEdgeId,
          perkIdsJson: e.perkIdsJson ?? null,
        })),
        { transaction }
      );
    }
  }

  if (species === 'WEREWOLF') {
    if (Array.isArray(payload.gifts)) {
      await CharacterWerewolfGift.destroy({ where: { characterWerewolfId: entityId }, transaction });
      if (payload.gifts.length > 0) {
        await CharacterWerewolfGift.bulkCreate(
          payload.gifts.map((g: any) => ({
            characterWerewolfId: entityId,
            definitionWerewolfGiftId: g.definitionWerewolfGiftId,
          })),
          { transaction }
        );
      }
    }
    if (Array.isArray(payload.rites)) {
      await CharacterWerewolfRite.destroy({ where: { characterWerewolfId: entityId }, transaction });
      if (payload.rites.length > 0) {
        await CharacterWerewolfRite.bulkCreate(
          payload.rites.map((r: any) => ({
            characterWerewolfId: entityId,
            definitionWerewolfRiteId: r.definitionWerewolfRiteId,
          })),
          { transaction }
        );
      }
    }
  }

  if (species === 'MAGE') {
    if (Array.isArray(payload.spheres)) {
      await CharacterMageSphere.destroy({ where: { characterMageId: entityId }, transaction });
      if (payload.spheres.length > 0) {
        await CharacterMageSphere.bulkCreate(
          payload.spheres.map((s: any) => ({
            characterMageId: entityId,
            definitionMageSphereId: s.definitionMageSphereId,
            value: s.value ?? 1,
          })),
          { transaction }
        );
      }
    }
    if (Array.isArray(payload.rotes)) {
      await CharacterMageRote.destroy({ where: { characterMageId: entityId }, transaction });
      if (payload.rotes.length > 0) {
        await CharacterMageRote.bulkCreate(
          payload.rotes.map((r: any) => ({
            characterMageId: entityId,
            definitionMageRoteId: r.definitionMageRoteId,
          })),
          { transaction }
        );
      }
    }
  }
}

async function syncVampireCollections(
  vampireId: string,
  payload: any,
  transaction: Transaction
) {
  if (Array.isArray(payload.attributes)) {
    await CharacterVampireAttribute.destroy({ where: { characterVampireId: vampireId }, transaction });
    if (payload.attributes.length > 0) {
      await CharacterVampireAttribute.bulkCreate(
        payload.attributes.map((a: any) => ({
          characterVampireId: vampireId,
          definitionAttributeId: a.definitionAttributeId,
          value: a.value ?? 1,
        })),
        { transaction }
      );
    }
  }

  if (Array.isArray(payload.skills)) {
    await CharacterVampireSkill.destroy({ where: { characterVampireId: vampireId }, transaction });
    if (payload.skills.length > 0) {
      await CharacterVampireSkill.bulkCreate(
        payload.skills.map((s: any) => ({
          characterVampireId: vampireId,
          definitionSkillId: s.definitionSkillId,
          value: s.value ?? 0,
          specialty: s.specialty ?? null,
        })),
        { transaction }
      );
    }
  }

  if (Array.isArray(payload.disciplines)) {
    await CharacterVampireDiscipline.destroy({ where: { characterVampireId: vampireId }, transaction });
    const nonZeroDiscs = payload.disciplines.filter(
      (d: any) => d?.definitionDisciplineId && Number(d.value) > 0
    );
    if (nonZeroDiscs.length > 0) {
      await CharacterVampireDiscipline.bulkCreate(
        nonZeroDiscs.map((d: any) => ({
          characterVampireId: vampireId,
          definitionDisciplineId: d.definitionDisciplineId,
          value: d.value ?? 1,
        })),
        { transaction }
      );
    }
  }
}

function stripCollectionKeys(payload: any) {
  const {
    attributes,
    skills,
    backgrounds,
    meritsFlaws,
    equipments,
    edges,
    gifts,
    rites,
    spheres,
    rotes,
    disciplines,
    powers,
    ...core
  } = payload;

  for (const key of Object.keys(core)) {
    if (key.endsWith('Id') && core[key] === '') {
      core[key] = null;
    }
  }

  return core;
}

export async function createPopulationEntity(species: WorldSpeciesType, payload: any) {
  const transaction = await sequelize.transaction();
  try {
    const ModelClass = getModelBySpecies(species);
    const coreData = stripCollectionKeys(payload);

    if (coreData.isNpc === undefined) {
      coreData.isNpc = true;
    }

    if (species === 'VAMPIRE') {
      if (coreData.generation === undefined) coreData.generation = 12;
      if (coreData.hunger === undefined) coreData.hunger = 1;
      if (coreData.humanity === undefined) coreData.humanity = 7;
      if (coreData.stains === undefined) coreData.stains = 0;
      if (coreData.healthMax === undefined) coreData.healthMax = 6;
      if (coreData.willpowerMax === undefined) coreData.willpowerMax = 5;
      if (coreData.experienceTotal === undefined) coreData.experienceTotal = 0;
      if (coreData.experienceSpent === undefined) coreData.experienceSpent = 0;
      if (coreData.money === undefined) coreData.money = 500;
      if (coreData.isAwake === undefined) coreData.isAwake = true;
      if (coreData.isRestingInHaven === undefined) coreData.isRestingInHaven = true;
      if (coreData.status === undefined) coreData.status = 'ALIVE';
      if (coreData.threatTier === undefined) coreData.threatTier = 1;
      if (coreData.isUnique === undefined) coreData.isUnique = true;
      if (!coreData.bloodPotencyId) {
        const bp1 = await DefinitionBloodPotency.findOne({ where: { level: 1 }, transaction });
        if (bp1) coreData.bloodPotencyId = bp1.id;
      }
    }

    const created = await ModelClass.create(coreData, { transaction });

    if (species === 'VAMPIRE') {
      await syncVampireCollections(created.id, payload, transaction);
    } else {
      await syncEntityCollections(species as PopulationEntityType, created.id, payload, transaction);
      await syncSpeciesPowers(species, created.id, payload, transaction);
    }

    await transaction.commit();
    return getPopulationDetail(species, created.id);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

export async function updatePopulationEntity(species: WorldSpeciesType, id: string, payload: any) {
  const transaction = await sequelize.transaction();
  try {
    const ModelClass = getModelBySpecies(species);
    const existing = await ModelClass.findByPk(id, { transaction });
    if (!existing) {
      await transaction.rollback();
      return null;
    }

    const coreData = stripCollectionKeys(payload);
    await existing.update(coreData, { transaction });

    if (species === 'VAMPIRE') {
      await syncVampireCollections(id, payload, transaction);
    } else {
      await syncEntityCollections(species as PopulationEntityType, id, payload, transaction);
      await syncSpeciesPowers(species, id, payload, transaction);
    }

    await transaction.commit();
    return getPopulationDetail(species, id);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

export async function deletePopulationEntity(species: WorldSpeciesType, id: string) {
  const transaction = await sequelize.transaction();
  try {
    const ModelClass = getModelBySpecies(species);
    const existing = await ModelClass.findByPk(id, { transaction });
    if (!existing) {
      await transaction.rollback();
      return false;
    }

    if (species !== 'VAMPIRE') {
      const entityType = species as PopulationEntityType;
      await Promise.all([
        CharacterEntityAttribute.destroy({ where: { entityType, entityId: id }, transaction }),
        CharacterEntitySkill.destroy({ where: { entityType, entityId: id }, transaction }),
        CharacterEntityBackground.destroy({ where: { entityType, entityId: id }, transaction }),
        CharacterEntityMeritFlaw.destroy({ where: { entityType, entityId: id }, transaction }),
        CharacterEntityEquipment.destroy({ where: { entityType, entityId: id }, transaction }),
      ]);

      if (species === 'HUNTER') {
        await CharacterHunterEdge.destroy({ where: { characterHunterId: id }, transaction });
      } else if (species === 'WEREWOLF') {
        await CharacterWerewolfGift.destroy({ where: { characterWerewolfId: id }, transaction });
        await CharacterWerewolfRite.destroy({ where: { characterWerewolfId: id }, transaction });
      } else if (species === 'MAGE') {
        await CharacterMageSphere.destroy({ where: { characterMageId: id }, transaction });
        await CharacterMageRote.destroy({ where: { characterMageId: id }, transaction });
      }
    }

    await WorldRelationship.destroy({
      where: {
        [Op.or]: [
          { sourceType: species, sourceId: id },
          { targetType: species, targetId: id },
        ],
      },
      transaction,
    });

    await existing.destroy({ transaction });
    await transaction.commit();
    return true;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}
