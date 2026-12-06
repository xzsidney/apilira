"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.baseCharacterPopulationIndexes = exports.baseCharacterPopulationColumns = void 0;
const sequelize_1 = require("sequelize");
exports.baseCharacterPopulationColumns = {
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    isNpc: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    name: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: false,
    },
    title: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: true,
    },
    concept: {
        type: sequelize_1.DataTypes.STRING(180),
        allowNull: true,
    },
    chronicle: {
        type: sequelize_1.DataTypes.STRING(140),
        allowNull: true,
    },
    appearance: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    avatarUrl: {
        type: sequelize_1.DataTypes.TEXT('long'),
        allowNull: true,
    },
    combatSpriteUrl: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
        field: 'combat_sprite_url',
    },
    history: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    healthMax: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 5,
    },
    healthDamageSuperficial: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    healthDamageAggravated: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    willpowerMax: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 5,
    },
    willpowerDamageSuperficial: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    willpowerDamageAggravated: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    experienceTotal: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    experienceSpent: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    money: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 500,
    },
    homeLocationId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    currentLocationId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
    },
    activeSchedule: {
        type: sequelize_1.DataTypes.ENUM('DAY', 'NIGHT', 'BOTH'),
        allowNull: false,
        defaultValue: 'BOTH',
    },
    status: {
        type: sequelize_1.DataTypes.ENUM('ALIVE', 'INJURED', 'MISSING', 'TORPOR', 'DEAD'),
        allowNull: false,
        defaultValue: 'ALIVE',
    },
    threatTier: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    isUnique: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
    },
    tagsJson: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: true,
    },
    isProtected: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_protected',
    },
    killedByCharacterId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'killed_by_character_id',
    },
    diedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'died_at',
    },
    deathDistrictId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: true,
        field: 'death_district_id',
    },
    deathCause: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
        field: 'death_cause',
    },
};
exports.baseCharacterPopulationIndexes = [
    { fields: ['currentLocationId'] },
    { fields: ['homeLocationId'] },
    { fields: ['isNpc'] },
    { fields: ['status'] },
    { fields: ['userId'] },
];
