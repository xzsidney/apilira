import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import { PopulationEntityType } from './CharacterEntityAttribute';

export interface CharacterEntityEquipmentAttributes {
  id: string;
  entityType: PopulationEntityType;
  entityId: string;
  definitionEquipmentId: string;
  quantity: number;
  equipped: boolean;
}

export interface CharacterEntityEquipmentCreationAttributes
  extends Optional<CharacterEntityEquipmentAttributes, 'id' | 'quantity' | 'equipped'> {}

class CharacterEntityEquipment
  extends Model<CharacterEntityEquipmentAttributes, CharacterEntityEquipmentCreationAttributes>
  implements CharacterEntityEquipmentAttributes
{
  declare id: string;
  declare entityType: PopulationEntityType;
  declare entityId: string;
  declare definitionEquipmentId: string;
  declare quantity: number;
  declare equipped: boolean;
}

CharacterEntityEquipment.init(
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
    definitionEquipmentId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    equipped: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'CharacterEntityEquipment',
    tableName: 'character_entity_equipments',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_cee_entity', fields: ['entityType', 'entityId'] },
      { name: 'idx_cee_equip', fields: ['definitionEquipmentId'] },
    ],
  }
);

export default CharacterEntityEquipment;
