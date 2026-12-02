"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
const characterBaseFields_1 = require("./shared/characterBaseFields");
class CharacterHunter extends sequelize_1.Model {
}
CharacterHunter.init({
    ...characterBaseFields_1.baseCharacterPopulationColumns,
    creedId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    drive: {
        type: sequelize_1.DataTypes.ENUM('CURIOSITY', 'VENGEANCE', 'OATH', 'GREED', 'PRIDE', 'ENVY', 'ATONEMENT'),
        allowNull: false,
        defaultValue: 'CURIOSITY',
    },
    redemption: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    cellName: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: true,
    },
    ambition: {
        type: sequelize_1.DataTypes.STRING(200),
        allowNull: true,
    },
    desire: {
        type: sequelize_1.DataTypes.STRING(200),
        allowNull: true,
    },
    desperation: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    danger: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    touchstones: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterHunter',
    tableName: 'character_hunters',
    freezeTableName: true,
    timestamps: true,
    indexes: [
        ...characterBaseFields_1.baseCharacterPopulationIndexes,
        { fields: ['creedId'] },
    ],
});
exports.default = CharacterHunter;
