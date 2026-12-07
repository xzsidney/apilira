"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterCombatSkill = void 0;
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterCombatSkill extends sequelize_1.Model {
}
exports.CharacterCombatSkill = CharacterCombatSkill;
CharacterCombatSkill.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    characterVampireId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
        field: 'character_vampire_id',
        references: { model: 'character_vampires', key: 'id' },
        onDelete: 'CASCADE',
    },
    combatSkillId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
        field: 'combat_skill_id',
        references: { model: 'definition_combat_skills', key: 'id' },
        onDelete: 'CASCADE',
    },
    isEquipped: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_equipped',
    },
    slotOrder: {
        type: sequelize_1.DataTypes.TINYINT,
        allowNull: true,
        field: 'slot_order',
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterCombatSkill',
    tableName: 'character_combat_skills',
    timestamps: true,
});
exports.default = CharacterCombatSkill;
