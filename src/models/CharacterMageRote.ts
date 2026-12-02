import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface CharacterMageRoteAttributes {
  id: string;
  characterMageId: string;
  definitionMageRoteId: string;
}

export interface CharacterMageRoteCreationAttributes
  extends Optional<CharacterMageRoteAttributes, 'id'> {}

class CharacterMageRote
  extends Model<CharacterMageRoteAttributes, CharacterMageRoteCreationAttributes>
  implements CharacterMageRoteAttributes
{
  declare id: string;
  declare characterMageId: string;
  declare definitionMageRoteId: string;
}

CharacterMageRote.init(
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
    definitionMageRoteId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'CharacterMageRote',
    tableName: 'character_mage_rotes',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_cmr_mage', fields: ['characterMageId'] },
      { name: 'idx_cmr_rote', fields: ['definitionMageRoteId'] },
    ],
  }
);

export default CharacterMageRote;
