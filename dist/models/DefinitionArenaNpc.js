"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefinitionArenaNpc = void 0;
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionArenaNpc extends sequelize_1.Model {
}
exports.DefinitionArenaNpc = DefinitionArenaNpc;
DefinitionArenaNpc.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    arenaId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
        field: 'arena_id',
        references: {
            model: 'definition_arenas',
            key: 'id',
        },
        onDelete: 'CASCADE',
    },
    slotOrder: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        field: 'slot_order',
    },
    species: {
        type: sequelize_1.DataTypes.STRING(20),
        allowNull: false,
    },
    npcId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
        field: 'npc_id',
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionArenaNpc',
    tableName: 'definition_arena_npcs',
    freezeTableName: true,
    underscored: true,
    timestamps: true,
});
exports.default = DefinitionArenaNpc;
