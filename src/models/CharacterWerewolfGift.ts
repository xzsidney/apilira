import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface CharacterWerewolfGiftAttributes {
  id: string;
  characterWerewolfId: string;
  definitionWerewolfGiftId: string;
}

export interface CharacterWerewolfGiftCreationAttributes
  extends Optional<CharacterWerewolfGiftAttributes, 'id'> {}

class CharacterWerewolfGift
  extends Model<CharacterWerewolfGiftAttributes, CharacterWerewolfGiftCreationAttributes>
  implements CharacterWerewolfGiftAttributes
{
  declare id: string;
  declare characterWerewolfId: string;
  declare definitionWerewolfGiftId: string;
}

CharacterWerewolfGift.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    characterWerewolfId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    definitionWerewolfGiftId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'CharacterWerewolfGift',
    tableName: 'character_werewolf_gifts',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_cwg_werewolf', fields: ['characterWerewolfId'] },
      { name: 'idx_cwg_gift', fields: ['definitionWerewolfGiftId'] },
    ],
  }
);

export default CharacterWerewolfGift;
