"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterStatusTag extends sequelize_1.Model {
}
CharacterStatusTag.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    characterId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
        field: 'character_id',
    },
    tagCode: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: false,
        field: 'tag_code',
    },
    label: {
        type: sequelize_1.DataTypes.STRING(120),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    severity: {
        type: sequelize_1.DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
        allowNull: false,
        defaultValue: 'MEDIUM',
    },
    blocksStreetOps: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'blocks_street_ops',
    },
    difficultyModifier: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'difficulty_modifier',
    },
    districtId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'district_id',
    },
    sourceNewsId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'source_news_id',
    },
    cleanupMissionId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'cleanup_mission_id',
    },
    status: {
        type: sequelize_1.DataTypes.ENUM('ACTIVE', 'CLEARED', 'EXPIRED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
    },
    expiresAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'expires_at',
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterStatusTag',
    tableName: 'character_status_tags',
    timestamps: true,
    underscored: true,
});
exports.default = CharacterStatusTag;
