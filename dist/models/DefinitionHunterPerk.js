"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionHunterPerk extends sequelize_1.Model {
}
DefinitionHunterPerk.init({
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
    edgeId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(120),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionHunterPerk',
    tableName: 'definition_hunter_perks',
    freezeTableName: true,
    timestamps: true,
    indexes: [{ fields: ['edgeId'] }],
});
exports.default = DefinitionHunterPerk;
