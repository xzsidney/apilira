"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefinitionArena = void 0;
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionArena extends sequelize_1.Model {
}
exports.DefinitionArena = DefinitionArena;
DefinitionArena.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    slug: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: false,
        unique: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(120),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    backdropUrl: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
        field: 'backdrop_url',
    },
    floorUrl: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
        field: 'floor_url',
    },
    backdropTranslateY: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: -25,
        field: 'backdrop_translate_y',
    },
    floorTranslateY: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        field: 'floor_translate_y',
    },
    playerLeftPct: {
        type: sequelize_1.DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 28,
        field: 'player_left_pct',
    },
    playerBottomPct: {
        type: sequelize_1.DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 26,
        field: 'player_bottom_pct',
    },
    playerScale: {
        type: sequelize_1.DataTypes.DECIMAL(4, 2),
        allowNull: false,
        defaultValue: 1.42,
        field: 'player_scale',
    },
    enemyLeftPct: {
        type: sequelize_1.DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 72,
        field: 'enemy_left_pct',
    },
    enemyBottomPct: {
        type: sequelize_1.DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 28,
        field: 'enemy_bottom_pct',
    },
    enemyScale: {
        type: sequelize_1.DataTypes.DECIMAL(4, 2),
        allowNull: false,
        defaultValue: 1.32,
        field: 'enemy_scale',
    },
    playerFlipX: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'player_flip_x',
    },
    enemyFlipX: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'enemy_flip_x',
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'is_active',
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionArena',
    tableName: 'definition_arenas',
    freezeTableName: true,
    underscored: true,
    timestamps: true,
});
exports.default = DefinitionArena;
