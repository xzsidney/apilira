import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';
import { WerewolfRenownType } from './DefinitionWerewolfTribe';

export type WerewolfGiftCategory = 'NATIVE' | 'AUSPICE' | 'TRIBE';

export interface DefinitionWerewolfGiftAttributes {
  id: string;
  slug: string;
  name: string;
  category: WerewolfGiftCategory;
  auspiceId?: string | null;
  tribeId?: string | null;
  renownType: WerewolfRenownType;
  minRenown: number;
  cost: string;
  dicePool?: string | null;
  description?: string | null;
}

export interface DefinitionWerewolfGiftCreationAttributes
  extends Optional<
    DefinitionWerewolfGiftAttributes,
    'id' | 'auspiceId' | 'tribeId' | 'minRenown' | 'dicePool' | 'description'
  > {}

class DefinitionWerewolfGift
  extends Model<DefinitionWerewolfGiftAttributes, DefinitionWerewolfGiftCreationAttributes>
  implements DefinitionWerewolfGiftAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare category: WerewolfGiftCategory;
  declare auspiceId?: string | null;
  declare tribeId?: string | null;
  declare renownType: WerewolfRenownType;
  declare minRenown: number;
  declare cost: string;
  declare dicePool?: string | null;
  declare description?: string | null;
}

DefinitionWerewolfGift.init(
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
      type: DataTypes.ENUM('NATIVE', 'AUSPICE', 'TRIBE'),
      allowNull: false,
    },
    auspiceId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    tribeId: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    renownType: {
      type: DataTypes.ENUM('GLORY', 'HONOR', 'WISDOM'),
      allowNull: false,
    },
    minRenown: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    cost: {
      type: DataTypes.STRING(100),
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
    modelName: 'DefinitionWerewolfGift',
    tableName: 'definition_werewolf_gifts',
    freezeTableName: true,
    timestamps: true,
    indexes: [
      { fields: ['auspiceId'] },
      { fields: ['tribeId'] },
      { fields: ['category'] },
    ],
  }
);

export default DefinitionWerewolfGift;
