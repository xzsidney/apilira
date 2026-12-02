import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type HunterEdgeCategory = 'ASSETS' | 'APTITUDES' | 'ENDOWMENTS';

export interface DefinitionHunterEdgeAttributes {
  id: string;
  slug: string;
  name: string;
  category: HunterEdgeCategory;
  dicePool?: string | null;
  description?: string | null;
}

export interface DefinitionHunterEdgeCreationAttributes
  extends Optional<DefinitionHunterEdgeAttributes, 'id' | 'dicePool' | 'description'> {}

class DefinitionHunterEdge
  extends Model<DefinitionHunterEdgeAttributes, DefinitionHunterEdgeCreationAttributes>
  implements DefinitionHunterEdgeAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare category: HunterEdgeCategory;
  declare dicePool?: string | null;
  declare description?: string | null;
}

DefinitionHunterEdge.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('ASSETS', 'APTITUDES', 'ENDOWMENTS'),
      allowNull: false,
    },
    dicePool: {
      type: DataTypes.STRING(160),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'DefinitionHunterEdge',
    tableName: 'definition_hunter_edges',
    freezeTableName: true,
    timestamps: true,
    indexes: [{ fields: ['category'] }],
  }
);

export default DefinitionHunterEdge;
