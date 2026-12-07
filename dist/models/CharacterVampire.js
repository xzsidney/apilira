"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterVampire = void 0;
exports.initCharacterVampire = initCharacterVampire;
const sequelize_1 = require("sequelize");
class CharacterVampire extends sequelize_1.Model {
}
exports.CharacterVampire = CharacterVampire;
function initCharacterVampire(sequelize) {
    CharacterVampire.init({
        id: {
            type: sequelize_1.DataTypes.STRING(36),
            primaryKey: true,
            defaultValue: sequelize_1.DataTypes.UUIDV4,
        },
        userId: {
            type: sequelize_1.DataTypes.STRING(36),
            allowNull: true,
            references: { model: 'users', key: 'id' },
            onDelete: 'CASCADE',
        },
        isNpc: {
            type: sequelize_1.DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        clanId: {
            type: sequelize_1.DataTypes.STRING(36),
            allowNull: true,
            references: { model: 'definition_clans', key: 'id' },
            onDelete: 'SET NULL',
        },
        predatorId: {
            type: sequelize_1.DataTypes.STRING(36),
            allowNull: true,
            references: { model: 'definition_predators', key: 'id' },
            onDelete: 'SET NULL',
        },
        resonanceId: {
            type: sequelize_1.DataTypes.STRING(36),
            allowNull: true,
            references: { model: 'definition_resonances', key: 'id' },
            onDelete: 'SET NULL',
        },
        bloodPotencyId: {
            type: sequelize_1.DataTypes.STRING(36),
            allowNull: true,
            references: { model: 'definition_blood_potencies', key: 'id' },
            onDelete: 'SET NULL',
        },
        name: { type: sequelize_1.DataTypes.STRING, allowNull: false },
        concept: { type: sequelize_1.DataTypes.STRING, allowNull: true },
        chronicle: { type: sequelize_1.DataTypes.STRING, allowNull: true },
        ambition: { type: sequelize_1.DataTypes.STRING, allowNull: true },
        sire: { type: sequelize_1.DataTypes.STRING, allowNull: true },
        desire: { type: sequelize_1.DataTypes.STRING, allowNull: true },
        generation: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 12 },
        hunger: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
        humanity: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 7 },
        stains: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        healthMax: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 3 },
        healthDamageSuperficial: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        healthDamageAggravated: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        willpowerMax: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 3 },
        willpowerDamageSuperficial: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        willpowerDamageAggravated: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        chronicleTenets: { type: sequelize_1.DataTypes.TEXT, allowNull: true },
        touchstones: { type: sequelize_1.DataTypes.JSON, allowNull: true },
        convictions: { type: sequelize_1.DataTypes.JSON, allowNull: true },
        trueAge: { type: sequelize_1.DataTypes.INTEGER, allowNull: true },
        apparentAge: { type: sequelize_1.DataTypes.INTEGER, allowNull: true },
        dateOfBirth: { type: sequelize_1.DataTypes.DATEONLY, allowNull: true },
        dateOfDeath: { type: sequelize_1.DataTypes.DATEONLY, allowNull: true },
        appearance: { type: sequelize_1.DataTypes.TEXT, allowNull: true },
        avatarUrl: { type: sequelize_1.DataTypes.TEXT('long'), allowNull: true },
        combatSpriteUrl: { type: sequelize_1.DataTypes.STRING(500), allowNull: true, field: 'combat_sprite_url' },
        distinguishingFeatures: { type: sequelize_1.DataTypes.TEXT, allowNull: true },
        history: { type: sequelize_1.DataTypes.TEXT, allowNull: true },
        experienceTotal: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        experienceSpent: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        money: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        isAwake: { type: sequelize_1.DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        // Ciclo Noturno e Deslocamento (V5)
        currentLocationId: { type: sequelize_1.DataTypes.STRING(36), allowNull: true },
        homeLocationId: { type: sequelize_1.DataTypes.STRING(36), allowNull: true },
        status: { type: sequelize_1.DataTypes.STRING(20), allowNull: false, defaultValue: 'ALIVE' },
        threatTier: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
        isUnique: { type: sequelize_1.DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        isProtected: { type: sequelize_1.DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_protected' },
        killedByCharacterId: { type: sequelize_1.DataTypes.STRING(36), allowNull: true, field: 'killed_by_character_id' },
        diedAt: { type: sequelize_1.DataTypes.DATE, allowNull: true, field: 'died_at' },
        deathDistrictId: { type: sequelize_1.DataTypes.STRING(36), allowNull: true, field: 'death_district_id' },
        deathCause: { type: sequelize_1.DataTypes.STRING(255), allowNull: true, field: 'death_cause' },
        nightMinutesSpent: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        isRestingInHaven: { type: sequelize_1.DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        emergencyHavenType: { type: sequelize_1.DataTypes.STRING(50), allowNull: false, defaultValue: 'NONE' },
        lastNightCycleDate: { type: sequelize_1.DataTypes.DATE, allowNull: false, defaultValue: sequelize_1.DataTypes.NOW },
    }, {
        sequelize,
        tableName: 'character_vampires',
        freezeTableName: true,
        timestamps: true,
    });
    return CharacterVampire;
}
