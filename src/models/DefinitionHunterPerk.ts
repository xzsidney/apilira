import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionHunterPerkAttributes {
  id: string;
  slug: string;
  edgeId: string;
  name: string;
  description?: string | null;
}

export interface DefinitionHunterPerkCreationAttributes
  extends Optional<DefinitionHunterPerkAttributes, 'id' | 'description'> {}

class DefinitionHunterPerk
  extends Model<DefinitionHunterPerkAttributes, DefinitionHunterPerkCreationAttributes>
  implements DefinitionHunterPerkAttributes
{
  declare id: string;
  declare slug: string;
  declare edgeId: string;
  declare name: string;
  declare description?: string | null;
}

DefinitionHunterPerk.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    edgeId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'DefinitionHunterPerk',
    tableName: 'definition_hunter_perks',
    freezeTableName: true,
    timestamps: true,
    indexes: [{ fields: ['edgeId'] }],
  }
);

export default DefinitionHunterPerk;
