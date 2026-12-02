"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionMageRote extends sequelize_1.Model {
}
DefinitionMageRote.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    slug: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
        unique: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(120),
        allowNull: false,
    },
    traditionId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    requiredSpheresJson: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: false,
    },
    isVulgarLikely: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionMageRote',
    tableName: 'definition_mage_rotes',
    freezeTableName: true,
    timestamps: true,
    indexes: [{ fields: ['traditionId'] }],
});
exports.default = DefinitionMageRote;
