"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionHunterEdge extends sequelize_1.Model {
}
DefinitionHunterEdge.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    slug: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
        unique: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(120),
        allowNull: false,
    },
    category: {
        type: sequelize_1.DataTypes.ENUM('ASSETS', 'APTITUDES', 'ENDOWMENTS'),
        allowNull: false,
    },
    dicePool: {
        type: sequelize_1.DataTypes.STRING(160),
        allowNull: true,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionHunterEdge',
    tableName: 'definition_hunter_edges',
    freezeTableName: true,
    timestamps: true,
    indexes: [{ fields: ['category'] }],
});
exports.default = DefinitionHunterEdge;
