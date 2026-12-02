import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type WerewolfRenownType = 'GLORY' | 'HONOR' | 'WISDOM';

export interface DefinitionWerewolfTribeAttributes {
  id: string;
  slug: string;
  name: string;
  patronSpirit: string;
  favoredRenown: WerewolfRenownType;
  favor?: string | null;
  ban?: string | null;
  description?: string | null;
}

export interface DefinitionWerewolfTribeCreationAttributes
  extends Optional<DefinitionWerewolfTribeAttributes, 'id' | 'favor' | 'ban' | 'description'> {}

class DefinitionWerewolfTribe
  extends Model<DefinitionWerewolfTribeAttributes, DefinitionWerewolfTribeCreationAttributes>
  implements DefinitionWerewolfTribeAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare patronSpirit: string;
  declare favoredRenown: WerewolfRenownType;
  declare favor?: string | null;
  declare ban?: string | null;
  declare description?: string | null;
}

DefinitionWerewolfTribe.init(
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
    patronSpirit: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    favoredRenown: {
      type: DataTypes.ENUM('GLORY', 'HONOR', 'WISDOM'),
      allowNull: false,
    },
    favor: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    ban: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'DefinitionWerewolfTribe',
    tableName: 'definition_werewolf_tribes',
    freezeTableName: true,
    timestamps: true,
  }
);

export default DefinitionWerewolfTribe;
