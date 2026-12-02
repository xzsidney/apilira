"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
const characterBaseFields_1 = require("./shared/characterBaseFields");
class CharacterMage extends sequelize_1.Model {
}
CharacterMage.init({
    ...characterBaseFields_1.baseCharacterPopulationColumns,
    traditionId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    essence: {
        type: sequelize_1.DataTypes.ENUM('DYNAMIC', 'STATIC', 'PRIMORDIAL', 'QUESTING'),
        allowNull: false,
        defaultValue: 'QUESTING',
    },
    paradigm: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    practice: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    focusJson: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: true,
    },
    arete: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    quintessence: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    paradox: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    cabalName: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: true,
    },
    seekerGoal: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterMage',
    tableName: 'character_mages',
    freezeTableName: true,
    timestamps: true,
    indexes: [
        ...characterBaseFields_1.baseCharacterPopulationIndexes,
        { fields: ['traditionId'] },
    ],
});
exports.default = CharacterMage;
