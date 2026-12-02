import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import { PopulationEntityType } from './CharacterEntityAttribute';

export interface CharacterEntityMeritFlawAttributes {
  id: string;
  entityType: PopulationEntityType;
  entityId: string;
  definitionMeritFlawId: string;
  details?: string | null;
}

export interface CharacterEntityMeritFlawCreationAttributes
  extends Optional<CharacterEntityMeritFlawAttributes, 'id' | 'details'> {}

class CharacterEntityMeritFlaw
  extends Model<CharacterEntityMeritFlawAttributes, CharacterEntityMeritFlawCreationAttributes>
  implements CharacterEntityMeritFlawAttributes
{
  declare id: string;
  declare entityType: PopulationEntityType;
  declare entityId: string;
  declare definitionMeritFlawId: string;
  declare details?: string | null;
}

CharacterEntityMeritFlaw.init(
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
    definitionMeritFlawId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    details: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CharacterEntityMeritFlaw',
    tableName: 'character_entity_merits_flaws',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_cemf_entity', fields: ['entityType', 'entityId'] },
      { name: 'idx_cemf_mf', fields: ['definitionMeritFlawId'] },
    ],
  }
);

export default CharacterEntityMeritFlaw;
