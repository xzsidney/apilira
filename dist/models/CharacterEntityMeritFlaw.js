"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterEntityMeritFlaw extends sequelize_1.Model {
}
CharacterEntityMeritFlaw.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    entityType: {
        type: sequelize_1.DataTypes.ENUM('HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'),
        allowNull: false,
    },
    entityId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    definitionMeritFlawId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    details: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterEntityMeritFlaw',
    tableName: 'character_entity_merits_flaws',
    freezeTableName: true,
    timestamps: false,
    indexes: [
        { name: 'idx_cemf_entity', fields: ['entityType', 'entityId'] },
        { name: 'idx_cemf_mf', fields: ['definitionMeritFlawId'] },
    ],
});
exports.default = CharacterEntityMeritFlaw;
