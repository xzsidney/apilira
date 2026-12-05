"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class DefinitionAction extends sequelize_1.Model {
}
DefinitionAction.init({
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
    category: {
        type: sequelize_1.DataTypes.ENUM('FISICA_MOVIMENTO', 'SOCIAL_AFETIVA', 'MENTAL_COGNITIVA', 'COMUNICACAO', 'TECNICA_CRIACAO', 'SOBRENATURAL_V5'),
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    synonyms: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
        get() {
            const raw = this.getDataValue('synonyms');
            if (Array.isArray(raw))
                return raw;
            if (typeof raw === 'string') {
                try {
                    const parsed = JSON.parse(raw);
                    return Array.isArray(parsed) ? parsed : [];
                }
                catch {
                    return [];
                }
            }
            return [];
        },
    },
    attributeSlug: {
        type: sequelize_1.DataTypes.STRING(60),
        allowNull: false,
        field: 'attribute_slug',
    },
    skillSlug: {
        type: sequelize_1.DataTypes.STRING(60),
        allowNull: true,
        field: 'skill_slug',
    },
    disciplineSlug: {
        type: sequelize_1.DataTypes.STRING(60),
        allowNull: true,
        field: 'discipline_slug',
    },
    requiresRoll: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'requires_roll',
    },
    defaultDifficulty: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 2,
        field: 'default_difficulty',
    },
    masqueradeRisk: {
        type: sequelize_1.DataTypes.ENUM('NONE', 'LOW', 'MEDIUM', 'HIGH'),
        allowNull: false,
        defaultValue: 'NONE',
        field: 'masquerade_risk',
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'is_active',
    },
}, {
    sequelize: database_1.default,
    modelName: 'DefinitionAction',
    tableName: 'definition_actions',
    freezeTableName: true,
    timestamps: true,
    underscored: true,
    indexes: [
        { fields: ['category'] },
        { fields: ['attribute_slug'] },
        { fields: ['skill_slug'] },
        { fields: ['is_active'] },
    ],
});
exports.default = DefinitionAction;
