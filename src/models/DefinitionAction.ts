import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

export type ActionCategory =
  | 'FISICA_MOVIMENTO'
  | 'SOCIAL_AFETIVA'
  | 'MENTAL_COGNITIVA'
  | 'COMUNICACAO'
  | 'TECNICA_CRIACAO'
  | 'SOBRENATURAL_V5';

export type MasqueradeRiskLevel = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';

export interface DefinitionActionAttributes {
  id: string;
  slug: string;
  name: string;
  category: ActionCategory;
  description: string;
  synonyms: string[];
  attributeSlug: string;
  skillSlug?: string | null;
  disciplineSlug?: string | null;
  requiresRoll: boolean;
  defaultDifficulty: number;
  masqueradeRisk: MasqueradeRiskLevel;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DefinitionActionCreationAttributes
  extends Optional<
    DefinitionActionAttributes,
    | 'id'
    | 'synonyms'
    | 'skillSlug'
    | 'disciplineSlug'
    | 'requiresRoll'
    | 'defaultDifficulty'
    | 'masqueradeRisk'
    | 'isActive'
  > {}

class DefinitionAction
  extends Model<DefinitionActionAttributes, DefinitionActionCreationAttributes>
  implements DefinitionActionAttributes
{
  declare id: string;
  declare slug: string;
  declare name: string;
  declare category: ActionCategory;
  declare description: string;
  declare synonyms: string[];
  declare attributeSlug: string;
  declare skillSlug: string | null;
  declare disciplineSlug: string | null;
  declare requiresRoll: boolean;
  declare defaultDifficulty: number;
  declare masqueradeRisk: MasqueradeRiskLevel;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

DefinitionAction.init(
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
    category: {
      type: DataTypes.ENUM(
        'FISICA_MOVIMENTO',
        'SOCIAL_AFETIVA',
        'MENTAL_COGNITIVA',
        'COMUNICACAO',
        'TECNICA_CRIACAO',
        'SOBRENATURAL_V5'
      ),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    synonyms: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      get() {
        const raw = this.getDataValue('synonyms') as unknown;
        if (Array.isArray(raw)) return raw;
        if (typeof raw === 'string') {
          try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        }
        return [];
      },
    },
    attributeSlug: {
      type: DataTypes.STRING(60),
      allowNull: false,
      field: 'attribute_slug',
    },
    skillSlug: {
      type: DataTypes.STRING(60),
      allowNull: true,
      field: 'skill_slug',
    },
    disciplineSlug: {
      type: DataTypes.STRING(60),
      allowNull: true,
      field: 'discipline_slug',
    },
    requiresRoll: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'requires_roll',
    },
    defaultDifficulty: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2,
      field: 'default_difficulty',
    },
    masqueradeRisk: {
      type: DataTypes.ENUM('NONE', 'LOW', 'MEDIUM', 'HIGH'),
      allowNull: false,
      defaultValue: 'NONE',
      field: 'masquerade_risk',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    modelName: 'DefinitionAction',
    tableName: 'definition_actions',
    freezeTableName: true,
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['category'] },
      { fields: ['attribute_slug'] },
      { fields: ['skill_slug'] },
      { fields: ['is_active'] },
    ],
  }
);

export default DefinitionAction;
