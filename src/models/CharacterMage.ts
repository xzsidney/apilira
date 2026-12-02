import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import {
  BaseCharacterPopulationAttributes,
  baseCharacterPopulationColumns,
  baseCharacterPopulationIndexes,
  ActiveScheduleType,
  CharacterStatusType,
} from './shared/characterBaseFields';

export type MageEssenceType = 'DYNAMIC' | 'STATIC' | 'PRIMORDIAL' | 'QUESTING';

export interface CharacterMageAttributes extends BaseCharacterPopulationAttributes {
  traditionId?: string | null;
  essence: MageEssenceType;
  paradigm?: string | null;
  practice?: string | null;
  focusJson?: any | null;
  arete: number;
  quintessence: number;
  paradox: number;
  cabalName?: string | null;
  seekerGoal?: string | null;
}

export interface CharacterMageCreationAttributes
  extends Optional<
    CharacterMageAttributes,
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
    | 'traditionId'
    | 'essence'
    | 'paradigm'
    | 'practice'
    | 'focusJson'
    | 'arete'
    | 'quintessence'
    | 'paradox'
    | 'cabalName'
    | 'seekerGoal'
  > {}

class CharacterMage
  extends Model<CharacterMageAttributes, CharacterMageCreationAttributes>
  implements CharacterMageAttributes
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
  declare traditionId?: string | null;
  declare essence: MageEssenceType;
  declare paradigm?: string | null;
  declare practice?: string | null;
  declare focusJson?: any | null;
  declare arete: number;
  declare quintessence: number;
  declare paradox: number;
  declare cabalName?: string | null;
  declare seekerGoal?: string | null;
}

CharacterMage.init(
  {
    ...baseCharacterPopulationColumns,
    traditionId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    essence: {
      type: DataTypes.ENUM('DYNAMIC', 'STATIC', 'PRIMORDIAL', 'QUESTING'),
      allowNull: false,
      defaultValue: 'QUESTING',
    },
    paradigm: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    practice: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    focusJson: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    arete: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    quintessence: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    paradox: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    cabalName: {
      type: DataTypes.STRING(140),
      allowNull: true,
    },
    seekerGoal: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CharacterMage',
    tableName: 'character_mages',
    freezeTableName: true,
    timestamps: true,
    indexes: [
      ...baseCharacterPopulationIndexes,
      { fields: ['traditionId'] },
    ],
  }
);

export default CharacterMage;
