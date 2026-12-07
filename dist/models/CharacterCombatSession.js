"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterCombatSession = void 0;
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterCombatSession extends sequelize_1.Model {
}
exports.CharacterCombatSession = CharacterCombatSession;
CharacterCombatSession.init({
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
    contextType: {
        type: sequelize_1.DataTypes.ENUM('AFK_MISSION', 'CHRONICLE_NODE', 'TRAINING'),
        allowNull: false,
        defaultValue: 'AFK_MISSION',
        field: 'context_type',
    },
    contextRefId: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: true,
        field: 'context_ref_id',
    },
    enemiesJson: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: false,
        field: 'enemies_json',
    },
    status: {
        type: sequelize_1.DataTypes.ENUM('ACTIVE', 'VICTORY', 'DEFEAT', 'ABANDONED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
    },
    resultJson: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: true,
        field: 'result_json',
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterCombatSession',
    tableName: 'character_combat_sessions',
    timestamps: true,
});
exports.default = CharacterCombatSession;
