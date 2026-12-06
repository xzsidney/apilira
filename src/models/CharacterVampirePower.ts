import { Model, DataTypes, Sequelize } from 'sequelize';

export class CharacterVampirePower extends Model {
  declare characterVampireId: string;
  declare definitionDisciplinePowerId: string;
}

export function initCharacterVampirePower(sequelize: Sequelize) {
  CharacterVampirePower.init(
    {
      characterVampireId: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        references: { model: 'character_vampires', key: 'id' },
        onDelete: 'CASCADE',
      },
      definitionDisciplinePowerId: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        references: { model: 'definition_discipline_powers', key: 'id' },
        onDelete: 'CASCADE',
      },
    },
    {
      sequelize,
      tableName: 'character_vampire_powers',
      freezeTableName: true,
      timestamps: false,
    }
  );
  return CharacterVampirePower;
}
