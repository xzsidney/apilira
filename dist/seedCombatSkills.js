"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = __importDefault(require("./config/database"));
const models_1 = require("./models");
const COMBAT_SKILLS_SEED = [
    // --- BÁSICAS (Gratuitas / Desbloqueadas) ---
    {
        slug: 'punho_de_rua',
        name: 'Punho de Rua',
        description: 'Golpe direto corpo a corpo. Causa Dano Superficial (Margem + 1) e recua 10% da barra ATB do alvo.',
        iconKey: 'swords',
        disciplineSlug: null,
        minDisciplineLevel: 0,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 0,
        attributeSlug: 'Força',
        skillSlug: 'Briga',
        targetType: 'SINGLE_ENEMY',
        cooldownTurns: 0,
        rouseCost: 0,
        damageType: 'SUPERFICIAL',
        baseDamageBonus: 1,
        atbShift: -10,
        statusEffect: null,
        statusDuration: 0,
        statusValue: null,
        isBasic: true,
    },
    {
        slug: 'lamina_oculta',
        name: 'Golpe com Lâmina',
        description: 'Requer Arma Branca equipada. Ataque preciso que causa o dano da arma branca + margem de acertos.',
        iconKey: 'swords',
        disciplineSlug: null,
        minDisciplineLevel: 0,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 0,
        attributeSlug: 'Destreza',
        skillSlug: 'Armas Brancas',
        targetType: 'SINGLE_ENEMY',
        cooldownTurns: 1,
        rouseCost: 0,
        damageType: 'SUPERFICIAL',
        baseDamageBonus: 1,
        requiredEquipmentType: 'ARMA_BRANCA',
        damageFormula: 'WEAPON_DAMAGE',
        atbShift: 0,
        statusEffect: null,
        statusDuration: 0,
        statusValue: null,
        isBasic: true,
    },
    {
        slug: 'disparo_tatico',
        name: 'Atirar com Arma de Fogo',
        description: 'Requer Arma de Fogo equipada. Disparo preciso (Destreza + Armas de Fogo) usando o dano real da arma equipada.',
        iconKey: 'zap',
        disciplineSlug: null,
        minDisciplineLevel: 0,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 0,
        attributeSlug: 'Destreza',
        skillSlug: 'Armas de Fogo',
        targetType: 'SINGLE_ENEMY',
        cooldownTurns: 2,
        rouseCost: 0,
        damageType: 'SUPERFICIAL',
        baseDamageBonus: 1,
        requiredEquipmentType: 'ARMA_FOGO',
        damageFormula: 'WEAPON_DAMAGE',
        atbShift: -15,
        statusEffect: null,
        statusDuration: 0,
        statusValue: null,
        isBasic: true,
    },
    // --- POTÊNCIA ---
    {
        slug: 'potencia_golpe_devastador',
        name: 'Golpe Devastador',
        description: 'Exige Rouse Check. Impacto sobrenatural que causa Dano Agravado (Margem + 1) e pode atordoar o alvo por 1 turno.',
        iconKey: 'flame',
        disciplineSlug: 'Potência',
        minDisciplineLevel: 1,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 4,
        attributeSlug: 'Força',
        skillSlug: 'Briga',
        targetType: 'SINGLE_ENEMY',
        cooldownTurns: 3,
        rouseCost: 1,
        damageType: 'AGGRAVATED',
        baseDamageBonus: 1,
        atbShift: -15,
        statusEffect: 'STUNNED',
        statusDuration: 1,
        statusValue: null,
        isBasic: false,
    },
    {
        slug: 'potencia_onda_choque',
        name: 'Onda de Choque',
        description: 'Exige Rouse Check. Golpe sísmico contra todos os inimigos, causando Dano Superficial (Margem + 1) e recuando 20% da ATB.',
        iconKey: 'flame',
        disciplineSlug: 'Potência',
        minDisciplineLevel: 2,
        minAttributeSlug: 'Força',
        minAttributeLevel: 3,
        unlockCostXp: 7,
        attributeSlug: 'Força',
        skillSlug: 'Briga',
        targetType: 'ALL_ENEMIES',
        cooldownTurns: 4,
        rouseCost: 1,
        damageType: 'SUPERFICIAL',
        baseDamageBonus: 1,
        atbShift: -20,
        statusEffect: null,
        statusDuration: 0,
        statusValue: null,
        isBasic: false,
    },
    // --- RAPIDEZ ---
    {
        slug: 'rapidez_impulso',
        name: 'Impulso Vampírico',
        description: 'Exige Rouse Check. Acelera o próprio tempo de reação (+45% ATB imediato) e aplica Rapidez (+35% velocidade) por 2 turnos.',
        iconKey: 'zap',
        disciplineSlug: 'Rapidez',
        minDisciplineLevel: 1,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 4,
        attributeSlug: 'Destreza',
        skillSlug: 'Atletismo',
        targetType: 'SELF',
        cooldownTurns: 3,
        rouseCost: 1,
        damageType: 'NONE',
        baseDamageBonus: 0,
        atbShift: 45,
        statusEffect: 'HASTE',
        statusDuration: 2,
        statusValue: 0.35,
        isBasic: false,
    },
    {
        slug: 'rapidez_rajada',
        name: 'Rajada Relâmpago',
        description: 'Exige Rouse Check. Sequência veloz de golpes que causa Dano Superficial (Margem + 3) e acelera sua próxima ação (+25% ATB).',
        iconKey: 'zap',
        disciplineSlug: 'Rapidez',
        minDisciplineLevel: 2,
        minAttributeSlug: 'Destreza',
        minAttributeLevel: 3,
        unlockCostXp: 7,
        attributeSlug: 'Destreza',
        skillSlug: 'Briga',
        targetType: 'SINGLE_ENEMY',
        cooldownTurns: 3,
        rouseCost: 1,
        damageType: 'SUPERFICIAL',
        baseDamageBonus: 3,
        atbShift: 25,
        statusEffect: null,
        statusDuration: 0,
        statusValue: null,
        isBasic: false,
    },
    // --- PRESENÇA ---
    {
        slug: 'presenca_encanto',
        name: 'Encanto',
        description: 'Exige Rouse Check. Desestabiliza a mente do inimigo, causando Dano em Força de Vontade e aplicando Encantado (-2 dados) por 2 turnos.',
        iconKey: 'sparkles',
        disciplineSlug: 'Presença',
        minDisciplineLevel: 1,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 4,
        attributeSlug: 'Carisma',
        skillSlug: 'Persuasão',
        targetType: 'SINGLE_ENEMY',
        cooldownTurns: 3,
        rouseCost: 1,
        damageType: 'WILLPOWER',
        baseDamageBonus: 1,
        atbShift: -10,
        statusEffect: 'CHARMED',
        statusDuration: 2,
        statusValue: 2,
        isBasic: false,
    },
    {
        slug: 'presenca_olhar_aterrorizante',
        name: 'Olhar Aterrorizante',
        description: 'Exige Rouse Check. Irrompe aura predadora contra todos os inimigos, aplicando Vulnerável (+1 dano) por 2 turnos e drenando 25% ATB.',
        iconKey: 'crown',
        disciplineSlug: 'Presença',
        minDisciplineLevel: 2,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 7,
        attributeSlug: 'Carisma',
        skillSlug: 'Intimidação',
        targetType: 'ALL_ENEMIES',
        cooldownTurns: 4,
        rouseCost: 1,
        damageType: 'WILLPOWER',
        baseDamageBonus: 1,
        atbShift: -25,
        statusEffect: 'VULNERABLE',
        statusDuration: 2,
        statusValue: 1,
        isBasic: false,
    },
    // --- FORTITUDE ---
    {
        slug: 'fortitude_pele_marmore',
        name: 'Pele de Mármore',
        description: 'Exige Rouse Check. Endurece a carne morta-viva, aplicando Blindado (-2 Dano Superficial recebido) por 2 turnos.',
        iconKey: 'shield',
        disciplineSlug: 'Fortitude',
        minDisciplineLevel: 1,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 4,
        attributeSlug: 'Vigor',
        skillSlug: 'Atletismo',
        targetType: 'SELF',
        cooldownTurns: 3,
        rouseCost: 1,
        damageType: 'NONE',
        baseDamageBonus: 0,
        atbShift: 15,
        statusEffect: 'FORTIFIED',
        statusDuration: 2,
        statusValue: 2,
        isBasic: false,
    },
    {
        slug: 'fortitude_desafio_inabalavel',
        name: 'Desafio Inabalável',
        description: 'Exige Rouse Check. Postura impenetrável que aplica Blindado (-2 Dano) por 3 turnos e impulsiona +20% ATB.',
        iconKey: 'shield',
        disciplineSlug: 'Fortitude',
        minDisciplineLevel: 2,
        minAttributeSlug: 'Vigor',
        minAttributeLevel: 3,
        unlockCostXp: 7,
        attributeSlug: 'Vigor',
        skillSlug: 'Briga',
        targetType: 'SELF',
        cooldownTurns: 4,
        rouseCost: 1,
        damageType: 'NONE',
        baseDamageBonus: 0,
        atbShift: 20,
        statusEffect: 'FORTIFIED',
        statusDuration: 3,
        statusValue: 2,
        isBasic: false,
    },
    // --- OFUSCAÇÃO ---
    {
        slug: 'ofuscacao_manto',
        name: 'Manto das Sombras',
        description: 'Exige Rouse Check. Desaparece da percepção inimiga (Oculto por 2 turnos): não pode ser alvo de ataques únicos até agir.',
        iconKey: 'eye-off',
        disciplineSlug: 'Ofuscação',
        minDisciplineLevel: 1,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 4,
        attributeSlug: 'Raciocínio',
        skillSlug: 'Furtividade',
        targetType: 'SELF',
        cooldownTurns: 3,
        rouseCost: 1,
        damageType: 'NONE',
        baseDamageBonus: 0,
        atbShift: 20,
        statusEffect: 'OBFUSCATED',
        statusDuration: 2,
        statusValue: null,
        isBasic: false,
    },
    // --- DOMINAÇÃO ---
    {
        slug: 'dominacao_comando',
        name: 'Comando Imperativo',
        description: 'Exige Rouse Check. Ordem psíquica direta que atordoa o alvo por 1 turno e drena 35% da sua barra ATB.',
        iconKey: 'brain',
        disciplineSlug: 'Dominação',
        minDisciplineLevel: 1,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 5,
        attributeSlug: 'Manipulação',
        skillSlug: 'Liderança',
        targetType: 'SINGLE_ENEMY',
        cooldownTurns: 3,
        rouseCost: 1,
        damageType: 'WILLPOWER',
        baseDamageBonus: 1,
        atbShift: -35,
        statusEffect: 'STUNNED',
        statusDuration: 1,
        statusValue: null,
        isBasic: false,
    },
    // --- FEITIÇARIA DE SANGUE ---
    {
        slug: 'feiticaria_fervor',
        name: 'Fervor do Sangue',
        description: 'Exige Rouse Check. Ferve a Vitae do inimigo por dentro, causando Dano Agravado (Margem + 2) e aplicando Vulnerável por 2 turnos.',
        iconKey: 'droplets',
        disciplineSlug: 'Feitiçaria de Sangue',
        minDisciplineLevel: 1,
        minAttributeSlug: null,
        minAttributeLevel: 0,
        unlockCostXp: 5,
        attributeSlug: 'Inteligência',
        skillSlug: 'Ocultismo',
        targetType: 'SINGLE_ENEMY',
        cooldownTurns: 3,
        rouseCost: 1,
        damageType: 'AGGRAVATED',
        baseDamageBonus: 2,
        atbShift: 0,
        statusEffect: 'VULNERABLE',
        statusDuration: 2,
        statusValue: 1,
        isBasic: false,
    },
];
async function runAdditiveColumn(sql, label) {
    try {
        await database_1.default.query(sql);
        console.log(`✅ Coluna adicionada: ${label}`);
    }
    catch (err) {
        if (String(err?.message || '').toLowerCase().includes('duplicate column')) {
            console.log(`ℹ️ Coluna já existe: ${label}`);
        }
        else {
            console.log(`ℹ️ Aviso em ${label}:`, err?.message);
        }
    }
}
async function main() {
    try {
        await database_1.default.authenticate();
        console.log('🔌 Conectado ao banco de dados.');
        // 1. Criar novas tabelas de forma aditiva e segura
        await models_1.DefinitionCombatSkill.sync();
        await models_1.CharacterCombatSkill.sync();
        await models_1.CharacterCombatSession.sync();
        console.log('✅ Tabelas definition_combat_skills, character_combat_skills e character_combat_sessions sincronizadas.');
        // 2. Adicionar colunas aditivas em DefinitionMissionIdleAction e definition_story_choices
        await runAdditiveColumn(`ALTER TABLE definition_combat_skills ADD COLUMN required_equipment_type VARCHAR(30) NULL`, 'definition_combat_skills.required_equipment_type');
        await runAdditiveColumn(`ALTER TABLE definition_combat_skills ADD COLUMN damage_formula VARCHAR(30) NOT NULL DEFAULT 'MARGIN_PLUS_BONUS'`, 'definition_combat_skills.damage_formula');
        await runAdditiveColumn(`ALTER TABLE DefinitionMissionIdleAction ADD COLUMN trigger_combat_on ENUM('NONE','ALWAYS','ON_FAILURE') NOT NULL DEFAULT 'NONE'`, 'DefinitionMissionIdleAction.trigger_combat_on');
        await runAdditiveColumn(`ALTER TABLE DefinitionMissionIdleAction ADD COLUMN combat_enemies_json JSON NULL`, 'DefinitionMissionIdleAction.combat_enemies_json');
        await runAdditiveColumn(`ALTER TABLE definition_story_choices ADD COLUMN trigger_combat_on ENUM('NONE','ALWAYS','ON_FAILURE') NOT NULL DEFAULT 'NONE'`, 'definition_story_choices.trigger_combat_on');
        await runAdditiveColumn(`ALTER TABLE definition_story_choices ADD COLUMN combat_enemies_json JSON NULL`, 'definition_story_choices.combat_enemies_json');
        // 3. Seed das 14 Skills de Combate
        for (const skill of COMBAT_SKILLS_SEED) {
            const [record, created] = await models_1.DefinitionCombatSkill.findOrCreate({
                where: { slug: skill.slug },
                defaults: skill,
            });
            if (!created) {
                await record.update(skill);
            }
        }
        console.log(`✅ ${COMBAT_SKILLS_SEED.length} skills de combate sincronizadas em definition_combat_skills.`);
        // 4. Criar 1 Missão AFK de teste com Combate Tático contra 2 inimigos
        let targetDistrict = await models_1.DefinitionLocation.findOne({ where: { name: 'Santana' } });
        if (!targetDistrict) {
            targetDistrict = await models_1.DefinitionLocation.findOne({ where: { level: 3 } });
        }
        if (targetDistrict) {
            const missionTitle = '[TESTE ARENA] Emboscada no Beco de Nocturna (Combate 2v1)';
            let testMission = await models_1.DefinitionMissionIdle.findOne({
                where: { title: missionTitle },
            });
            if (!testMission) {
                testMission = await models_1.DefinitionMissionIdle.create({
                    locationId: targetDistrict.id,
                    title: missionTitle,
                    description: 'Operação de teste da Arena Tática V5. Ao iniciar e concluir a incursão, você enfrenta 2 rivais em combate por turnos ATB com regras oficiais V5.',
                    category: 'OPERATION',
                    baseDifficulty: 3,
                    durationMinutes: 1,
                    allowedRequirements: {},
                    rewardsJson: {
                        money: 350,
                        exp: 6,
                        hunger: 0,
                    },
                    penaltiesJson: {
                        healthDamageSuperficial: 1,
                    },
                });
            }
            await models_1.DefinitionMissionIdleAction.destroy({ where: { missionId: testMission.id } });
            const TEST_ENEMIES = [
                {
                    id: 'enemy-gangrel-enforcer',
                    name: 'Vetor, o Bruto',
                    epithet: 'Batedor Gangrel',
                    clan: 'Gangrel',
                    species: 'VAMPIRE',
                    level: 1,
                    tier: 'Neófito',
                    attributes: { forca: 2, destreza: 2, vigor: 2, raciocinio: 2, determinacao: 2, manipulacao: 1 },
                    abilities: { briga: 2, armasBrancas: 1, armasDeFogo: 1, furtividade: 1, esquiva: 1, lideranca: 1, subterfugio: 1, ocultismo: 1 },
                },
                {
                    id: 'enemy-tremere-acolyte',
                    name: 'Soren, o Acólito',
                    epithet: 'Feiticeiro Tremere',
                    clan: 'Tremere',
                    species: 'VAMPIRE',
                    level: 1,
                    tier: 'Neófito',
                    attributes: { forca: 1, destreza: 2, vigor: 2, raciocinio: 2, determinacao: 2, manipulacao: 2 },
                    abilities: { briga: 1, armasBrancas: 1, armasDeFogo: 1, furtividade: 1, esquiva: 1, lideranca: 1, subterfugio: 1, ocultismo: 2 },
                },
            ];
            await models_1.DefinitionMissionIdleAction.create({
                missionId: testMission.id,
                stepOrder: 1,
                name: 'Infiltração pelo Beco Lateral',
                description: 'Você avança pelas sombras do beco para surpreender os vigias rivais.',
                attributeReq: 'Destreza',
                skillReq: 'Furtividade',
                difficulty: 5,
                successText: 'Você se aproxima em silêncio, mas a dupla rival sente sua presença e saca as armas!',
                failureText: 'Um latão metálico cai no chão — os dois rivais cercam o beco imediatamente!',
                triggerCombatOn: 'ON_FAILURE',
                combatEnemiesJson: TEST_ENEMIES,
            });
            await models_1.DefinitionMissionIdleAction.create({
                missionId: testMission.id,
                stepOrder: 2,
                name: 'Confronto Armado no Telhado',
                description: 'Dois vampiros rivais (um executor Gangrel e um ocultista Tremere) bloqueiam sua saída.',
                attributeReq: 'Força',
                skillReq: 'Briga',
                difficulty: 6,
                successText: 'Você abre caminho à força e entra na Arena Tática V5!',
                failureText: 'A emboscada se fecha e o combate na Arena Tática V5 é inevitável!',
                triggerCombatOn: 'ALWAYS',
                combatEnemiesJson: TEST_ENEMIES,
            });
            console.log(`✅ Missão de teste de Arena criada/atualizada em ${targetDistrict.name}: "${missionTitle}"`);
        }
        else {
            console.log('⚠️ Nenhum distrito encontrado para criar a missão de teste.');
        }
        process.exit(0);
    }
    catch (err) {
        console.error('❌ Erro no seedCombatSkills:', err);
        process.exit(1);
    }
}
main();
