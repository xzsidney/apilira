import { DataTypes, Model, Sequelize } from 'sequelize';

export class DefinitionLocation extends Model {
  declare id: string;
  declare name: string;
  declare description: string;
  declare level: number;
  declare parentId: string | null;
  declare attributes: any; // JSON
  declare gameStyle: string;
  declare arenaBackdropUrl: string | null;
  declare arenaId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initDefinitionLocation(sequelize: Sequelize) {
  DefinitionLocation.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      level: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      parentId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      attributes: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      gameStyle: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'vampire',
      },
      arenaBackdropUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'arena_backdrop_url',
      },
      arenaId: {
        type: DataTypes.STRING(36),
        allowNull: true,
        field: 'arena_id',
        references: { model: 'definition_arenas', key: 'id' },
        onDelete: 'SET NULL',
      },
    },
    {
      sequelize,
      tableName: 'definition_locations',
      freezeTableName: true,
    }
  );
}
