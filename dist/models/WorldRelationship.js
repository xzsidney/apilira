"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class WorldRelationship extends sequelize_1.Model {
}
WorldRelationship.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    sourceType: {
        type: sequelize_1.DataTypes.ENUM('VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'),
        allowNull: false,
    },
    sourceId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    targetType: {
        type: sequelize_1.DataTypes.ENUM('VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'),
        allowNull: false,
    },
    targetId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    relationType: {
        type: sequelize_1.DataTypes.ENUM('ALLY', 'CONTACT', 'ENEMY', 'SIRE', 'DOMITOR', 'FAMILY', 'PACKMATE', 'CABAL', 'CELL', 'HUNTER_TARGET', 'RIVAL'),
        allowNull: false,
    },
    affinity: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    notesJson: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'WorldRelationship',
    tableName: 'world_relationships',
    freezeTableName: true,
    timestamps: true,
    indexes: [
        { name: 'idx_wr_source', fields: ['sourceType', 'sourceId'] },
        { name: 'idx_wr_target', fields: ['targetType', 'targetId'] },
    ],
});
exports.default = WorldRelationship;
