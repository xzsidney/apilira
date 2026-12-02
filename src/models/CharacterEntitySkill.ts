import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import { PopulationEntityType } from './CharacterEntityAttribute';

export interface CharacterEntitySkillAttributes {
  id: string;
  entityType: PopulationEntityType;
  entityId: string;
  definitionSkillId: string;
  value: number;
  specialty?: string | null;
}

export interface CharacterEntitySkillCreationAttributes
  extends Optional<CharacterEntitySkillAttributes, 'id' | 'value' | 'specialty'> {}

class CharacterEntitySkill
  extends Model<CharacterEntitySkillAttributes, CharacterEntitySkillCreationAttributes>
  implements CharacterEntitySkillAttributes
{
  declare id: string;
  declare entityType: PopulationEntityType;
  declare entityId: string;
  declare definitionSkillId: string;
  declare value: number;
  declare specialty?: string | null;
}

CharacterEntitySkill.init(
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
    definitionSkillId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    value: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    specialty: {
      type: DataTypes.STRING(140),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CharacterEntitySkill',
    tableName: 'character_entity_skills',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_ces_entity', fields: ['entityType', 'entityId'] },
      {
        name: 'uniq_ces_entity_skill',
        unique: true,
        fields: ['entityType', 'entityId', 'definitionSkillId'],
      },
    ],
  }
);

export default CharacterEntitySkill;
