"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class WorldDistrictState extends sequelize_1.Model {
}
WorldDistrictState.init({
    id: {
        type: sequelize_1.DataTypes.STRING(36),
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    districtId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
        unique: true,
        field: 'district_id',
    },
    heatLevel: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'heat_level',
    },
    scarcity: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'scarcity',
    },
    lastIncidentAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'last_incident_at',
    },
    cooldownUntil: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'cooldown_until',
    },
}, {
    sequelize: database_1.default,
    modelName: 'WorldDistrictState',
    tableName: 'world_district_state',
    timestamps: true,
    underscored: true,
});
exports.default = WorldDistrictState;
