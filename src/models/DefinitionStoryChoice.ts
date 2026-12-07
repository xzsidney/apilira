import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionStoryChoiceAttributes {
  id: string;
  nodeId: string;
  choiceText: string;
  attributeReq?: string;
  skillReq?: string;
  difficulty?: number;
  successNodeId?: string;
  failureNodeId?: string;
  customStyle?: string;
  themeId?: string | null;
  requiredMoney?: number | null;
  requiredEquipmentId?: string | null;
  directorOutcomeTag?: string | null;
  triggerCombatOn?: 'NONE' | 'ALWAYS' | 'ON_FAILURE';
  combatEnemiesJson?: any | null;
  arenaBackdropUrl?: string | null;
  arenaId?: string | null;
}

export interface DefinitionStoryChoiceCreationAttributes extends Optional<DefinitionStoryChoiceAttributes, 'id' | 'attributeReq' | 'skillReq' | 'difficulty' | 'successNodeId' | 'failureNodeId' | 'customStyle' | 'themeId' | 'requiredMoney' | 'requiredEquipmentId' | 'directorOutcomeTag' | 'triggerCombatOn' | 'combatEnemiesJson' | 'arenaBackdropUrl'> {}

class DefinitionStoryChoice extends Model<DefinitionStoryChoiceAttributes, DefinitionStoryChoiceCreationAttributes> implements DefinitionStoryChoiceAttributes {
  declare id: string;
  declare nodeId: string;
  declare choiceText: string;
  declare attributeReq?: string;
  declare skillReq?: string;
  declare difficulty?: number;
  declare successNodeId?: string;
  declare failureNodeId?: string;
  declare customStyle?: string;
  declare themeId?: string | null;
  declare requiredMoney?: number | null;
  declare requiredEquipmentId?: string | null;
  declare directorOutcomeTag?: string | null;
  declare triggerCombatOn: 'NONE' | 'ALWAYS' | 'ON_FAILURE';
  declare combatEnemiesJson: any | null;
  declare arenaBackdropUrl?: string | null;
  declare arenaId?: string | null;
}

DefinitionStoryChoice.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nodeId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    choiceText: {
      type: DataTypes.STRING,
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
    difficulty: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    successNodeId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    failureNodeId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    customStyle: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    themeId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    requiredMoney: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'required_money',
    },
    requiredEquipmentId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'required_equipment_id',
    },
    directorOutcomeTag: {
      type: DataTypes.STRING(60),
      allowNull: true,
      field: 'director_outcome_tag',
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
    modelName: 'DefinitionStoryChoice',
    tableName: 'definition_story_choices',
    timestamps: true,
  }
);

export default DefinitionStoryChoice;
