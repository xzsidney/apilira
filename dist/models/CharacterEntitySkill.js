"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterEntitySkill extends sequelize_1.Model {
}
CharacterEntitySkill.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    entityType: {
        type: sequelize_1.DataTypes.ENUM('HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'),
        allowNull: false,
    },
    entityId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    definitionSkillId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    value: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    specialty: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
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
});
exports.default = CharacterEntitySkill;
