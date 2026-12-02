"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionWerewolfTribe extends sequelize_1.Model {
}
DefinitionWerewolfTribe.init({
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
    patronSpirit: {
        type: sequelize_1.DataTypes.STRING(120),
        allowNull: false,
    },
    favoredRenown: {
        type: sequelize_1.DataTypes.ENUM('GLORY', 'HONOR', 'WISDOM'),
        allowNull: false,
    },
    favor: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    ban: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionWerewolfTribe',
    tableName: 'definition_werewolf_tribes',
    freezeTableName: true,
    timestamps: true,
});
exports.default = DefinitionWerewolfTribe;
