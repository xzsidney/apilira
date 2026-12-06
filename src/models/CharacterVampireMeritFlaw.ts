import { Model, DataTypes, Sequelize } from 'sequelize';

export class CharacterVampireMeritFlaw extends Model {
  declare characterVampireId: string;
  declare definitionMeritFlawId: string;
  declare details: string | null;
}

export function initCharacterVampireMeritFlaw(sequelize: Sequelize) {
  CharacterVampireMeritFlaw.init(
    {
      characterVampireId: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        references: { model: 'character_vampires', key: 'id' },
        onDelete: 'CASCADE',
      },
      definitionMeritFlawId: {
        type: DataTypes.STRING(36),
        primaryKey: true,
        references: { model: 'definition_merits_flaws', key: 'id' },
        onDelete: 'CASCADE',
      },
      details: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: 'character_vampire_merits_flaws',
      freezeTableName: true,
      timestamps: false,
    }
  );
  return CharacterVampireMeritFlaw;
}
