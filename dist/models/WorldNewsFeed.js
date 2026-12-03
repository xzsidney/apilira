"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class WorldNewsFeed extends sequelize_1.Model {
}
WorldNewsFeed.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    channel: {
        type: sequelize_1.DataTypes.ENUM('TV_URGENT', 'GAZETA', 'SCHRECKNET'),
        allowNull: false,
    },
    headline: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    body: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    severity: {
        type: sequelize_1.DataTypes.ENUM('INFO', 'WARNING', 'CRITICAL'),
        allowNull: false,
        defaultValue: 'WARNING',
    },
    districtId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'district_id',
    },
    relatedCharacterId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'related_character_id',
    },
    relatedNpcSpecies: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: true,
        field: 'related_npc_species',
    },
    relatedNpcId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'related_npc_id',
    },
    sourceType: {
        type: sequelize_1.DataTypes.ENUM('AUTO_DIRECTOR', 'GM_MANUAL'),
        allowNull: false,
        defaultValue: 'AUTO_DIRECTOR',
        field: 'source_type',
    },
    ruleId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'rule_id',
    },
    incidentCount: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        field: 'incident_count',
    },
    idempotencyKey: {
        type: sequelize_1.DataTypes.STRING(180),
        allowNull: true,
        unique: true,
        field: 'idempotency_key',
    },
    expiresAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'expires_at',
    },
}, {
    sequelize: database_1.default,
    modelName: 'WorldNewsFeed',
    tableName: 'world_news_feed',
    timestamps: true,
    underscored: true,
});
exports.default = WorldNewsFeed;
