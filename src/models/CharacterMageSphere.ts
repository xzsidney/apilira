import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface CharacterMageSphereAttributes {
  id: string;
  characterMageId: string;
  definitionMageSphereId: string;
  value: number;
}

export interface CharacterMageSphereCreationAttributes
  extends Optional<CharacterMageSphereAttributes, 'id' | 'value'> {}

class CharacterMageSphere
  extends Model<CharacterMageSphereAttributes, CharacterMageSphereCreationAttributes>
  implements CharacterMageSphereAttributes
{
  declare id: string;
  declare characterMageId: string;
  declare definitionMageSphereId: string;
  declare value: number;
}

CharacterMageSphere.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    characterMageId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    definitionMageSphereId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    value: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    sequelize,
    modelName: 'CharacterMageSphere',
    tableName: 'character_mage_spheres',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_cms_mage', fields: ['characterMageId'] },
      { name: 'idx_cms_sphere', fields: ['definitionMageSphereId'] },
    ],
  }
);

export default CharacterMageSphere;
