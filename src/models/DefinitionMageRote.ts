import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionMageRoteAttributes {
  id: string;
  slug: string;
  name: string;
  traditionId?: string | null;
  requiredSpheresJson: Record<string, number>;
  isVulgarLikely: boolean;
  description?: string | null;
}

export interface DefinitionMageRoteCreationAttributes
  extends Optional<
    DefinitionMageRoteAttributes,
    'id' | 'traditionId' | 'isVulgarLikely' | 'description'
  > {}

class DefinitionMageRote
  extends Model<DefinitionMageRoteAttributes, DefinitionMageRoteCreationAttributes>
  implements DefinitionMageRoteAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare traditionId?: string | null;
  declare requiredSpheresJson: Record<string, number>;
  declare isVulgarLikely: boolean;
  declare description?: string | null;
}

DefinitionMageRote.init(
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
    traditionId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    requiredSpheresJson: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    isVulgarLikely: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'DefinitionMageRote',
    tableName: 'definition_mage_rotes',
    freezeTableName: true,
    timestamps: true,
    indexes: [{ fields: ['traditionId'] }],
  }
);

export default DefinitionMageRote;
