import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import { PopulationEntityType } from './CharacterEntityAttribute';

export interface CharacterEntityBackgroundAttributes {
  id: string;
  entityType: PopulationEntityType;
  entityId: string;
  definitionBackgroundId: string;
  value: number;
  details?: string | null;
}

export interface CharacterEntityBackgroundCreationAttributes
  extends Optional<CharacterEntityBackgroundAttributes, 'id' | 'value' | 'details'> {}

class CharacterEntityBackground
  extends Model<CharacterEntityBackgroundAttributes, CharacterEntityBackgroundCreationAttributes>
  implements CharacterEntityBackgroundAttributes
{
  declare id: string;
  declare entityType: PopulationEntityType;
  declare entityId: string;
  declare definitionBackgroundId: string;
  declare value: number;
  declare details?: string | null;
}

CharacterEntityBackground.init(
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
    definitionBackgroundId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    value: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    details: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CharacterEntityBackground',
    tableName: 'character_entity_backgrounds',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_ceb_entity', fields: ['entityType', 'entityId'] },
      {
        name: 'uniq_ceb_entity_bg',
        unique: true,
        fields: ['entityType', 'entityId', 'definitionBackgroundId'],
      },
    ],
  }
);

export default CharacterEntityBackground;
