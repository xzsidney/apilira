import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type CharacterTagSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type CharacterTagStatus = 'ACTIVE' | 'CLEARED' | 'EXPIRED';

export interface CharacterStatusTagAttributes {
  id: string;
  characterId: string;
  tagCode: string;
  label: string;
  description: string;
  severity: CharacterTagSeverity;
  blocksStreetOps: boolean;
  difficultyModifier: number;
  districtId?: string | null;
  sourceNewsId?: string | null;
  cleanupMissionId?: string | null;
  status: CharacterTagStatus;
  expiresAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CharacterStatusTagCreationAttributes
  extends Optional<
    CharacterStatusTagAttributes,
    | 'id'
    | 'severity'
    | 'blocksStreetOps'
    | 'difficultyModifier'
    | 'districtId'
    | 'sourceNewsId'
    | 'cleanupMissionId'
    | 'status'
    | 'expiresAt'
  > {}

class CharacterStatusTag
  extends Model<CharacterStatusTagAttributes, CharacterStatusTagCreationAttributes>
  implements CharacterStatusTagAttributes
{
  declare id: string;
  declare characterId: string;
  declare tagCode: string;
  declare label: string;
  declare description: string;
  declare severity: CharacterTagSeverity;
  declare blocksStreetOps: boolean;
  declare difficultyModifier: number;
  declare districtId: string | null;
  declare sourceNewsId: string | null;
  declare cleanupMissionId: string | null;
  declare status: CharacterTagStatus;
  declare expiresAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CharacterStatusTag.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    characterId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: 'character_id',
    },
    tagCode: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: 'tag_code',
    },
    label: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
      allowNull: false,
      defaultValue: 'MEDIUM',
    },
    blocksStreetOps: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'blocks_street_ops',
    },
    difficultyModifier: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'difficulty_modifier',
    },
    districtId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'district_id',
    },
    sourceNewsId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'source_news_id',
    },
    cleanupMissionId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'cleanup_mission_id',
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'CLEARED', 'EXPIRED'),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'expires_at',
    },
  },
  {
    sequelize,
    modelName: 'CharacterStatusTag',
    tableName: 'character_status_tags',
    timestamps: true,
    underscored: true,
  }
);

export default CharacterStatusTag;
