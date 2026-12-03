import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type WorldNewsChannel = 'TV_URGENT' | 'GAZETA' | 'SCHRECKNET';
export type WorldNewsSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type WorldNewsSourceType = 'AUTO_DIRECTOR' | 'GM_MANUAL';

export interface WorldNewsFeedAttributes {
  id: string;
  channel: WorldNewsChannel;
  headline: string;
  body: string;
  severity: WorldNewsSeverity;
  districtId?: string | null;
  relatedCharacterId?: string | null;
  relatedNpcSpecies?: string | null;
  relatedNpcId?: string | null;
  sourceType: WorldNewsSourceType;
  ruleId?: string | null;
  incidentCount: number;
  idempotencyKey?: string | null;
  expiresAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface WorldNewsFeedCreationAttributes
  extends Optional<
    WorldNewsFeedAttributes,
    | 'id'
    | 'districtId'
    | 'relatedCharacterId'
    | 'relatedNpcSpecies'
    | 'relatedNpcId'
    | 'sourceType'
    | 'ruleId'
    | 'incidentCount'
    | 'idempotencyKey'
    | 'expiresAt'
  > {}

class WorldNewsFeed
  extends Model<WorldNewsFeedAttributes, WorldNewsFeedCreationAttributes>
  implements WorldNewsFeedAttributes
{
  declare id: string;
  declare channel: WorldNewsChannel;
  declare headline: string;
  declare body: string;
  declare severity: WorldNewsSeverity;
  declare districtId: string | null;
  declare relatedCharacterId: string | null;
  declare relatedNpcSpecies: string | null;
  declare relatedNpcId: string | null;
  declare sourceType: WorldNewsSourceType;
  declare ruleId: string | null;
  declare incidentCount: number;
  declare idempotencyKey: string | null;
  declare expiresAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

WorldNewsFeed.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    channel: {
      type: DataTypes.ENUM('TV_URGENT', 'GAZETA', 'SCHRECKNET'),
      allowNull: false,
    },
    headline: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('INFO', 'WARNING', 'CRITICAL'),
      allowNull: false,
      defaultValue: 'WARNING',
    },
    districtId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'district_id',
    },
    relatedCharacterId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'related_character_id',
    },
    relatedNpcSpecies: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'related_npc_species',
    },
    relatedNpcId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'related_npc_id',
    },
    sourceType: {
      type: DataTypes.ENUM('AUTO_DIRECTOR', 'GM_MANUAL'),
      allowNull: false,
      defaultValue: 'AUTO_DIRECTOR',
      field: 'source_type',
    },
    ruleId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'rule_id',
    },
    incidentCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: 'incident_count',
    },
    idempotencyKey: {
      type: DataTypes.STRING(180),
      allowNull: true,
      unique: true,
      field: 'idempotency_key',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'expires_at',
    },
  },
  {
    sequelize,
    modelName: 'WorldNewsFeed',
    tableName: 'world_news_feed',
    timestamps: true,
    underscored: true,
  }
);

export default WorldNewsFeed;
