"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
const characterBaseFields_1 = require("./shared/characterBaseFields");
class CharacterWerewolf extends sequelize_1.Model {
}
CharacterWerewolf.init({
    ...characterBaseFields_1.baseCharacterPopulationColumns,
    auspiceId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    tribeId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    packName: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: true,
    },
    patronSpirit: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: true,
    },
    rage: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    renownGlory: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    renownHonor: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    renownWisdom: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    harano: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    hauglosk: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    currentForm: {
        type: sequelize_1.DataTypes.ENUM('HOMID', 'GLABRO', 'CRINOS', 'HISPO', 'LUPUS'),
        allowNull: false,
        defaultValue: 'HOMID',
    },
    touchstones: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: true,
    },
    tenets: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterWerewolf',
    tableName: 'character_werewolves',
    freezeTableName: true,
    timestamps: true,
    indexes: [
        ...characterBaseFields_1.baseCharacterPopulationIndexes,
        { fields: ['auspiceId'] },
        { fields: ['tribeId'] },
    ],
});
exports.default = CharacterWerewolf;
