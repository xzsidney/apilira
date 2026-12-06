import { DataTypes } from 'sequelize';

export type ActiveScheduleType = 'DAY' | 'NIGHT' | 'BOTH';
export type CharacterStatusType = 'ALIVE' | 'INJURED' | 'MISSING' | 'TORPOR' | 'DEAD';

export interface BaseCharacterPopulationAttributes {
  id: string;
  userId?: string | null;
  isNpc: boolean;
  name: string;
  title?: string | null;
  concept?: string | null;
  chronicle?: string | null;
  appearance?: string | null;
  avatarUrl?: string | null;
  combatSpriteUrl?: string | null;
  history?: string | null;
  healthMax: number;
  healthDamageSuperficial: number;
  healthDamageAggravated: number;
  willpowerMax: number;
  willpowerDamageSuperficial: number;
  willpowerDamageAggravated: number;
  experienceTotal: number;
  experienceSpent: number;
  money: number;
  homeLocationId?: string | null;
  currentLocationId?: string | null;
  activeSchedule: ActiveScheduleType;
  status: CharacterStatusType;
  threatTier: number;
  isUnique: boolean;
  tagsJson?: string[] | null;
  isProtected?: boolean;
  killedByCharacterId?: string | null;
  diedAt?: Date | null;
  deathDistrictId?: string | null;
  deathCause?: string | null;
}

export const baseCharacterPopulationColumns = {
  id: {
    type: DataTypes.STRING(36),
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.STRING(36),
    allowNull: true,
  },
  isNpc: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  name: {
    type: DataTypes.STRING(140),
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING(140),
    allowNull: true,
  },
  concept: {
    type: DataTypes.STRING(180),
    allowNull: true,
  },
  chronicle: {
    type: DataTypes.STRING(140),
    allowNull: true,
  },
  appearance: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  avatarUrl: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  combatSpriteUrl: {
    type: DataTypes.STRING(500),
    allowNull: true,
    field: 'combat_sprite_url',
  },
  history: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  healthMax: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 5,
  },
  healthDamageSuperficial: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  healthDamageAggravated: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  willpowerMax: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 5,
  },
  willpowerDamageSuperficial: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  willpowerDamageAggravated: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  experienceTotal: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  experienceSpent: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  money: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 500,
  },
  homeLocationId: {
    type: DataTypes.STRING(36),
    allowNull: true,
  },
  currentLocationId: {
    type: DataTypes.STRING(36),
    allowNull: true,
  },
  activeSchedule: {
    type: DataTypes.ENUM('DAY', 'NIGHT', 'BOTH'),
    allowNull: false,
    defaultValue: 'BOTH',
  },
  status: {
    type: DataTypes.ENUM('ALIVE', 'INJURED', 'MISSING', 'TORPOR', 'DEAD'),
    allowNull: false,
    defaultValue: 'ALIVE',
  },
  threatTier: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  isUnique: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  tagsJson: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  isProtected: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'is_protected',
  },
  killedByCharacterId: {
    type: DataTypes.STRING(36),
    allowNull: true,
    field: 'killed_by_character_id',
  },
  diedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'died_at',
  },
  deathDistrictId: {
    type: DataTypes.STRING(36),
    allowNull: true,
    field: 'death_district_id',
  },
  deathCause: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'death_cause',
  },
};

export const baseCharacterPopulationIndexes = [
  { fields: ['currentLocationId'] },
  { fields: ['homeLocationId'] },
  { fields: ['isNpc'] },
  { fields: ['status'] },
  { fields: ['userId'] },
];
