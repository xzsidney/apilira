import { Model, DataTypes, Sequelize } from 'sequelize';

export class CharacterVampire extends Model {
  declare id: string;
  declare userId: string | null; // Nulo se for um NPC do Sistema
  declare isNpc: boolean;

  // Referências Diretas (FKs para Bibliotecas)
  declare clanId: string | null;
  declare predatorId: string | null;
  declare resonanceId: string | null;
  declare bloodPotencyId: string | null;

  // Textos e Identidade
  declare name: string;
  declare concept: string | null;
  declare chronicle: string | null;
  declare ambition: string | null;
  declare sire: string | null;
  declare desire: string | null;

  // Estatísticas Fixas
  declare generation: number;
  declare hunger: number;
  declare humanity: number;
  declare stains: number;

  // Trilhas de Dano (Vitalidade e Força de Vontade)
  declare healthMax: number;
  declare healthDamageSuperficial: number;
  declare healthDamageAggravated: number;
  
  declare willpowerMax: number;
  declare willpowerDamageSuperficial: number;
  declare willpowerDamageAggravated: number;

  // Filosofia (JSON ou Text)
  declare chronicleTenets: string | null;
  declare touchstones: any | null; // Array de objetos JSON
  declare convictions: any | null; // Array de strings JSON

  // Lore e Cosméticos
  declare trueAge: number | null;
  declare apparentAge: number | null;
  declare dateOfBirth: Date | null;
  declare dateOfDeath: Date | null;
  declare appearance: string | null;
  declare avatarUrl: string | null;
  declare combatSpriteUrl: string | null;
  declare distinguishingFeatures: string | null;
  declare history: string | null;

  declare experienceTotal: number;
  declare experienceSpent: number;
  declare money: number;

  declare isAwake: boolean;

  // Ciclo Noturno e Deslocamento (V5)
  declare currentLocationId: string | null;
  declare homeLocationId: string | null;
  declare status: string;
  declare threatTier: number;
  declare isUnique: boolean;
  declare isProtected: boolean;
  declare killedByCharacterId: string | null;
  declare diedAt: Date | null;
  declare deathDistrictId: string | null;
  declare deathCause: string | null;
  declare nightMinutesSpent: number;
  declare isRestingInHaven: boolean;
  declare emergencyHavenType: string;
  declare lastNightCycleDate: Date;

  declare createdAt: Date;
  declare updatedAt: Date;
}

export function initCharacterVampire(sequelize: Sequelize) {
  CharacterVampire.init(
    {
      id: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      userId: {
        type: DataTypes.STRING(36),
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      isNpc: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      clanId: {
        type: DataTypes.STRING(36),
        allowNull: true,
        references: { model: 'definition_clans', key: 'id' },
        onDelete: 'SET NULL',
      },
      predatorId: {
        type: DataTypes.STRING(36),
        allowNull: true,
        references: { model: 'definition_predators', key: 'id' },
        onDelete: 'SET NULL',
      },
      resonanceId: {
        type: DataTypes.STRING(36),
        allowNull: true,
        references: { model: 'definition_resonances', key: 'id' },
        onDelete: 'SET NULL',
      },
      bloodPotencyId: {
        type: DataTypes.STRING(36),
        allowNull: true,
        references: { model: 'definition_blood_potencies', key: 'id' },
        onDelete: 'SET NULL',
      },
      name: { type: DataTypes.STRING, allowNull: false },
      concept: { type: DataTypes.STRING, allowNull: true },
      chronicle: { type: DataTypes.STRING, allowNull: true },
      ambition: { type: DataTypes.STRING, allowNull: true },
      sire: { type: DataTypes.STRING, allowNull: true },
      desire: { type: DataTypes.STRING, allowNull: true },

      generation: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 12 },
      hunger: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      humanity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 7 },
      stains: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },

      healthMax: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 3 },
      healthDamageSuperficial: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      healthDamageAggravated: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      
      willpowerMax: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 3 },
      willpowerDamageSuperficial: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      willpowerDamageAggravated: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },

      chronicleTenets: { type: DataTypes.TEXT, allowNull: true },
      touchstones: { type: DataTypes.JSON, allowNull: true },
      convictions: { type: DataTypes.JSON, allowNull: true },

      trueAge: { type: DataTypes.INTEGER, allowNull: true },
      apparentAge: { type: DataTypes.INTEGER, allowNull: true },
      dateOfBirth: { type: DataTypes.DATEONLY, allowNull: true },
      dateOfDeath: { type: DataTypes.DATEONLY, allowNull: true },
      appearance: { type: DataTypes.TEXT, allowNull: true },
      avatarUrl: { type: DataTypes.TEXT('long'), allowNull: true },
      combatSpriteUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'combat_sprite_url' },
      distinguishingFeatures: { type: DataTypes.TEXT, allowNull: true },
      history: { type: DataTypes.TEXT, allowNull: true },

      experienceTotal: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      experienceSpent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      money: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isAwake: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },

      // Ciclo Noturno e Deslocamento (V5)
      currentLocationId: { type: DataTypes.STRING(36), allowNull: true },
      homeLocationId: { type: DataTypes.STRING(36), allowNull: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'ALIVE' },
      threatTier: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      isUnique: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      isProtected: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_protected' },
      killedByCharacterId: { type: DataTypes.STRING(36), allowNull: true, field: 'killed_by_character_id' },
      diedAt: { type: DataTypes.DATE, allowNull: true, field: 'died_at' },
      deathDistrictId: { type: DataTypes.STRING(36), allowNull: true, field: 'death_district_id' },
      deathCause: { type: DataTypes.STRING(255), allowNull: true, field: 'death_cause' },
      nightMinutesSpent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isRestingInHaven: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      emergencyHavenType: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'NONE' },
      lastNightCycleDate: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      sequelize,
      tableName: 'character_vampires',
      freezeTableName: true,
      timestamps: true,
    }
  );
  return CharacterVampire;
}
