import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionWerewolfAuspiceAttributes {
  id: string;
  slug: string;
  name: string;
  moonPhase: string;
  roleSummary: string;
  description?: string | null;
}

export interface DefinitionWerewolfAuspiceCreationAttributes
  extends Optional<DefinitionWerewolfAuspiceAttributes, 'id' | 'description'> {}

class DefinitionWerewolfAuspice
  extends Model<DefinitionWerewolfAuspiceAttributes, DefinitionWerewolfAuspiceCreationAttributes>
  implements DefinitionWerewolfAuspiceAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare moonPhase: string;
  declare roleSummary: string;
  declare description?: string | null;
}

DefinitionWerewolfAuspice.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    moonPhase: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    roleSummary: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'DefinitionWerewolfAuspice',
    tableName: 'definition_werewolf_auspices',
    freezeTableName: true,
    timestamps: true,
  }
);

export default DefinitionWerewolfAuspice;
