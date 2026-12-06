import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionMissionIdleAttributes {
  id: string;
  userId?: string;
  locationId?: string | null;
  title: string;
  description: string;
  durationMinutes: number;
  baseDifficulty: number;
  allowedRequirements: any;
  rewardsJson: any;
  penaltiesJson: any;
  category: string;
  maxCompletions?: number | null;
  cooldownMinutes?: number;
  directorContext?: string | null;
  requireHavenInDistrict?: boolean;
}

export interface DefinitionMissionIdleCreationAttributes extends Optional<DefinitionMissionIdleAttributes, 'id' | 'userId' | 'locationId' | 'allowedRequirements' | 'rewardsJson' | 'penaltiesJson' | 'maxCompletions' | 'cooldownMinutes' | 'directorContext' | 'requireHavenInDistrict'> {}

class DefinitionMissionIdle extends Model<DefinitionMissionIdleAttributes, DefinitionMissionIdleCreationAttributes> implements DefinitionMissionIdleAttributes {
  declare id: string;
  declare userId?: string;
  declare locationId?: string | null;
  declare title: string;
  declare description: string;
  declare durationMinutes: number;
  declare baseDifficulty: number;
  declare allowedRequirements: any;
  declare rewardsJson: any;
  declare penaltiesJson: any;
  declare category: string;
  declare maxCompletions: number | null;
  declare cooldownMinutes: number;
  declare directorContext: string | null;
  declare requireHavenInDistrict: boolean;
}

DefinitionMissionIdle.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      references: { model: 'users', key: 'id' },
    },
    locationId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    durationMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    baseDifficulty: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    allowedRequirements: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    rewardsJson: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    penaltiesJson: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    category: {
      type: DataTypes.STRING(50),
      defaultValue: 'OPERATION',
    },
    maxCompletions: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
    },
    cooldownMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'cooldown_minutes',
    },
    directorContext: {
      type: DataTypes.STRING(80),
      allowNull: true,
      defaultValue: null,
      field: 'director_context',
    },
    requireHavenInDistrict: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'require_haven_in_district',
    }
  },
  {
    sequelize,
    modelName: 'DefinitionMissionIdle',
    tableName: 'definition_missions_idle',
    timestamps: true,
  }
);

export default DefinitionMissionIdle;
