"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterWerewolfRite extends sequelize_1.Model {
}
CharacterWerewolfRite.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    characterWerewolfId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    definitionWerewolfRiteId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterWerewolfRite',
    tableName: 'character_werewolf_rites',
    freezeTableName: true,
    timestamps: false,
    indexes: [
        { name: 'idx_cwr_werewolf', fields: ['characterWerewolfId'] },
        { name: 'idx_cwr_rite', fields: ['definitionWerewolfRiteId'] },
    ],
});
exports.default = CharacterWerewolfRite;
