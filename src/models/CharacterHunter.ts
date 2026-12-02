import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import {
  BaseCharacterPopulationAttributes,
  baseCharacterPopulationColumns,
  baseCharacterPopulationIndexes,
  ActiveScheduleType,
  CharacterStatusType,
} from './shared/characterBaseFields';

export type HunterDriveType =
  | 'CURIOSITY'
  | 'VENGEANCE'
  | 'OATH'
  | 'GREED'
  | 'PRIDE'
  | 'ENVY'
  | 'ATONEMENT';

export interface CharacterHunterAttributes extends BaseCharacterPopulationAttributes {
  creedId?: string | null;
  drive: HunterDriveType;
  redemption?: string | null;
  cellName?: string | null;
  ambition?: string | null;
  desire?: string | null;
  desperation: number;
  danger: number;
  touchstones?: any | null;
}

export interface CharacterHunterCreationAttributes
  extends Optional<
    CharacterHunterAttributes,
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
    | 'creedId'
    | 'drive'
    | 'redemption'
    | 'cellName'
    | 'ambition'
    | 'desire'
    | 'desperation'
    | 'danger'
    | 'touchstones'
  > {}

class CharacterHunter
  extends Model<CharacterHunterAttributes, CharacterHunterCreationAttributes>
  implements CharacterHunterAttributes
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
  declare creedId?: string | null;
  declare drive: HunterDriveType;
  declare redemption?: string | null;
  declare cellName?: string | null;
  declare ambition?: string | null;
  declare desire?: string | null;
  declare desperation: number;
  declare danger: number;
  declare touchstones?: any | null;
}

CharacterHunter.init(
  {
    ...baseCharacterPopulationColumns,
    creedId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    drive: {
      type: DataTypes.ENUM('CURIOSITY', 'VENGEANCE', 'OATH', 'GREED', 'PRIDE', 'ENVY', 'ATONEMENT'),
      allowNull: false,
      defaultValue: 'CURIOSITY',
    },
    redemption: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    cellName: {
      type: DataTypes.STRING(140),
      allowNull: true,
    },
    ambition: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    desire: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    desperation: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    danger: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    touchstones: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CharacterHunter',
    tableName: 'character_hunters',
    freezeTableName: true,
    timestamps: true,
    indexes: [
      ...baseCharacterPopulationIndexes,
      { fields: ['creedId'] },
    ],
  }
);

export default CharacterHunter;
