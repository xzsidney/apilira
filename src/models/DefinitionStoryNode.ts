import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionStoryNodeAttributes {
  id: string;
  adventureId: string;
  narrativeText: string;
  isEnding: boolean;
  backgroundImageUrl?: string;
  speakerName?: string;
  leftCharacterImageUrl?: string;
  rightCharacterImageUrl?: string;
  themeId?: string | null;
  requiredNpcSpecies?: string | null;
  requiredNpcId?: string | null;
  fallbackDeadNodeId?: string | null;
}

export interface DefinitionStoryNodeCreationAttributes extends Optional<DefinitionStoryNodeAttributes, 'id' | 'isEnding' | 'backgroundImageUrl' | 'speakerName' | 'leftCharacterImageUrl' | 'rightCharacterImageUrl' | 'themeId' | 'requiredNpcSpecies' | 'requiredNpcId' | 'fallbackDeadNodeId'> {}

class DefinitionStoryNode extends Model<DefinitionStoryNodeAttributes, DefinitionStoryNodeCreationAttributes> implements DefinitionStoryNodeAttributes {
  declare id: string;
  declare adventureId: string;
  declare narrativeText: string;
  declare isEnding: boolean;
  declare backgroundImageUrl?: string;
  declare speakerName?: string;
  declare leftCharacterImageUrl?: string;
  declare rightCharacterImageUrl?: string;
  declare themeId?: string | null;
  declare requiredNpcSpecies?: string | null;
  declare requiredNpcId?: string | null;
  declare fallbackDeadNodeId?: string | null;
}

DefinitionStoryNode.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    adventureId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    narrativeText: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    isEnding: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    backgroundImageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    speakerName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    leftCharacterImageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    rightCharacterImageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    themeId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    requiredNpcSpecies: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'required_npc_species',
    },
    requiredNpcId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'required_npc_id',
    },
    fallbackDeadNodeId: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: 'fallback_dead_node_id',
    },
  },
  {
    sequelize,
    modelName: 'DefinitionStoryNode',
    tableName: 'definition_story_nodes',
    timestamps: true,
  }
);

export default DefinitionStoryNode;
