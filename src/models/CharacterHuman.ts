import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import {
  BaseCharacterPopulationAttributes,
  baseCharacterPopulationColumns,
  baseCharacterPopulationIndexes,
  ActiveScheduleType,
  CharacterStatusType,
} from './shared/characterBaseFields';

export type ResonanceIntensityType = 'FLEETING' | 'INTENSE' | 'ACUTE';
export type SupernaturalAwarenessType = 'OBLIVIOUS' | 'SUSPICIOUS' | 'AWARE';

export interface CharacterHumanAttributes extends BaseCharacterPopulationAttributes {
  occupation?: string | null;
  wealthTier: number;
  resonanceId?: string | null;
  resonanceIntensity: ResonanceIntensityType;
  supernaturalAwareness: SupernaturalAwarenessType;
  isGhoul: boolean;
  domitorVampireId?: string | null;
  ghoulDisciplineId?: string | null;
}

export interface CharacterHumanCreationAttributes
  extends Optional<
    CharacterHumanAttributes,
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
    | 'occupation'
    | 'wealthTier'
    | 'resonanceId'
    | 'resonanceIntensity'
    | 'supernaturalAwareness'
    | 'isGhoul'
    | 'domitorVampireId'
    | 'ghoulDisciplineId'
  > {}

class CharacterHuman
  extends Model<CharacterHumanAttributes, CharacterHumanCreationAttributes>
  implements CharacterHumanAttributes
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
  declare occupation?: string | null;
  declare wealthTier: number;
  declare resonanceId?: string | null;
  declare resonanceIntensity: ResonanceIntensityType;
  declare supernaturalAwareness: SupernaturalAwarenessType;
  declare isGhoul: boolean;
  declare domitorVampireId?: string | null;
  declare ghoulDisciplineId?: string | null;
}

CharacterHuman.init(
  {
    ...baseCharacterPopulationColumns,
    occupation: {
      type: DataTypes.STRING(140),
      allowNull: true,
    },
    wealthTier: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    resonanceId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    resonanceIntensity: {
      type: DataTypes.ENUM('FLEETING', 'INTENSE', 'ACUTE'),
      allowNull: false,
      defaultValue: 'FLEETING',
    },
    supernaturalAwareness: {
      type: DataTypes.ENUM('OBLIVIOUS', 'SUSPICIOUS', 'AWARE'),
      allowNull: false,
      defaultValue: 'OBLIVIOUS',
    },
    isGhoul: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    domitorVampireId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    ghoulDisciplineId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CharacterHuman',
    tableName: 'character_humans',
    freezeTableName: true,
    timestamps: true,
    indexes: [
      ...baseCharacterPopulationIndexes,
      { fields: ['resonanceId'] },
      { fields: ['domitorVampireId'] },
      { fields: ['isGhoul'] },
    ],
  }
);

export default CharacterHuman;
