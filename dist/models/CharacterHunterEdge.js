"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterHunterEdge extends sequelize_1.Model {
}
CharacterHunterEdge.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    characterHunterId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    definitionHunterEdgeId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    perkIdsJson: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterHunterEdge',
    tableName: 'character_hunter_edges',
    freezeTableName: true,
    timestamps: false,
    indexes: [
        { name: 'idx_che_hunter', fields: ['characterHunterId'] },
        { name: 'idx_che_edge', fields: ['definitionHunterEdgeId'] },
    ],
});
exports.default = CharacterHunterEdge;
