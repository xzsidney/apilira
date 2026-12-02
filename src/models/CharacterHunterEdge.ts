import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface CharacterHunterEdgeAttributes {
  id: string;
  characterHunterId: string;
  definitionHunterEdgeId: string;
  perkIdsJson?: string[] | null;
}

export interface CharacterHunterEdgeCreationAttributes
  extends Optional<CharacterHunterEdgeAttributes, 'id' | 'perkIdsJson'> {}

class CharacterHunterEdge
  extends Model<CharacterHunterEdgeAttributes, CharacterHunterEdgeCreationAttributes>
  implements CharacterHunterEdgeAttributes
{
  declare id: string;
  declare characterHunterId: string;
  declare definitionHunterEdgeId: string;
  declare perkIdsJson?: string[] | null;
}

CharacterHunterEdge.init(
  {
    id: {
      type: DataTypes.STRING(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    characterHunterId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    definitionHunterEdgeId: {
      type: DataTypes.STRING(36),
      allowNull: false,
    },
    perkIdsJson: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'CharacterHunterEdge',
    tableName: 'character_hunter_edges',
    freezeTableName: true,
    timestamps: false,
    indexes: [
      { name: 'idx_che_hunter', fields: ['characterHunterId'] },
      { name: 'idx_che_edge', fields: ['definitionHunterEdgeId'] },
    ],
  }
);

export default CharacterHunterEdge;
