import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface WorldDistrictStateAttributes {
  id: string;
  districtId: string;
  heatLevel: number;
  scarcity: number;
  lastIncidentAt?: Date | null;
  cooldownUntil?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface WorldDistrictStateCreationAttributes
  extends Optional<
    WorldDistrictStateAttributes,
    'id' | 'heatLevel' | 'scarcity' | 'lastIncidentAt' | 'cooldownUntil'
  > {}

class WorldDistrictState
  extends Model<WorldDistrictStateAttributes, WorldDistrictStateCreationAttributes>
  implements WorldDistrictStateAttributes
{
  declare id: string;
  declare districtId: string;
  declare heatLevel: number;
  declare scarcity: number;
  declare lastIncidentAt: Date | null;
  declare cooldownUntil: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

WorldDistrictState.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    districtId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      unique: true,
      field: 'district_id',
    },
    heatLevel: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'heat_level',
    },
    scarcity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'scarcity',
    },
    lastIncidentAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_incident_at',
    },
    cooldownUntil: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'cooldown_until',
    },
  },
  {
    sequelize,
    modelName: 'WorldDistrictState',
    tableName: 'world_district_state',
    timestamps: true,
    underscored: true,
  }
);

export default WorldDistrictState;
