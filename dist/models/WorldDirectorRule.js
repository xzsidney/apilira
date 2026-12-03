"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class WorldDirectorRule extends sequelize_1.Model {
}
WorldDirectorRule.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(160),
        allowNull: false,
    },
    triggerEvent: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: false,
        field: 'trigger_event',
    },
    targetMissionId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'target_mission_id',
    },
    targetDistrictId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'target_district_id',
    },
    channel: {
        type: sequelize_1.DataTypes.ENUM('TV_URGENT', 'GAZETA', 'SCHRECKNET'),
        allowNull: false,
    },
    severity: {
        type: sequelize_1.DataTypes.ENUM('INFO', 'WARNING', 'CRITICAL'),
        allowNull: false,
        defaultValue: 'WARNING',
    },
    headlineTemplates: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
        field: 'headline_templates',
    },
    bodyTemplates: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
        field: 'body_templates',
    },
    applyTagCode: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: true,
        field: 'apply_tag_code',
    },
    tagDurationMinutes: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
        field: 'tag_duration_minutes',
    },
    heatDelta: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'heat_delta',
    },
    cooldownMinutes: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 60,
        field: 'cooldown_minutes',
    },
    unlockCleanupMissionId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'unlock_cleanup_mission_id',
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'is_active',
    },
}, {
    sequelize: database_1.default,
    modelName: 'WorldDirectorRule',
    tableName: 'world_director_rules',
    timestamps: true,
    underscored: true,
});
exports.default = WorldDirectorRule;
