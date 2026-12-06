"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const db_1 = __importDefault(require("../config/db"));
class DefinitionMissionActionRule extends sequelize_1.Model {
}
DefinitionMissionActionRule.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    actionId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
        field: 'action_id',
    },
    conditionType: {
        type: sequelize_1.DataTypes.ENUM('IF_UNTRAINED', 'ON_SUCCESS', 'ON_MESSY_CRITICAL', 'ON_FAILURE', 'ON_CRITICAL_FAILURE'),
        allowNull: false,
        field: 'condition_type',
    },
    difficultyOverride: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
        field: 'difficulty_override',
    },
    minSuccessesOverride: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
        field: 'min_successes_override',
    },
    hungerDelta: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'hunger_delta',
    },
    hungerDeltaPerSuccess: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'hunger_delta_per_success',
    },
    setHungerTo: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
        field: 'set_hunger_to',
    },
    stainsDelta: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'stains_delta',
    },
    triggerRemorseCheck: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'trigger_remorse_check',
    },
    applyTag: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: true,
        defaultValue: null,
        field: 'apply_tag',
    },
    triggerSoftDeath: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'trigger_soft_death',
    },
    allowCriticalWithoutHunger: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'allow_critical_without_hunger',
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'is_active',
    },
}, {
    sequelize: db_1.default,
    modelName: 'DefinitionMissionActionRule',
    tableName: 'definition_mission_action_rules',
    timestamps: true,
});
exports.default = DefinitionMissionActionRule;
