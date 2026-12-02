"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class CharacterMageSphere extends sequelize_1.Model {
}
CharacterMageSphere.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    characterMageId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
    },
    definitionMageSphereId: {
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
    modelName: 'CharacterMageSphere',
    tableName: 'character_mage_spheres',
    freezeTableName: true,
    timestamps: false,
    indexes: [
        { name: 'idx_cms_mage', fields: ['characterMageId'] },
        { name: 'idx_cms_sphere', fields: ['definitionMageSphereId'] },
    ],
});
exports.default = CharacterMageSphere;
