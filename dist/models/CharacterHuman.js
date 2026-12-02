"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
const characterBaseFields_1 = require("./shared/characterBaseFields");
class CharacterHuman extends sequelize_1.Model {
}
CharacterHuman.init({
    ...characterBaseFields_1.baseCharacterPopulationColumns,
    occupation: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: true,
    },
    wealthTier: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    resonanceId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    resonanceIntensity: {
        type: sequelize_1.DataTypes.ENUM('FLEETING', 'INTENSE', 'ACUTE'),
        allowNull: false,
        defaultValue: 'FLEETING',
    },
    supernaturalAwareness: {
        type: sequelize_1.DataTypes.ENUM('OBLIVIOUS', 'SUSPICIOUS', 'AWARE'),
        allowNull: false,
        defaultValue: 'OBLIVIOUS',
    },
    isGhoul: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    domitorVampireId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    ghoulDisciplineId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterHuman',
    tableName: 'character_humans',
    freezeTableName: true,
    timestamps: true,
    indexes: [
        ...characterBaseFields_1.baseCharacterPopulationIndexes,
        { fields: ['resonanceId'] },
        { fields: ['domitorVampireId'] },
        { fields: ['isGhoul'] },
    ],
});
exports.default = CharacterHuman;
