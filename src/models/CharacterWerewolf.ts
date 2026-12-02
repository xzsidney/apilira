import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import {
  BaseCharacterPopulationAttributes,
  baseCharacterPopulationColumns,
  baseCharacterPopulationIndexes,
  ActiveScheduleType,
  CharacterStatusType,
} from './shared/characterBaseFields';

export type WerewolfFormType = 'HOMID' | 'GLABRO' | 'CRINOS' | 'HISPO' | 'LUPUS';

export interface CharacterWerewolfAttributes extends BaseCharacterPopulationAttributes {
  auspiceId?: string | null;
  tribeId?: string | null;
  packName?: string | null;
  patronSpirit?: string | null;
  rage: number;
  renownGlory: number;
  renownHonor: number;
  renownWisdom: number;
  harano: number;
  hauglosk: number;
  currentForm: WerewolfFormType;
  touchstones?: any | null;
  tenets?: string | null;
}

export interface CharacterWerewolfCreationAttributes
  extends Optional<
    CharacterWerewolfAttributes,
    | 'id'
    | 'userId'
    | 'isNpc'
    | 'title'
    | 'concept'
    | 'chronicle'
    | 'appearance'
    | 'avatarUrl'
    | 'history'
    | 'healthMax'
    | 'healthDamageSuperficial'
    | 'healthDamageAggravated'
    | 'willpowerMax'
    | 'willpowerDamageSuperficial'
    | 'willpowerDamageAggravated'
    | 'experienceTotal'
    | 'experienceSpent'
    | 'money'
    | 'homeLocationId'
    | 'currentLocationId'
    | 'activeSchedule'
    | 'status'
    | 'threatTier'
    | 'isUnique'
    | 'tagsJson'
    | 'auspiceId'
    | 'tribeId'
    | 'packName'
    | 'patronSpirit'
    | 'rage'
    | 'renownGlory'
    | 'renownHonor'
    | 'renownWisdom'
    | 'harano'
    | 'hauglosk'
    | 'currentForm'
    | 'touchstones'
    | 'tenets'
  > {}

class CharacterWerewolf
  extends Model<CharacterWerewolfAttributes, CharacterWerewolfCreationAttributes>
  implements CharacterWerewolfAttributes
{
  declare id: string;
  declare userId?: string | null;
  declare isNpc: boolean;
  declare name: string;
  declare title?: string | null;
  declare concept?: string | null;
  declare chronicle?: string | null;
  declare appearance?: string | null;
  declare avatarUrl?: string | null;
  declare history?: string | null;
  declare healthMax: number;
  declare healthDamageSuperficial: number;
  declare healthDamageAggravated: number;
  declare willpowerMax: number;
  declare willpowerDamageSuperficial: number;
  declare willpowerDamageAggravated: number;
  declare experienceTotal: number;
  declare experienceSpent: number;
  declare money: number;
  declare homeLocationId?: string | null;
  declare currentLocationId?: string | null;
  declare activeSchedule: ActiveScheduleType;
  declare status: CharacterStatusType;
  declare threatTier: number;
  declare isUnique: boolean;
  declare tagsJson?: string[] | null;
  declare auspiceId?: string | null;
  declare tribeId?: string | null;
  declare packName?: string | null;
  declare patronSpirit?: string | null;
  declare rage: number;
  declare renownGlory: number;
  declare renownHonor: number;
  declare renownWisdom: number;
  declare harano: number;
  declare hauglosk: number;
  declare currentForm: WerewolfFormType;
  declare touchstones?: any | null;
  declare tenets?: string | null;
}

CharacterWerewolf.init(
  {
    ...baseCharacterPopulationColumns,
    auspiceId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    tribeId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    packName: {
      type: DataTypes.STRING(140),
      allowNull: true,
    },
    patronSpirit: {
      type: DataTypes.STRING(140),
      allowNull: true,
    },
    rage: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    renownGlory: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    renownHonor: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    renownWisdom: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    harano: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    hauglosk: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    currentForm: {
      type: DataTypes.ENUM('HOMID', 'GLABRO', 'CRINOS', 'HISPO', 'LUPUS'),
      allowNull: false,
      defaultValue: 'HOMID',
    },
    touchstones: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    tenets: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CharacterWerewolf',
    tableName: 'character_werewolves',
    freezeTableName: true,
    timestamps: true,
    indexes: [
      ...baseCharacterPopulationIndexes,
      { fields: ['auspiceId'] },
      { fields: ['tribeId'] },
    ],
  }
);

export default CharacterWerewolf;
