"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterEntityAttribute extends sequelize_1.Model {
}
CharacterEntityAttribute.init({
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
    definitionAttributeId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    value: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterEntityAttribute',
    tableName: 'character_entity_attributes',
    freezeTableName: true,
    timestamps: false,
    indexes: [
        { name: 'idx_cea_entity', fields: ['entityType', 'entityId'] },
        {
            name: 'uniq_cea_entity_attr',
            unique: true,
            fields: ['entityType', 'entityId', 'definitionAttributeId'],
        },
    ],
});
exports.default = CharacterEntityAttribute;
