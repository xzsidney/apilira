"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterEntityEquipment extends sequelize_1.Model {
}
CharacterEntityEquipment.init({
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
    definitionEquipmentId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    quantity: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    equipped: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
}, {
    sequelize: database_1.default,
    modelName: 'CharacterEntityEquipment',
    tableName: 'character_entity_equipments',
    freezeTableName: true,
    timestamps: false,
    indexes: [
        { name: 'idx_cee_entity', fields: ['entityType', 'entityId'] },
        { name: 'idx_cee_equip', fields: ['definitionEquipmentId'] },
    ],
});
exports.default = CharacterEntityEquipment;
