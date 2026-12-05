import dotenv from 'dotenv';
dotenv.config();

import { sequelize, DefinitionAction } from './models';
import type { ActionCategory, MasqueradeRiskLevel } from './models/DefinitionAction';
import actionsData from './data/actions.json';

interface RawActionSeed {
  slug: string;
  name: string;
  category: string;
  description: string;
  synonyms?: string[];
  attribute: string;
  skill?: string | null;
  discipline?: string | null;
  requires_roll?: boolean;
  default_difficulty?: number;
  masquerade_risk?: string;
  is_active?: boolean;
}

export async function runActionsSyncAndSeed() {
  await sequelize.authenticate();

  // Sincronização 100% aditiva: cria definition_actions se ainda não existir
  await DefinitionAction.sync({ alter: false });
  console.log('[DB] Tabela definition_actions sincronizada (modo aditivo).');

  let createdCount = 0;
  let updatedCount = 0;

  for (const raw of actionsData as RawActionSeed[]) {
    const payload = {
      slug: raw.slug.trim(),
      name: raw.name.trim(),
      category: raw.category as ActionCategory,
      description: raw.description.trim(),
      synonyms: Array.isArray(raw.synonyms) ? raw.synonyms : [],
      attributeSlug: raw.attribute.trim(),
      skillSlug: raw.skill ? raw.skill.trim() : null,
      disciplineSlug: raw.discipline ? raw.discipline.trim() : null,
      requiresRoll: raw.requires_roll ?? true,
      defaultDifficulty: raw.default_difficulty ?? 2,
      masqueradeRisk: (raw.masquerade_risk || 'NONE') as MasqueradeRiskLevel,
      isActive: raw.is_active ?? true,
    };

    const [action, created] = await DefinitionAction.findOrCreate({
      where: { slug: payload.slug },
      defaults: payload,
    });

    if (created) {
      createdCount++;
    } else {
      await action.update(payload);
      updatedCount++;
    }
  }

  console.log(
    `[Seed] definition_actions concluído: ${createdCount} criadas, ${updatedCount} atualizadas (total JSON: ${actionsData.length}).`
  );
}

if (require.main === module) {
  runActionsSyncAndSeed()
    .then(() => {
      console.log('Seed de ações finalizado com sucesso.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Erro ao sincronizar/popular definition_actions:', err);
      process.exit(1);
    });
}
