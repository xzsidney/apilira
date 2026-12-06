import { Model, DataTypes, Sequelize } from 'sequelize';

export class DefinitionBackground extends Model {
  declare id: string;
  declare name: string;
  declare description: string;
  declare gameStyle: 'TODOS' | 'VAMPIRE' | 'WEREWOLF' | 'MAGE' | 'HUNTER';
  declare createdAt: Date;
  declare updatedAt: Date;
}

export function initDefinitionBackground(sequelize: Sequelize) {
  DefinitionBackground.init(
    {
      id: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      gameStyle: {
        type: DataTypes.ENUM('TODOS', 'VAMPIRE', 'WEREWOLF', 'MAGE', 'HUNTER'),
        allowNull: false,
        defaultValue: 'TODOS',
      },
    },
    {
      sequelize,
      tableName: 'definition_backgrounds',
      freezeTableName: true,
      timestamps: true,
    }
  );
  return DefinitionBackground;
}
