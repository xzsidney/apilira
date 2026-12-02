"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionStoryTheme extends sequelize_1.Model {
}
DefinitionStoryTheme.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    slug: {
        type: sequelize_1.DataTypes.STRING(80),
        allowNull: false,
        unique: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(120),
        allowNull: false,
    },
    actionType: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: false,
        defaultValue: 'dialogue',
    },
    backdropType: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: false,
        defaultValue: 'alley',
    },
    atmosphereType: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: false,
        defaultValue: 'rain',
    },
    defaultRightActor: {
        type: sequelize_1.DataTypes.STRING(40),
        allowNull: false,
        defaultValue: 'none',
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionStoryTheme',
    tableName: 'definition_story_themes',
    timestamps: true,
});
exports.default = DefinitionStoryTheme;
