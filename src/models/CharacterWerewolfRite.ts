import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface CharacterWerewolfRiteAttributes {
  id: string;
  characterWerewolfId: string;
  definitionWerewolfRiteId: string;
}

export interface CharacterWerewolfRiteCreationAttributes
  extends Optional<CharacterWerewolfRiteAttributes, 'id'> {}

class CharacterWerewolfRite
  extends Model<CharacterWerewolfRiteAttributes, CharacterWerewolfRiteCreationAttributes>
  implements CharacterWerewolfRiteAttributes
{
  declare id: string;
  declare characterWerewolfId: string;
  declare definitionWerewolfRiteId: string;
}

CharacterWerewolfRite.init(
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
    definitionWerewolfRiteId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'CharacterWerewolfRite',
    tableName: 'character_werewolf_rites',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_cwr_werewolf', fields: ['characterWerewolfId'] },
      { name: 'idx_cwr_rite', fields: ['definitionWerewolfRiteId'] },
    ],
  }
);

export default CharacterWerewolfRite;
