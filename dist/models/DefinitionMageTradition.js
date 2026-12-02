"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionMageTradition extends sequelize_1.Model {
}
DefinitionMageTradition.init({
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
    factionGroup: {
        type: sequelize_1.DataTypes.ENUM('TRADITION', 'TECHNOCRACY', 'DISPARATE', 'ORPHAN'),
        allowNull: false,
    },
    affinitySphere: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: false,
    },
    defaultParadigm: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionMageTradition',
    tableName: 'definition_mage_traditions',
    freezeTableName: true,
    timestamps: true,
    indexes: [{ fields: ['factionGroup'] }],
});
exports.default = DefinitionMageTradition;
