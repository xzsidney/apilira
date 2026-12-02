import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionHunterCreedAttributes {
  id: string;
  slug: string;
  name: string;
  field: string;
  desperationBonus?: string | null;
  description?: string | null;
}

export interface DefinitionHunterCreedCreationAttributes
  extends Optional<DefinitionHunterCreedAttributes, 'id' | 'desperationBonus' | 'description'> {}

class DefinitionHunterCreed
  extends Model<DefinitionHunterCreedAttributes, DefinitionHunterCreedCreationAttributes>
  implements DefinitionHunterCreedAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare field: string;
  declare desperationBonus?: string | null;
  declare description?: string | null;
}

DefinitionHunterCreed.init(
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
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    field: {
      type: DataTypes.STRING(160),
      allowNull: false,
    },
    desperationBonus: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'DefinitionHunterCreed',
    tableName: 'definition_hunter_creeds',
    freezeTableName: true,
    timestamps: true,
  }
);

export default DefinitionHunterCreed;
