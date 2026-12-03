import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import type { WorldNewsChannel, WorldNewsSeverity } from './WorldNewsFeed';

export interface WorldDirectorRuleAttributes {
  id: string;
  name: string;
  triggerEvent: string;
  targetMissionId?: string | null;
  targetDistrictId?: string | null;
  channel: WorldNewsChannel;
  severity: WorldNewsSeverity;
  headlineTemplates: string[];
  bodyTemplates: string[];
  applyTagCode?: string | null;
  tagDurationMinutes?: number | null;
  heatDelta: number;
  cooldownMinutes: number;
  unlockCleanupMissionId?: string | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface WorldDirectorRuleCreationAttributes
  extends Optional<
    WorldDirectorRuleAttributes,
    | 'id'
    | 'targetMissionId'
    | 'targetDistrictId'
    | 'severity'
    | 'applyTagCode'
    | 'tagDurationMinutes'
    | 'heatDelta'
    | 'cooldownMinutes'
    | 'unlockCleanupMissionId'
    | 'isActive'
  > {}

class WorldDirectorRule
  extends Model<WorldDirectorRuleAttributes, WorldDirectorRuleCreationAttributes>
  implements WorldDirectorRuleAttributes
{
  declare id: string;
  declare name: string;
  declare triggerEvent: string;
  declare targetMissionId: string | null;
  declare targetDistrictId: string | null;
  declare channel: WorldNewsChannel;
  declare severity: WorldNewsSeverity;
  declare headlineTemplates: string[];
  declare bodyTemplates: string[];
  declare applyTagCode: string | null;
  declare tagDurationMinutes: number | null;
  declare heatDelta: number;
  declare cooldownMinutes: number;
  declare unlockCleanupMissionId: string | null;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

WorldDirectorRule.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(160),
      allowNull: false,
    },
    triggerEvent: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: 'trigger_event',
    },
    targetMissionId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'target_mission_id',
    },
    targetDistrictId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'target_district_id',
    },
    channel: {
      type: DataTypes.ENUM('TV_URGENT', 'GAZETA', 'SCHRECKNET'),
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('INFO', 'WARNING', 'CRITICAL'),
      allowNull: false,
      defaultValue: 'WARNING',
    },
    headlineTemplates: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: 'headline_templates',
    },
    bodyTemplates: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: 'body_templates',
    },
    applyTagCode: {
      type: DataTypes.STRING(80),
      allowNull: true,
      field: 'apply_tag_code',
    },
    tagDurationMinutes: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'tag_duration_minutes',
    },
    heatDelta: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'heat_delta',
    },
    cooldownMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 60,
      field: 'cooldown_minutes',
    },
    unlockCleanupMissionId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'unlock_cleanup_mission_id',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    modelName: 'WorldDirectorRule',
    tableName: 'world_director_rules',
    timestamps: true,
    underscored: true,
  }
);

export default WorldDirectorRule;
