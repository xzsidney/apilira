import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionMageSphereAttributes {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
}

export interface DefinitionMageSphereCreationAttributes
  extends Optional<DefinitionMageSphereAttributes, 'id' | 'description'> {}

class DefinitionMageSphere
  extends Model<DefinitionMageSphereAttributes, DefinitionMageSphereCreationAttributes>
  implements DefinitionMageSphereAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare description?: string | null;
}

DefinitionMageSphere.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'DefinitionMageSphere',
    tableName: 'definition_mage_spheres',
    freezeTableName: true,
    timestamps: true,
  }
);

export default DefinitionMageSphere;
