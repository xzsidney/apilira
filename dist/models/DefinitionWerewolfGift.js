"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionWerewolfGift extends sequelize_1.Model {
}
DefinitionWerewolfGift.init({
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
        type: sequelize_1.DataTypes.ENUM('NATIVE', 'AUSPICE', 'TRIBE'),
        allowNull: false,
    },
    auspiceId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    tribeId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    renownType: {
        type: sequelize_1.DataTypes.ENUM('GLORY', 'HONOR', 'WISDOM'),
        allowNull: false,
    },
    minRenown: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    cost: {
        type: sequelize_1.DataTypes.STRING(100),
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
    modelName: 'DefinitionWerewolfGift',
    tableName: 'definition_werewolf_gifts',
    freezeTableName: true,
    timestamps: true,
    indexes: [
        { fields: ['auspiceId'] },
        { fields: ['tribeId'] },
        { fields: ['category'] },
    ],
});
exports.default = DefinitionWerewolfGift;
