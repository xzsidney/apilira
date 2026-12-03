"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const models_1 = require("./models");
const DEFAULT_RULES = [
    {
        name: 'Falha em Operação Urbana (Plantão Policial)',
        triggerEvent: 'MISSION_FAILED',
        channel: 'TV_URGENT',
        severity: 'WARNING',
        headlineTemplates: [
            'URGENTE: Ocorrência policial mobiliza viaturas em {{districtName}}',
            'PLANTÃO: Suspeita de invasão e tumulto provoca cerco em {{districtName}}',
            'ALERTA LOCAL: Câmeras registram movimentação suspeita em {{districtName}}',
        ],
        bodyTemplates: [
            'Equipes da polícia militar isolaram quarteirões de {{districtName}} agora há pouco após relato de "{{missionTitle}}". Testemunhas falam em fuga rápida pelas vielas e imagens de segurança estão sob análise.',
            'Moradores de {{districtName}} acionaram as autoridades nesta madrugada durante tentativa frustrada de "{{missionTitle}}". Patrulhas seguem em alerta na região.',
            'A central de monitoramento urbano registrou alerta em {{districtName}} recentemente. A força policial reforçou rondas e buscas por suspeitos ligados ao incidente.',
        ],
        applyTagCode: 'PROCURADO_POLICIA',
        tagDurationMinutes: 180,
        heatDelta: 1,
        cooldownMinutes: 60,
        isActive: true,
    },
    {
        name: 'Crítico Despudorado em Caçada (SchreckNET)',
        triggerEvent: 'MESSY_CRITICAL',
        channel: 'SCHRECKNET',
        severity: 'WARNING',
        headlineTemplates: [
            '[CRIPTOGRAFADO] Sussurros de alimentação violenta em {{districtName}}',
            '[NÓ NOSFERATU] Rastro de Besta detectado nas sombras de {{districtName}}',
            '[AVISO DE CAMPO] Excesso de brutalidade em {{districtName}} atrai olhares',
        ],
        bodyTemplates: [
            'Agentes da rede SchreckNET captaram relatos de agressão extrema em {{districtName}} agora há pouco. A operação "{{missionTitle}}" deixou vestígios difíceis de encobrir.',
            'Um membro perdeu o controle parcial durante "{{missionTitle}}" em {{districtName}} recentemente. Recomenda-se evitar o setor até a poeira baixar.',
            'Informantes noturnos reportaram pânico silencioso em becos de {{districtName}} nesta madrugada. Os xerifes locais já monitoram o aumento de tensão.',
        ],
        applyTagCode: 'RASTRO_SANGUE',
        tagDurationMinutes: 120,
        heatDelta: 1,
        cooldownMinutes: 60,
        isActive: true,
    },
    {
        name: 'Falha Bestial / Quebra de Máscara (Gazeta da Noite)',
        triggerEvent: 'BESTIAL_FAILURE',
        channel: 'GAZETA',
        severity: 'CRITICAL',
        headlineTemplates: [
            'Testemunhas relatam ataque inexplicável e pânico em {{districtName}}',
            'Boletim de Ocorrência: Vítima encontrada em estado de choque em {{districtName}}',
            'Mistério na madrugada: Incidente violento intriga autoridades em {{districtName}}',
        ],
        bodyTemplates: [
            'A Gazeta da Noite apurou que moradores de {{districtName}} presenciaram cenas perturbadoras agora há pouco. Relatos desconexos mencionam força incomum e fuga repentina.',
            'Autoridades e equipes médicas atenderam chamado urgente em {{districtName}} nesta madrugada. O episódio gerou forte repercussão e reforço imediato de vigilância.',
            'Testemunhas oculares em {{districtName}} descreveram comportamento errático e violento recentemente. A delegacia local abriu inquérito e ampliou o patrulhamento.',
        ],
        applyTagCode: 'QUEBRA_MASCARA',
        tagDurationMinutes: 240,
        heatDelta: 2,
        cooldownMinutes: 60,
        isActive: true,
    },
    {
        name: 'Incidente em Exploração Urbana (Gazeta da Noite)',
        triggerEvent: 'EXPLORATION_FAILED',
        channel: 'GAZETA',
        severity: 'INFO',
        headlineTemplates: [
            'Rondas noturnas registram tumulto em vielas de {{districtName}}',
            'Comerciantes de {{districtName}} relatam movimentação estranha na madrugada',
            'Segurança privada amplia vigilância após ocorrências em {{districtName}}',
        ],
        bodyTemplates: [
            'Seguranças e vigias noturnos de {{districtName}} reportaram tentativas de invasão e perseguições curtas agora há pouco.',
            'Moradores próximos aos pontos comerciais de {{districtName}} notaram correria e sirenes breves recentemente, elevando a cautela no bairro.',
            'Boletim urbano indica que a vigilância privada de {{districtName}} está mais atenta nesta madrugada após relatos de intrusos.',
        ],
        applyTagCode: null,
        tagDurationMinutes: null,
        heatDelta: 1,
        cooldownMinutes: 90,
        isActive: true,
    },
    {
        name: 'Fuga sob o Amanhecer (SchreckNET)',
        triggerEvent: 'SUN_HAZARD_ESCAPE',
        channel: 'SCHRECKNET',
        severity: 'CRITICAL',
        headlineTemplates: [
            '[URGENTE] Violação de protocolo solar registrada em {{districtName}}',
            '[SCHRECKNET] Fuga desesperada ao amanhecer gera alerta em {{districtName}}',
        ],
        bodyTemplates: [
            'Sensores urbanos indicam que um Membro foi surpreendido pelo limite da alvorada próximo a {{districtName}} recentemente, deixando rastros precipitados no recuo.',
            'Fontes clandestinas alertam para exposição grave nas proximidades de {{districtName}}. Equipes de limpeza avaliam o risco à Máscara.',
        ],
        applyTagCode: 'QUEBRA_MASCARA',
        tagDurationMinutes: 180,
        heatDelta: 1,
        cooldownMinutes: 60,
        isActive: true,
    },
];
async function syncWorldDirector() {
    try {
        console.log('🔄 Iniciando sincronização aditiva do World Director...');
        // 1. Colunas aditivas em definition_missions_idle
        const queryInterface = models_1.sequelize.getQueryInterface();
        const tableDesc = await queryInterface.describeTable('definition_missions_idle');
        if (!tableDesc['cooldown_minutes']) {
            await queryInterface.addColumn('definition_missions_idle', 'cooldown_minutes', {
                type: sequelize_1.DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            });
            console.log('✅ Coluna cooldown_minutes adicionada em definition_missions_idle.');
        }
        else {
            console.log('ℹ️ Coluna cooldown_minutes já existe em definition_missions_idle.');
        }
        if (!tableDesc['director_context']) {
            await queryInterface.addColumn('definition_missions_idle', 'director_context', {
                type: sequelize_1.DataTypes.STRING(80),
                allowNull: true,
                defaultValue: null,
            });
            console.log('✅ Coluna director_context adicionada em definition_missions_idle.');
        }
        else {
            console.log('ℹ️ Coluna director_context já existe em definition_missions_idle.');
        }
        // 2. Criar novas tabelas (100% aditivo: CREATE TABLE IF NOT EXISTS)
        await models_1.WorldDistrictState.sync();
        console.log('✅ Tabela world_district_state sincronizada.');
        await models_1.WorldNewsFeed.sync();
        console.log('✅ Tabela world_news_feed sincronizada.');
        await models_1.WorldDirectorRule.sync();
        console.log('✅ Tabela world_director_rules sincronizada.');
        await models_1.CharacterStatusTag.sync();
        console.log('✅ Tabela character_status_tags sincronizada.');
        // 3. Seed idempotente das regras padrão
        let createdCount = 0;
        for (const ruleData of DEFAULT_RULES) {
            const existing = await models_1.WorldDirectorRule.findOne({
                where: { name: ruleData.name },
            });
            if (!existing) {
                await models_1.WorldDirectorRule.create(ruleData);
                createdCount++;
            }
        }
        console.log(`✅ Seed de world_director_rules concluído (${createdCount} nova(s) regra(s) inserida(s)).`);
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Erro na sincronização do World Director:', error);
        process.exit(1);
    }
}
syncWorldDirector();
