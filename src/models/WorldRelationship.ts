import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type WorldSpeciesType = 'VAMPIRE' | 'HUMAN' | 'HUNTER' | 'WEREWOLF' | 'MAGE';

export type WorldRelationType =
  | 'ALLY'
  | 'CONTACT'
  | 'ENEMY'
  | 'SIRE'
  | 'DOMITOR'
  | 'FAMILY'
  | 'PACKMATE'
  | 'CABAL'
  | 'CELL'
  | 'HUNTER_TARGET'
  | 'RIVAL';

export interface WorldRelationshipAttributes {
  id: string;
  sourceType: WorldSpeciesType;
  sourceId: string;
  targetType: WorldSpeciesType;
  targetId: string;
  relationType: WorldRelationType;
  affinity: number;
  notesJson?: Record<string, any> | null;
}

export interface WorldRelationshipCreationAttributes
  extends Optional<WorldRelationshipAttributes, 'id' | 'affinity' | 'notesJson'> {}

class WorldRelationship
  extends Model<WorldRelationshipAttributes, WorldRelationshipCreationAttributes>
  implements WorldRelationshipAttributes
{
  declare id: string;
  declare sourceType: WorldSpeciesType;
  declare sourceId: string;
  declare targetType: WorldSpeciesType;
  declare targetId: string;
  declare relationType: WorldRelationType;
  declare affinity: number;
  declare notesJson?: Record<string, any> | null;
}

WorldRelationship.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sourceType: {
      type: DataTypes.ENUM('VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'),
      allowNull: false,
    },
    sourceId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    targetType: {
      type: DataTypes.ENUM('VAMPIRE', 'HUMAN', 'HUNTER', 'WEREWOLF', 'MAGE'),
      allowNull: false,
    },
    targetId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    relationType: {
      type: DataTypes.ENUM(
        'ALLY',
        'CONTACT',
        'ENEMY',
        'SIRE',
        'DOMITOR',
        'FAMILY',
        'PACKMATE',
        'CABAL',
        'CELL',
        'HUNTER_TARGET',
        'RIVAL'
      ),
      allowNull: false,
    },
    affinity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    notesJson: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'WorldRelationship',
    tableName: 'world_relationships',
    freezeTableName: true,
    timestamps: true,
    indexes: [
      { name: 'idx_wr_source', fields: ['sourceType', 'sourceId'] },
      { name: 'idx_wr_target', fields: ['targetType', 'targetId'] },
    ],
  }
);

export default WorldRelationship;
