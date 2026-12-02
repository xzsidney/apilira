import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type PopulationEntityType = 'HUMAN' | 'HUNTER' | 'WEREWOLF' | 'MAGE';

export interface CharacterEntityAttributeAttributes {
  id: string;
  entityType: PopulationEntityType;
  entityId: string;
  definitionAttributeId: string;
  value: number;
}

export interface CharacterEntityAttributeCreationAttributes
  extends Optional<CharacterEntityAttributeAttributes, 'id' | 'value'> {}

class CharacterEntityAttribute
  extends Model<CharacterEntityAttributeAttributes, CharacterEntityAttributeCreationAttributes>
  implements CharacterEntityAttributeAttributes
{
  declare id: string;
  declare entityType: PopulationEntityType;
  declare entityId: string;
  declare definitionAttributeId: string;
  declare value: number;
}

CharacterEntityAttribute.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    entityType: {
      type: DataTypes.ENUM('HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'),
      allowNull: false,
    },
    entityId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    definitionAttributeId: {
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
    modelName: 'CharacterEntityAttribute',
    tableName: 'character_entity_attributes',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_cea_entity', fields: ['entityType', 'entityId'] },
      {
        name: 'uniq_cea_entity_attr',
        unique: true,
        fields: ['entityType', 'entityId', 'definitionAttributeId'],
      },
    ],
  }
);

export default CharacterEntityAttribute;
