"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefinitionMissionIdleAction = void 0;
exports.initDefinitionMissionIdleAction = initDefinitionMissionIdleAction;
const sequelize_1 = require("sequelize");
class DefinitionMissionIdleAction extends sequelize_1.Model {
}
exports.DefinitionMissionIdleAction = DefinitionMissionIdleAction;
function initDefinitionMissionIdleAction(sequelize) {
    DefinitionMissionIdleAction.init({
        id: {
            type: sequelize_1.DataTypes.STRING(36),
            defaultValue: sequelize_1.DataTypes.UUIDV4,
            primaryKey: true,
        },
        missionId: {
            type: sequelize_1.DataTypes.STRING(36),
            allowNull: false,
        },
        stepOrder: {
            type: sequelize_1.DataTypes.INTEGER,
            allowNull: false,
        },
        name: {
            type: sequelize_1.DataTypes.STRING,
            allowNull: false,
        },
        description: {
            type: sequelize_1.DataTypes.TEXT,
            allowNull: false,
        },
        difficulty: {
            type: sequelize_1.DataTypes.INTEGER,
            defaultValue: 6,
            allowNull: false,
        },
        attributeReq: {
            type: sequelize_1.DataTypes.STRING,
            allowNull: true,
        },
        skillReq: {
            type: sequelize_1.DataTypes.STRING,
            allowNull: true,
        },
        successText: {
            type: sequelize_1.DataTypes.TEXT,
            allowNull: false,
        },
        failureText: {
            type: sequelize_1.DataTypes.TEXT,
            allowNull: false,
        },
        triggerCombatOn: {
            type: sequelize_1.DataTypes.ENUM('NONE', 'ALWAYS', 'ON_FAILURE'),
            allowNull: false,
            defaultValue: 'NONE',
            field: 'trigger_combat_on',
        },
        combatEnemiesJson: {
            type: sequelize_1.DataTypes.JSON,
            allowNull: true,
            field: 'combat_enemies_json',
        },
        arenaBackdropUrl: {
            type: sequelize_1.DataTypes.STRING(500),
            allowNull: true,
            field: 'arena_backdrop_url',
        },
        arenaId: {
            type: sequelize_1.DataTypes.STRING(36),
            allowNull: true,
            field: 'arena_id',
            references: { model: 'definition_arenas', key: 'id' },
            onDelete: 'SET NULL',
        },
    }, {
        sequelize,
        tableName: 'definition_mission_idle_actions',
        freezeTableName: true,
    });
}
