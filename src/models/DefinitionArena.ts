import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionArenaAttributes {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  backdropUrl: string;
  floorUrl?: string | null;
  backdropTranslateY: number;
  floorTranslateY: number;
  playerLeftPct: number;
  playerBottomPct: number;
  playerScale: number;
  enemyLeftPct: number;
  enemyBottomPct: number;
  enemyScale: number;
  playerFlipX: boolean;
  enemyFlipX: boolean;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DefinitionArenaCreationAttributes
  extends Optional<
    DefinitionArenaAttributes,
    | 'id'
    | 'description'
    | 'floorUrl'
    | 'backdropTranslateY'
    | 'floorTranslateY'
    | 'playerLeftPct'
    | 'playerBottomPct'
    | 'playerScale'
    | 'enemyLeftPct'
    | 'enemyBottomPct'
    | 'enemyScale'
    | 'playerFlipX'
    | 'enemyFlipX'
    | 'isActive'
  > {}

export class DefinitionArena
  extends Model<DefinitionArenaAttributes, DefinitionArenaCreationAttributes>
  implements DefinitionArenaAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare description: string | null;
  declare backdropUrl: string;
  declare floorUrl: string | null;
  declare backdropTranslateY: number;
  declare floorTranslateY: number;
  declare playerLeftPct: number;
  declare playerBottomPct: number;
  declare playerScale: number;
  declare enemyLeftPct: number;
  declare enemyBottomPct: number;
  declare enemyScale: number;
  declare playerFlipX: boolean;
  declare enemyFlipX: boolean;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

DefinitionArena.init(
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
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    backdropUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
      field: 'backdrop_url',
    },
    floorUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'floor_url',
    },
    backdropTranslateY: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: -25,
      field: 'backdrop_translate_y',
    },
    floorTranslateY: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: 'floor_translate_y',
    },
    playerLeftPct: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 28,
      field: 'player_left_pct',
    },
    playerBottomPct: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 26,
      field: 'player_bottom_pct',
    },
    playerScale: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: false,
      defaultValue: 1.42,
      field: 'player_scale',
    },
    enemyLeftPct: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 72,
      field: 'enemy_left_pct',
    },
    enemyBottomPct: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 28,
      field: 'enemy_bottom_pct',
    },
    enemyScale: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: false,
      defaultValue: 1.32,
      field: 'enemy_scale',
    },
    playerFlipX: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'player_flip_x',
    },
    enemyFlipX: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'enemy_flip_x',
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
    modelName: 'DefinitionArena',
    tableName: 'definition_arenas',
    freezeTableName: true,
    underscored: true,
    timestamps: true,
  }
);

export default DefinitionArena;
