import { DataTypes, Model, Sequelize } from 'sequelize';

export class DefinitionMissionIdleAction extends Model {
  declare id: string;
  declare missionId: string;
  declare stepOrder: number;
  declare name: string;
  declare description: string;
  declare difficulty: number;
  declare attributeReq: string | null;
  declare skillReq: string | null;
  declare successText: string;
  declare failureText: string;
  declare triggerCombatOn: 'NONE' | 'ALWAYS' | 'ON_FAILURE';
  declare combatEnemiesJson: any | null;
  declare arenaBackdropUrl: string | null;
  declare arenaId: string | null;
}

export function initDefinitionMissionIdleAction(sequelize: Sequelize) {
  DefinitionMissionIdleAction.init(
    {
      id: {
        type: DataTypes.STRING(36),
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      missionId: {
        type: DataTypes.STRING(36),
        allowNull: false,
      },
      stepOrder: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      difficulty: {
        type: DataTypes.INTEGER,
        defaultValue: 6,
        allowNull: false,
      },
      attributeReq: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      skillReq: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      successText: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      failureText: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      triggerCombatOn: {
        type: DataTypes.ENUM('NONE', 'ALWAYS', 'ON_FAILURE'),
        allowNull: false,
        defaultValue: 'NONE',
        field: 'trigger_combat_on',
      },
      combatEnemiesJson: {
        type: DataTypes.JSON,
        allowNull: true,
        field: 'combat_enemies_json',
      },
      arenaBackdropUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'arena_backdrop_url',
      },
      arenaId: {
        type: DataTypes.STRING(36),
        allowNull: true,
        field: 'arena_id',
        references: { model: 'definition_arenas', key: 'id' },
        onDelete: 'SET NULL',
      },
    },
    {
      sequelize,
      tableName: 'definition_mission_idle_actions',
      freezeTableName: true,
    }
  );
}
