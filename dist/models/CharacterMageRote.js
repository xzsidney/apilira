"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterMageRote extends sequelize_1.Model {
}
CharacterMageRote.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    characterMageId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    definitionMageRoteId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterMageRote',
    tableName: 'character_mage_rotes',
    freezeTableName: true,
    timestamps: false,
    indexes: [
        { name: 'idx_cmr_mage', fields: ['characterMageId'] },
        { name: 'idx_cmr_rote', fields: ['definitionMageRoteId'] },
    ],
});
exports.default = CharacterMageRote;
