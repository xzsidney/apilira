import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/db';

export type MissionActionRuleCondition =
  | 'IF_UNTRAINED'
  | 'ON_SUCCESS'
  | 'ON_MESSY_CRITICAL'
  | 'ON_FAILURE'
  | 'ON_CRITICAL_FAILURE';

export interface DefinitionMissionActionRuleAttributes {
  id: string;
  actionId: string;
  conditionType: MissionActionRuleCondition;
  difficultyOverride?: number | null;
  minSuccessesOverride?: number | null;
  hungerDelta: number;
  hungerDeltaPerSuccess: number;
  setHungerTo?: number | null;
  stainsDelta: number;
  triggerRemorseCheck: boolean;
  applyTag?: string | null;
  triggerSoftDeath: boolean;
  allowCriticalWithoutHunger: boolean;
  isActive: boolean;
}

export interface DefinitionMissionActionRuleCreationAttributes
  extends Optional<
    DefinitionMissionActionRuleAttributes,
    | 'id'
    | 'difficultyOverride'
    | 'minSuccessesOverride'
    | 'hungerDelta'
    | 'hungerDeltaPerSuccess'
    | 'setHungerTo'
    | 'stainsDelta'
    | 'triggerRemorseCheck'
    | 'applyTag'
    | 'triggerSoftDeath'
    | 'allowCriticalWithoutHunger'
    | 'isActive'
  > {}

class DefinitionMissionActionRule
  extends Model<DefinitionMissionActionRuleAttributes, DefinitionMissionActionRuleCreationAttributes>
  implements DefinitionMissionActionRuleAttributes
{
  declare id: string;
  declare actionId: string;
  declare conditionType: MissionActionRuleCondition;
  declare difficultyOverride: number | null;
  declare minSuccessesOverride: number | null;
  declare hungerDelta: number;
  declare hungerDeltaPerSuccess: number;
  declare setHungerTo: number | null;
  declare stainsDelta: number;
  declare triggerRemorseCheck: boolean;
  declare applyTag: string | null;
  declare triggerSoftDeath: boolean;
  declare allowCriticalWithoutHunger: boolean;
  declare isActive: boolean;
}

DefinitionMissionActionRule.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    actionId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: 'action_id',
    },
    conditionType: {
      type: DataTypes.ENUM(
        'IF_UNTRAINED',
        'ON_SUCCESS',
        'ON_MESSY_CRITICAL',
        'ON_FAILURE',
        'ON_CRITICAL_FAILURE'
      ),
      allowNull: false,
      field: 'condition_type',
    },
    difficultyOverride: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
      field: 'difficulty_override',
    },
    minSuccessesOverride: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
      field: 'min_successes_override',
    },
    hungerDelta: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'hunger_delta',
    },
    hungerDeltaPerSuccess: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'hunger_delta_per_success',
    },
    setHungerTo: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
      field: 'set_hunger_to',
    },
    stainsDelta: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'stains_delta',
    },
    triggerRemorseCheck: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'trigger_remorse_check',
    },
    applyTag: {
      type: DataTypes.STRING(80),
      allowNull: true,
      defaultValue: null,
      field: 'apply_tag',
    },
    triggerSoftDeath: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'trigger_soft_death',
    },
    allowCriticalWithoutHunger: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'allow_critical_without_hunger',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    modelName: 'DefinitionMissionActionRule',
    tableName: 'definition_mission_action_rules',
    timestamps: true,
  }
);

export default DefinitionMissionActionRule;
