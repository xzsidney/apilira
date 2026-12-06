import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type CombatTargetType = 'SINGLE_ENEMY' | 'ALL_ENEMIES' | 'SELF' | 'ALL_ALLIES';
export type CombatDamageType = 'SUPERFICIAL' | 'AGGRAVATED' | 'WILLPOWER' | 'NONE';
export type CombatDamageFormula = 'FIXED_1' | 'WEAPON_DAMAGE' | 'STAT_SCALING' | 'MARGIN_PLUS_BONUS';
export type CombatEquipmentType =
  | 'ARMA_FOGO'
  | 'ARMA_BRANCA'
  | 'ARMA_ARREMESSO'
  | 'EXPLOSIVO';
export type CombatStatusEffect =
  | 'CHARMED'
  | 'HASTE'
  | 'FORTIFIED'
  | 'OBFUSCATED'
  | 'STUNNED'
  | 'VULNERABLE';

export interface DefinitionCombatSkillAttributes {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconKey: string;
  disciplineSlug?: string | null;
  minDisciplineLevel: number;
  minAttributeSlug?: string | null;
  minAttributeLevel: number;
  unlockCostXp: number;
  attributeSlug: string;
  skillSlug: string;
  targetType: CombatTargetType;
  cooldownTurns: number;
  rouseCost: number;
  damageType: CombatDamageType;
  baseDamageBonus: number;
  requiredEquipmentType?: CombatEquipmentType | null;
  damageFormula: CombatDamageFormula;
  atbShift: number;
  statusEffect?: CombatStatusEffect | null;
  statusDuration: number;
  statusValue?: number | null;
  isBasic: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DefinitionCombatSkillCreationAttributes
  extends Optional<
    DefinitionCombatSkillAttributes,
    | 'id'
    | 'iconKey'
    | 'disciplineSlug'
    | 'minDisciplineLevel'
    | 'minAttributeSlug'
    | 'minAttributeLevel'
    | 'unlockCostXp'
    | 'targetType'
    | 'cooldownTurns'
    | 'rouseCost'
    | 'damageType'
    | 'baseDamageBonus'
    | 'requiredEquipmentType'
    | 'damageFormula'
    | 'atbShift'
    | 'statusEffect'
    | 'statusDuration'
    | 'statusValue'
    | 'isBasic'
  > {}

export class DefinitionCombatSkill
  extends Model<DefinitionCombatSkillAttributes, DefinitionCombatSkillCreationAttributes>
  implements DefinitionCombatSkillAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare description: string;
  declare iconKey: string;
  declare disciplineSlug: string | null;
  declare minDisciplineLevel: number;
  declare minAttributeSlug: string | null;
  declare minAttributeLevel: number;
  declare unlockCostXp: number;
  declare attributeSlug: string;
  declare skillSlug: string;
  declare targetType: CombatTargetType;
  declare cooldownTurns: number;
  declare rouseCost: number;
  declare damageType: CombatDamageType;
  declare baseDamageBonus: number;
  declare requiredEquipmentType: CombatEquipmentType | null;
  declare damageFormula: CombatDamageFormula;
  declare atbShift: number;
  declare statusEffect: CombatStatusEffect | null;
  declare statusDuration: number;
  declare statusValue: number | null;
  declare isBasic: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

DefinitionCombatSkill.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    iconKey: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'swords',
      field: 'icon_key',
    },
    disciplineSlug: {
      type: DataTypes.STRING(40),
      allowNull: true,
      field: 'discipline_slug',
    },
    minDisciplineLevel: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      field: 'min_discipline_level',
    },
    minAttributeSlug: {
      type: DataTypes.STRING(40),
      allowNull: true,
      field: 'min_attribute_slug',
    },
    minAttributeLevel: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      field: 'min_attribute_level',
    },
    unlockCostXp: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'unlock_cost_xp',
    },
    attributeSlug: {
      type: DataTypes.STRING(40),
      allowNull: false,
      field: 'attribute_slug',
    },
    skillSlug: {
      type: DataTypes.STRING(40),
      allowNull: false,
      field: 'skill_slug',
    },
    targetType: {
      type: DataTypes.ENUM('SINGLE_ENEMY', 'ALL_ENEMIES', 'SELF', 'ALL_ALLIES'),
      allowNull: false,
      defaultValue: 'SINGLE_ENEMY',
      field: 'target_type',
    },
    cooldownTurns: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      field: 'cooldown_turns',
    },
    rouseCost: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      field: 'rouse_cost',
    },
    damageType: {
      type: DataTypes.ENUM('SUPERFICIAL', 'AGGRAVATED', 'WILLPOWER', 'NONE'),
      allowNull: false,
      defaultValue: 'SUPERFICIAL',
      field: 'damage_type',
    },
    baseDamageBonus: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      field: 'base_damage_bonus',
    },
    requiredEquipmentType: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'required_equipment_type',
    },
    damageFormula: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'MARGIN_PLUS_BONUS',
      field: 'damage_formula',
    },
    atbShift: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'atb_shift',
    },
    statusEffect: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'status_effect',
    },
    statusDuration: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      field: 'status_duration',
    },
    statusValue: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'status_value',
    },
    isBasic: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_basic',
    },
  },
  {
    sequelize,
    modelName: 'DefinitionCombatSkill',
    tableName: 'definition_combat_skills',
    timestamps: true,
  }
);

export default DefinitionCombatSkill;
