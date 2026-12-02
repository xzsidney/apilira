import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type StoryThemeActionType =
  | 'dialogue'
  | 'investigation'
  | 'combat'
  | 'stealth'
  | 'feeding'
  | 'travel';

export type StoryThemeBackdropType =
  | 'alley'
  | 'room'
  | 'corridor'
  | 'sewer'
  | 'salon';

export type StoryThemeAtmosphereType =
  | 'rain'
  | 'window_rain'
  | 'leaves'
  | 'flicker'
  | 'sewer_mist'
  | 'gold_dust';

export type StoryThemeRightActorType =
  | 'none'
  | 'informant'
  | 'victim'
  | 'vampire_noble'
  | 'guard'
  | 'phone';

export interface DefinitionStoryThemeAttributes {
  id: string;
  slug: string;
  name: string;
  actionType: StoryThemeActionType;
  backdropType: StoryThemeBackdropType;
  atmosphereType: StoryThemeAtmosphereType;
  defaultRightActor: StoryThemeRightActorType;
  description?: string | null;
}

export interface DefinitionStoryThemeCreationAttributes
  extends Optional<
    DefinitionStoryThemeAttributes,
    'id' | 'actionType' | 'backdropType' | 'atmosphereType' | 'defaultRightActor' | 'description'
  > {}

class DefinitionStoryTheme
  extends Model<DefinitionStoryThemeAttributes, DefinitionStoryThemeCreationAttributes>
  implements DefinitionStoryThemeAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare actionType: StoryThemeActionType;
  declare backdropType: StoryThemeBackdropType;
  declare atmosphereType: StoryThemeAtmosphereType;
  declare defaultRightActor: StoryThemeRightActorType;
  declare description?: string | null;
}

DefinitionStoryTheme.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    actionType: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'dialogue',
    },
    backdropType: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'alley',
    },
    atmosphereType: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'rain',
    },
    defaultRightActor: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'none',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'DefinitionStoryTheme',
    tableName: 'definition_story_themes',
    timestamps: true,
  }
);

export default DefinitionStoryTheme;
