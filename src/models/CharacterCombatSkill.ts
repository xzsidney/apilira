import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface CharacterCombatSkillAttributes {
  id: string;
  characterVampireId: string;
  combatSkillId: string;
  isEquipped: boolean;
  slotOrder?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CharacterCombatSkillCreationAttributes
  extends Optional<CharacterCombatSkillAttributes, 'id' | 'isEquipped' | 'slotOrder'> {}

export class CharacterCombatSkill
  extends Model<CharacterCombatSkillAttributes, CharacterCombatSkillCreationAttributes>
  implements CharacterCombatSkillAttributes
{
  declare id: string;
  declare characterVampireId: string;
  declare combatSkillId: string;
  declare isEquipped: boolean;
  declare slotOrder: number | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CharacterCombatSkill.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    characterVampireId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: 'character_vampire_id',
      references: { model: 'character_vampires', key: 'id' },
      onDelete: 'CASCADE',
    },
    combatSkillId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: 'combat_skill_id',
      references: { model: 'definition_combat_skills', key: 'id' },
      onDelete: 'CASCADE',
    },
    isEquipped: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_equipped',
    },
    slotOrder: {
      type: DataTypes.TINYINT,
      allowNull: true,
      field: 'slot_order',
    },
  },
  {
    sequelize,
    modelName: 'CharacterCombatSkill',
    tableName: 'character_combat_skills',
    timestamps: true,
  }
);

export default CharacterCombatSkill;
