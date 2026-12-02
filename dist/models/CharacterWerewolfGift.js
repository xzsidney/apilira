"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterWerewolfGift extends sequelize_1.Model {
}
CharacterWerewolfGift.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    characterWerewolfId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    definitionWerewolfGiftId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterWerewolfGift',
    tableName: 'character_werewolf_gifts',
    freezeTableName: true,
    timestamps: false,
    indexes: [
        { name: 'idx_cwg_werewolf', fields: ['characterWerewolfId'] },
        { name: 'idx_cwg_gift', fields: ['definitionWerewolfGiftId'] },
    ],
});
exports.default = CharacterWerewolfGift;
