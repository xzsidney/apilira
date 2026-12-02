import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type MageFactionGroup = 'TRADITION' | 'TECHNOCRACY' | 'DISPARATE' | 'ORPHAN';

export interface DefinitionMageTraditionAttributes {
  id: string;
  slug: string;
  name: string;
  factionGroup: MageFactionGroup;
  affinitySphere: string;
  defaultParadigm?: string | null;
  description?: string | null;
}

export interface DefinitionMageTraditionCreationAttributes
  extends Optional<DefinitionMageTraditionAttributes, 'id' | 'defaultParadigm' | 'description'> {}

class DefinitionMageTradition
  extends Model<DefinitionMageTraditionAttributes, DefinitionMageTraditionCreationAttributes>
  implements DefinitionMageTraditionAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare factionGroup: MageFactionGroup;
  declare affinitySphere: string;
  declare defaultParadigm?: string | null;
  declare description?: string | null;
}

DefinitionMageTradition.init(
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
    factionGroup: {
      type: DataTypes.ENUM('TRADITION', 'TECHNOCRACY', 'DISPARATE', 'ORPHAN'),
      allowNull: false,
    },
    affinitySphere: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    defaultParadigm: {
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
    modelName: 'DefinitionMageTradition',
    tableName: 'definition_mage_traditions',
    freezeTableName: true,
    timestamps: true,
    indexes: [{ fields: ['factionGroup'] }],
  }
);

export default DefinitionMageTradition;
