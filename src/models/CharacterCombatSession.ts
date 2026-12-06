import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type CombatContextType = 'AFK_MISSION' | 'CHRONICLE_NODE' | 'TRAINING';
export type CombatSessionStatus = 'ACTIVE' | 'VICTORY' | 'DEFEAT' | 'ABANDONED';

export interface CharacterCombatSessionAttributes {
  id: string;
  characterVampireId: string;
  contextType: CombatContextType;
  contextRefId?: string | null;
  enemiesJson: any;
  status: CombatSessionStatus;
  resultJson?: any | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CharacterCombatSessionCreationAttributes
  extends Optional<
    CharacterCombatSessionAttributes,
    'id' | 'contextRefId' | 'status' | 'resultJson'
  > {}

export class CharacterCombatSession
  extends Model<CharacterCombatSessionAttributes, CharacterCombatSessionCreationAttributes>
  implements CharacterCombatSessionAttributes
{
  declare id: string;
  declare characterVampireId: string;
  declare contextType: CombatContextType;
  declare contextRefId: string | null;
  declare enemiesJson: any;
  declare status: CombatSessionStatus;
  declare resultJson: any | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CharacterCombatSession.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    characterVampireId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: 'character_vampire_id',
      references: { model: 'character_vampires', key: 'id' },
      onDelete: 'CASCADE',
    },
    contextType: {
      type: DataTypes.ENUM('AFK_MISSION', 'CHRONICLE_NODE', 'TRAINING'),
      allowNull: false,
      defaultValue: 'AFK_MISSION',
      field: 'context_type',
    },
    contextRefId: {
      type: DataTypes.STRING(80),
      allowNull: true,
      field: 'context_ref_id',
    },
    enemiesJson: {
      type: DataTypes.JSON,
      allowNull: false,
      field: 'enemies_json',
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'VICTORY', 'DEFEAT', 'ABANDONED'),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },
    resultJson: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'result_json',
    },
  },
  {
    sequelize,
    modelName: 'CharacterCombatSession',
    tableName: 'character_combat_sessions',
    timestamps: true,
  }
);

export default CharacterCombatSession;
