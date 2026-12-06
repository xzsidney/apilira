"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefinitionCombatSkill = void 0;
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionCombatSkill extends sequelize_1.Model {
}
exports.DefinitionCombatSkill = DefinitionCombatSkill;
DefinitionCombatSkill.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    slug: {
        type: sequelize_1.DataTypes.STRING(60),
        allowNull: false,
        unique: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    iconKey: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: false,
        defaultValue: 'swords',
        field: 'icon_key',
    },
    disciplineSlug: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: true,
        field: 'discipline_slug',
    },
    minDisciplineLevel: {
        type: sequelize_1.DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
        field: 'min_discipline_level',
    },
    minAttributeSlug: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: true,
        field: 'min_attribute_slug',
    },
    minAttributeLevel: {
        type: sequelize_1.DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
        field: 'min_attribute_level',
    },
    unlockCostXp: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'unlock_cost_xp',
    },
    attributeSlug: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: false,
        field: 'attribute_slug',
    },
    skillSlug: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: false,
        field: 'skill_slug',
    },
    targetType: {
        type: sequelize_1.DataTypes.ENUM('SINGLE_ENEMY', 'ALL_ENEMIES', 'SELF', 'ALL_ALLIES'),
        allowNull: false,
        defaultValue: 'SINGLE_ENEMY',
        field: 'target_type',
    },
    cooldownTurns: {
        type: sequelize_1.DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
        field: 'cooldown_turns',
    },
    rouseCost: {
        type: sequelize_1.DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
        field: 'rouse_cost',
    },
    damageType: {
        type: sequelize_1.DataTypes.ENUM('SUPERFICIAL', 'AGGRAVATED', 'WILLPOWER', 'NONE'),
        allowNull: false,
        defaultValue: 'SUPERFICIAL',
        field: 'damage_type',
    },
    baseDamageBonus: {
        type: sequelize_1.DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
        field: 'base_damage_bonus',
    },
    requiredEquipmentType: {
        type: sequelize_1.DataTypes.STRING(30),
        allowNull: true,
        field: 'required_equipment_type',
    },
    damageFormula: {
        type: sequelize_1.DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'MARGIN_PLUS_BONUS',
        field: 'damage_formula',
    },
    atbShift: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'atb_shift',
    },
    statusEffect: {
        type: sequelize_1.DataTypes.STRING(30),
        allowNull: true,
        field: 'status_effect',
    },
    statusDuration: {
        type: sequelize_1.DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
        field: 'status_duration',
    },
    statusValue: {
        type: sequelize_1.DataTypes.DECIMAL(5, 2),
        allowNull: true,
        field: 'status_value',
    },
    isBasic: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_basic',
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionCombatSkill',
    tableName: 'definition_combat_skills',
    timestamps: true,
});
exports.default = DefinitionCombatSkill;
