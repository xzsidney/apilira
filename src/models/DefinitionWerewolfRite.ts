import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface DefinitionWerewolfRiteAttributes {
  id: string;
  slug: string;
  name: string;
  category: string;
  dicePool?: string | null;
  description?: string | null;
}

export interface DefinitionWerewolfRiteCreationAttributes
  extends Optional<DefinitionWerewolfRiteAttributes, 'id' | 'dicePool' | 'description'> {}

class DefinitionWerewolfRite
  extends Model<DefinitionWerewolfRiteAttributes, DefinitionWerewolfRiteCreationAttributes>
  implements DefinitionWerewolfRiteAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare category: string;
  declare dicePool?: string | null;
  declare description?: string | null;
}

DefinitionWerewolfRite.init(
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
      type: DataTypes.STRING(80),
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
    modelName: 'DefinitionWerewolfRite',
    tableName: 'definition_werewolf_rites',
    freezeTableName: true,
    timestamps: true,
  }
);

export default DefinitionWerewolfRite;
