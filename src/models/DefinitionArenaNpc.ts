import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type ArenaNpcSpecies = 'VAMPIRE' | 'HUMAN' | 'HUNTER' | 'WEREWOLF' | 'MAGE';

export interface DefinitionArenaNpcAttributes {
  id: string;
  arenaId: string;
  slotOrder: number;
  species: ArenaNpcSpecies;
  npcId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DefinitionArenaNpcCreationAttributes
  extends Optional<DefinitionArenaNpcAttributes, 'id' | 'slotOrder'> {}

export class DefinitionArenaNpc
  extends Model<DefinitionArenaNpcAttributes, DefinitionArenaNpcCreationAttributes>
  implements DefinitionArenaNpcAttributes
{
  declare id: string;
  declare arenaId: string;
  declare slotOrder: number;
  declare species: ArenaNpcSpecies;
  declare npcId: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

DefinitionArenaNpc.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    arenaId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: 'arena_id',
      references: {
        model: 'definition_arenas',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    slotOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: 'slot_order',
    },
    species: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    npcId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: 'npc_id',
    },
  },
  {
    sequelize,
    modelName: 'DefinitionArenaNpc',
    tableName: 'definition_arena_npcs',
    freezeTableName: true,
    underscored: true,
    timestamps: true,
  }
);

export default DefinitionArenaNpc;
