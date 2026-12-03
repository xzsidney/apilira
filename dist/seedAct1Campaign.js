"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const models_1 = require("./models");
/**
 * Seed 100% aditivo e idempotente da Campanha V1: Ato 1 de Nocturna ("O Édito sob Fogo").
 * Utiliza UUIDs determinísticos para permitir reexecução segura sem duplicar registros
 * e sem apagar dados de jogadores ou NPCs existentes.
 */
const DISTRICTS = {
    ITAIM_BIBI: 'c636b10e-8d68-468f-a60f-503a92df5779',
    SE_CENTRO: 'b84d8a3c-fdda-45f9-8d44-bc07094ddf50',
    BELENZINHO: '9d633ad3-0562-4ae3-957b-50082ca950b5',
    HIGIENOPOLIS: 'c5fbac00-fa3b-418d-8042-e85867e3ce50',
    PERDIZES: '15a57205-0b8b-4ce0-8260-0b0834457c84',
};
const THEMES = {
    FEEDING_ALLEY: '0fc1d903-867f-4992-8b69-f89730f15889',
    COMBAT_BRAWL: '478a607a-2bc9-4c44-a5ec-bf1d60022ed6',
    DIALOGUE_ROOM: '53c06128-c3c1-4e01-aa7a-3bc6c196de55',
    DIALOGUE_ALLEY: '5527e86f-879f-482e-b819-20e75dc3229b',
    STEALTH_SEWER: '56016853-bc73-48e6-b034-d40e0f82c56e',
    INVESTIGATION_ROOM: 'cd12f6ab-0b4c-4c0b-b315-5f5a61bc1a0d',
    DIALOGUE_SALON: 'f8b4d59e-ecaf-4a7a-b096-a2cf310145a7',
    INVESTIGATION_CORRIDOR: 'ff46d163-6db7-4ef4-a673-f0b74138d2ee',
};
const NPCS = {
    HENRIQUE: {
        id: '1254ca93-95bf-43a7-af92-aa81c7cf263d',
        species: 'VAMPIRE',
        name: 'Príncipe Henrique Silveira',
        avatar: '/uploads/characters/1d4caa25-6ea7-42d3-be10-359a861e5ec9.png',
    },
    HELENA: {
        id: 'bce6f636-a447-4870-b559-a2704d67ff74',
        species: 'HUMAN',
        name: 'Helena Albuquerque',
        avatar: '/uploads/characters/bce6f636-a447-4870-b559-a2704d67ff74.png',
    },
    VESPER: {
        id: 'c84e99d5-edbb-4dc9-9b49-c25865f0b294',
        species: 'VAMPIRE',
        name: 'Beatriz "Vesper" Fontes',
        avatar: '/uploads/characters/c84e99d5-edbb-4dc9-9b49-c25865f0b294.png',
    },
    BENEDITO: {
        id: '8ad2ce07-624f-42b2-9744-a9f79dbe1bbf',
        species: 'VAMPIRE',
        name: 'Benedito Meia-Légua',
        avatar: '/uploads/characters/594e811b-3b0b-47b4-a404-b75b729014cd.png',
    },
    OTAVIO: {
        id: '9208c42c-5f7f-4dc7-9415-99dd6de2182d',
        species: 'VAMPIRE',
        name: 'Dr. Otávio Prado',
        avatar: '/uploads/dbabdc2d-c3a5-464b-ab85-84ceae09f38a.png',
    },
    ELISA: {
        id: '6a8986f2-f6a2-4ccc-a874-259c7c19bea8',
        species: 'VAMPIRE',
        name: 'Elisa Kauffmann Abramovich',
        avatar: '/uploads/characters/6a8986f2-f6a2-4ccc-a874-259c7c19bea8.png',
    },
    IGOR: {
        id: 'a8f1be2b-f8d7-4197-852d-5553fd4e5cd6',
        species: 'HUMAN',
        name: 'Igor Mendes',
        avatar: '/uploads/characters/3c51af4e-2320-4148-bdca-af0f3afd7cc8.png',
    },
    CAIO: {
        id: '2fd5709b-f35c-4a94-aac8-68c368d8552a',
        species: 'HUNTER',
        name: 'Caio "Sombra-Zero" Braga',
        avatar: '/uploads/characters/432e2566-b5d0-45e9-bb4a-88a9c657bca0.png',
    },
    DELEGADO_ROGERIO: {
        id: '47d0f5ec-f954-440b-ada6-c68c0150ba50',
        species: 'HUMAN',
        name: 'Delegado Rogério Vasques',
        avatar: '/uploads/characters/47d0f5ec-f954-440b-ada6-c68c0150ba50.png',
    },
};
const EQUIPMENT_NOTEBOOK_ID = 'a1000000-0000-4000-8000-000000000001';
const MISSION_IDS = {
    INCOME: 'a1000001-0000-4000-8000-000000000001',
    GEAR: 'a1000001-0000-4000-8000-000000000002',
    CLEANUP_BRIBE: 'a1000001-0000-4000-8000-000000000003',
    CLEANUP_SEWER: 'a1000001-0000-4000-8000-000000000004',
};
const ADV_IDS = {
    CAP1: 'a1000002-0000-4000-8000-000000000001',
    CAP2: 'a1000002-0000-4000-8000-000000000002',
    CAP3: 'a1000002-0000-4000-8000-000000000003',
    CAP4: 'a1000002-0000-4000-8000-000000000004',
    CAP5: 'a1000002-0000-4000-8000-000000000005',
};
const RULE_IDS = {
    ALPHA_FAIL: 'a1000003-0000-4000-8000-000000000001',
    ESCORT_MESSY: 'a1000003-0000-4000-8000-000000000002',
    ACT1_BESTIAL: 'a1000003-0000-4000-8000-000000000003',
};
async function upsertById(model, id, data) {
    const existing = await model.findByPk(id);
    if (existing) {
        await existing.update(data);
        return existing;
    }
    return model.create({ id, ...data });
}
async function protectAct1CoreNpcs() {
    const protectedVampires = [
        NPCS.HENRIQUE.id,
        NPCS.VESPER.id,
        NPCS.BENEDITO.id,
        NPCS.OTAVIO.id,
        NPCS.ELISA.id,
    ];
    await models_1.CharacterVampire.update({ isProtected: true }, { where: { id: protectedVampires } });
    await models_1.CharacterHuman.update({ isProtected: true }, { where: { id: [NPCS.HELENA.id] } });
    // Garante explicitamente que os alvos de Rota A/B permanecem vulneráveis (isProtected = false)
    await models_1.CharacterHuman.update({ isProtected: false }, { where: { id: [NPCS.IGOR.id] } });
    await models_1.CharacterHunter.update({ isProtected: false }, { where: { id: [NPCS.CAIO.id] } });
    console.log('[Act1] Proteção canônica (is_protected) configurada para chefes e pilares do Ato 1.');
}
async function seedAct1Equipment() {
    await upsertById(models_1.DefinitionEquipment, EQUIPMENT_NOTEBOOK_ID, {
        name: 'Notebook Criptografado (SchreckNET)',
        description: 'Terminal portátil blindado com suíte de invasão Nosferatu e decodificador de redes corporativas. Essencial para quebrar servidores da AlphaSecurity nas Crônicas do Ato 1.',
        type: 'OUTROS',
        damage: null,
        concealment: 'Casaco / Mochila',
        range: null,
        rateOfFire: null,
        clip: null,
        minimumStrength: 1,
        armorLevel: 0,
        armorPenalty: 0,
        cost: 'R$ 1.500',
        gameStyle: 'VAMPIRE',
    });
    console.log('[Act1] Equipamento utilitário "Notebook Criptografado (SchreckNET)" sincronizado.');
}
async function seedAct1Missions() {
    // 1. Renda
    await upsertById(models_1.DefinitionMissionIdle, MISSION_IDS.INCOME, {
        locationId: DISTRICTS.ITAIM_BIBI,
        title: '[Ato 1 • Renda] Escolta de Lotes do Sangue Limpo',
        description: 'O Dr. Guilherme Alvarenga precisa de escolta discreta para vans refrigeradas do Édito no Itaim Bibi. Excelente fonte de dinheiro limpo para financiar subornos e passes VIP nas Crônicas.',
        durationMinutes: 6,
        baseDifficulty: 3,
        allowedRequirements: { tier: 1 },
        rewardsJson: { money: 600, exp: 2 },
        penaltiesJson: { healthDamageSuperficial: 1, money: 150 },
        category: 'OPERATION',
        maxCompletions: null,
        cooldownMinutes: 30,
        directorContext: 'ACT1_PREP_INCOME',
    });
    await upsertById(models_1.DefinitionMissionIdleAction, 'a1000011-0000-4000-8000-000000000001', {
        missionId: MISSION_IDS.INCOME,
        stepOrder: 1,
        name: 'Conferir Manifesto de Carga',
        description: 'Verificar lacres térmicos dos lotes de sangue O- antes da saída na Brigadeiro.',
        difficulty: 5,
        attributeReq: 'Raciocínio',
        skillReq: 'Percepção',
        successText: 'Você identifica um rastreador clandestino no para-choque e o remove antes da partida.',
        failureText: 'Um auditor curioso fotografa a placa da van antes que você bloqueie o ângulo.',
    });
    await upsertById(models_1.DefinitionMissionIdleAction, 'a1000011-0000-4000-8000-000000000002', {
        missionId: MISSION_IDS.INCOME,
        stepOrder: 2,
        name: 'Desviar de Bloqueio na Faria Lima',
        description: 'Guiar o comboio por vias secundárias para evitar patrulha da polícia privada.',
        difficulty: 5,
        attributeReq: 'Autocontrole',
        skillReq: 'Condução',
        successText: 'A van atravessa o corredor comercial sem alertas e o pagamento é liberado na hora.',
        failureText: 'Uma freada brusca chama atenção da segurança privada e exige recuo tático.',
    });
    // 2. Equipamento
    await upsertById(models_1.DefinitionMissionIdle, MISSION_IDS.GEAR, {
        locationId: DISTRICTS.BELENZINHO,
        title: '[Ato 1 • Equipamento] Interceptar Terminal da AlphaSecurity',
        description: 'Vans táticas ligadas à conspiração estacionam perto da Radial Leste. Recupere um Notebook Criptografado (SchreckNET) operacional para desbloquear invasões nas Crônicas do Ato 1.',
        durationMinutes: 8,
        baseDifficulty: 4,
        allowedRequirements: { tier: 1 },
        rewardsJson: { money: 250, exp: 3, equipmentDropId: EQUIPMENT_NOTEBOOK_ID },
        penaltiesJson: { healthDamageSuperficial: 1, willpowerDamageSuperficial: 1 },
        category: 'OPERATION',
        maxCompletions: null,
        cooldownMinutes: 45,
        directorContext: 'ACT1_PREP_GEAR',
    });
    await upsertById(models_1.DefinitionMissionIdleAction, 'a1000012-0000-4000-8000-000000000001', {
        missionId: MISSION_IDS.GEAR,
        stepOrder: 1,
        name: 'Aproximação pelo Viaduto',
        description: 'Descer sem ser detectado pelos sensores térmicos da van no Belenzinho.',
        difficulty: 5,
        attributeReq: 'Destreza',
        skillReq: 'Furtividade',
        successText: 'Você se esgueira no ponto cego da câmera e alcança a porta traseira.',
        failureText: 'Um sensor dispara um bipe seco e alerta os seguranças da guarita.',
    });
    await upsertById(models_1.DefinitionMissionIdleAction, 'a1000012-0000-4000-8000-000000000002', {
        missionId: MISSION_IDS.GEAR,
        stepOrder: 2,
        name: 'Extrair Terminal Criptografado',
        description: 'Desconectar o notebook tático antes que o alarme remoto trave o disco.',
        difficulty: 6,
        attributeReq: 'Inteligência',
        skillReq: 'Tecnologia',
        successText: 'O terminal é desconectado com a chave de acesso intacta na memória!',
        failureText: 'O alarme silencioso dispara e você precisa fugir sob disparos de advertência.',
    });
    // 3. Limpeza (Propina 15 DP)
    await upsertById(models_1.DefinitionMissionIdle, MISSION_IDS.CLEANUP_BRIBE, {
        locationId: DISTRICTS.ITAIM_BIBI,
        title: '[Ato 1 • Limpeza] Subornar Corregedor do 15º DP',
        description: 'Operação de contramedida junto ao Delegado Rogério Vasques para arquivar boletins de ocorrência e remover marcas de PROCURADO_POLICIA, DETIDO_DELEGACIA ou FERIDO_GRAVE.',
        durationMinutes: 4,
        baseDifficulty: 2,
        allowedRequirements: { tier: 1 },
        rewardsJson: { exp: 1 },
        penaltiesJson: { money: 200 },
        category: 'OPERATION',
        maxCompletions: null,
        cooldownMinutes: 20,
        directorContext: 'CLEANUP',
    });
    await upsertById(models_1.DefinitionMissionIdleAction, 'a1000013-0000-4000-8000-000000000001', {
        missionId: MISSION_IDS.CLEANUP_BRIBE,
        stepOrder: 1,
        name: 'Entrega do Envelope no Estacionamento',
        description: 'Negociar o arquivamento direto com o contato policial no subsolo do 15º DP.',
        difficulty: 4,
        attributeReq: 'Manipulação',
        skillReq: 'Subterfúgio',
        successText: 'O Delegado assina a baixa do inquérito e seu nome some dos terminais de ronda.',
        failureText: 'O contato exige mais discrição e retém parte do valor sem concluir a baixa.',
    });
    // 4. Limpeza (Bueiros da Sé)
    await upsertById(models_1.DefinitionMissionIdle, MISSION_IDS.CLEANUP_SEWER, {
        locationId: DISTRICTS.SE_CENTRO,
        title: '[Ato 1 • Limpeza] Apagar Rastro nos Bueiros da Sé',
        description: 'Rede subterrânea de Benedito Meia-Légua para sumir com gravações, trocar placas e limpar marcas ativas de perseguição da ficha.',
        durationMinutes: 5,
        baseDifficulty: 3,
        allowedRequirements: { tier: 1 },
        rewardsJson: { exp: 2 },
        penaltiesJson: { willpowerDamageSuperficial: 1 },
        category: 'OPERATION',
        maxCompletions: null,
        cooldownMinutes: 30,
        directorContext: 'CLEANUP',
    });
    await upsertById(models_1.DefinitionMissionIdleAction, 'a1000014-0000-4000-8000-000000000001', {
        missionId: MISSION_IDS.CLEANUP_SEWER,
        stepOrder: 1,
        name: 'Queima de Provas na Galeria Pluvial',
        description: 'Cruzar os dutos da Sé com ajuda dos olheiros Nosferatu e apagar imagens de câmeras.',
        difficulty: 5,
        attributeReq: 'Raciocínio',
        skillReq: 'Manha',
        successText: 'Os registros de câmera são sobrescritos e suas marcas operacionais são arquivadas.',
        failureText: 'A equipe encontra patrulha da GCM na saída e recua sem finalizar a limpeza.',
    });
    console.log('[Act1] 4 Missões AFK de Preparação & Limpeza sincronizadas.');
}
async function seedChapter1() {
    const n1 = 'a1000101-0000-4000-8000-000000000001';
    const n2 = 'a1000101-0000-4000-8000-000000000002';
    const n3 = 'a1000101-0000-4000-8000-000000000003';
    const nEndOk = 'a1000101-0000-4000-8000-000000000004';
    const nEndWarn = 'a1000101-0000-4000-8000-000000000005';
    await upsertById(models_1.DefinitionStoryAdventure, ADV_IDS.CAP1, {
        title: 'Ato I — Cap. 1: O Convite da Cúpula',
        description: 'Itaim Bibi. A Senescal Beatriz "Vesper" Fontes convoca você às pressas após um ataque contra um hemocentro do Édito do Sangue Limpo. O rastro inicial aponta para os túneis da Sé.',
        firstNodeId: n1,
        maxCompletions: null,
    });
    await upsertById(models_1.DefinitionStoryNode, n1, {
        adventureId: ADV_IDS.CAP1,
        speakerName: NPCS.VESPER.name,
        rightCharacterImageUrl: NPCS.VESPER.avatar,
        themeId: THEMES.DIALOGUE_SALON,
        requiredNpcSpecies: NPCS.VESPER.species,
        requiredNpcId: NPCS.VESPER.id,
        isEnding: false,
        narrativeText: 'O Lounge Aurora está fechado para mortais nesta madrugada. Beatriz "Vesper" Fontes apoia uma pasta lacrada sobre o mármore escuro: "Alguém desviou três cargas do Édito no Itaim Bibi e culpou anarquistas. O Príncipe Henrique exige discrição absoluta. Você aceita investigar antes que os Ventrue peçam a cabeça de Helena?"',
    });
    await upsertById(models_1.DefinitionStoryNode, n2, {
        adventureId: ADV_IDS.CAP1,
        speakerName: NPCS.VESPER.name,
        rightCharacterImageUrl: NPCS.VESPER.avatar,
        themeId: THEMES.INVESTIGATION_ROOM,
        isEnding: false,
        narrativeText: 'Vesper desliza as fotos da cena do crime pelo tampo da mesa. As marcas de arrombamento foram feitas com precisão militar e há um crachá queimado da AlphaSecurity perto da saída de serviço — além de um código rabiscado apontando para as galerias da Sé.',
    });
    await upsertById(models_1.DefinitionStoryNode, n3, {
        adventureId: ADV_IDS.CAP1,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.DIALOGUE_ROOM,
        isEnding: false,
        narrativeText: 'Antes de encerrar a audiência, um mensageiro entrega a Vesper um recado de Benedito Meia-Légua: "Os ratos da Sé viram quem pagou pela carga, mas o preço para descer aos túneis é alto." Você precisa decidir como garantir sua entrada no subsolo.',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndOk, {
        adventureId: ADV_IDS.CAP1,
        speakerName: NPCS.VESPER.name,
        rightCharacterImageUrl: NPCS.VESPER.avatar,
        themeId: THEMES.DIALOGUE_SALON,
        isEnding: true,
        narrativeText: 'Vesper assente com um sorriso frio e entrega o salvo-conduto lacrado do Itaim. "Procure Benedito na Sé / Centro Velho. Se precisar de caixa ou equipamento de invasão, prepare-se antes nas operações de rua." (Capítulo 1 concluído — avance para o Capítulo 2: Ecos nos Túneis da Sé.)',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndWarn, {
        adventureId: ADV_IDS.CAP1,
        speakerName: NPCS.VESPER.name,
        rightCharacterImageUrl: NPCS.VESPER.avatar,
        themeId: THEMES.DIALOGUE_ROOM,
        isEnding: true,
        narrativeText: 'Sua abordagem chamou atenção de olheiros na portaria, mas Vesper ainda assim libera a pista principal: o rastro leva à Sé / Centro Velho. "Cuidado nos bueiros — nem todos que descem voltam inteiros." (Capítulo 1 concluído — avance para o Capítulo 2.)',
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000201-0000-4000-8000-000000000001', {
        nodeId: n1,
        choiceText: 'Ler a etiqueta social da Corte e assumir o contrato com firmeza (Carisma + Etiqueta)',
        attributeReq: 'Carisma',
        skillReq: 'Etiqueta',
        difficulty: 2,
        successNodeId: n2,
        failureNodeId: n3,
        themeId: THEMES.DIALOGUE_SALON,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000201-0000-4000-8000-000000000002', {
        nodeId: n1,
        choiceText: 'Examinar imediatamente as fotos do hemocentro em busca de falhas (Inteligência + Investigação)',
        attributeReq: 'Inteligência',
        skillReq: 'Investigação',
        difficulty: 2,
        successNodeId: n2,
        failureNodeId: n3,
        themeId: THEMES.INVESTIGATION_ROOM,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000201-0000-4000-8000-000000000003', {
        nodeId: n2,
        choiceText: 'Cruzar o código do crachá com os registros da AlphaSecurity',
        successNodeId: nEndOk,
        themeId: THEMES.INVESTIGATION_ROOM,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000201-0000-4000-8000-000000000004', {
        nodeId: n3,
        choiceText: 'Aceitar o risco e seguir para a Sé sem apoio adicional',
        successNodeId: nEndWarn,
        themeId: THEMES.DIALOGUE_ROOM,
    });
}
async function seedChapter2() {
    const n1 = 'a1000102-0000-4000-8000-000000000001';
    const nIgorAlive = 'a1000102-0000-4000-8000-000000000002';
    const nIgorDead = 'a1000102-0000-4000-8000-000000000003';
    const nEndSpared = 'a1000102-0000-4000-8000-000000000004';
    const nEndKilled = 'a1000102-0000-4000-8000-000000000005';
    const nEndCrimeScene = 'a1000102-0000-4000-8000-000000000006';
    await upsertById(models_1.DefinitionStoryAdventure, ADV_IDS.CAP2, {
        title: 'Ato I — Cap. 2: Ecos nos Túneis da Sé',
        description: 'Sé / Centro Velho. Benedito Meia-Légua indica o técnico Igor Mendes como a única testemunha viva das vans clandestinas. Decisões letais aqui ecoam para todos os jogadores de Nocturna (Rota A / Rota B).',
        firstNodeId: n1,
        maxCompletions: null,
    });
    await upsertById(models_1.DefinitionStoryNode, n1, {
        adventureId: ADV_IDS.CAP2,
        speakerName: NPCS.BENEDITO.name,
        rightCharacterImageUrl: NPCS.BENEDITO.avatar,
        themeId: THEMES.STEALTH_SEWER,
        requiredNpcSpecies: NPCS.BENEDITO.species,
        requiredNpcId: NPCS.BENEDITO.id,
        isEnding: false,
        narrativeText: 'Sob as arcadas úmidas da Catedral da Sé, Benedito Meia-Légua fecha sua caderneta manchada. "As vans descarregaram caixas lacradas rumo ao Belenzinho. Quem abriu as grades da 23 de Maio foi o técnico mortal Igor Mendes. Desça até a boca de lobo e descubra para quem ele trabalha."',
    });
    // ROTA A: Igor vivo
    await upsertById(models_1.DefinitionStoryNode, nIgorAlive, {
        adventureId: ADV_IDS.CAP2,
        speakerName: NPCS.IGOR.name,
        rightCharacterImageUrl: NPCS.IGOR.avatar,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
        requiredNpcSpecies: NPCS.IGOR.species,
        requiredNpcId: NPCS.IGOR.id,
        fallbackDeadNodeId: nIgorDead,
        isEnding: false,
        narrativeText: 'Na galeria pluvial da 23 de Maio, Igor Mendes ilumina o túnel com a lanterna de capacete e recua assustado ao ver você surgir das sombras. Ele segura o tablet de manutenção com as ordens de serviço da AlphaSecurity no Belenzinho. Ele sabe demais.',
    });
    // ROTA B: Igor já morreu no mundo compartilhado (Soft-Death por outro jogador)
    await upsertById(models_1.DefinitionStoryNode, nIgorDead, {
        adventureId: ADV_IDS.CAP2,
        speakerName: 'NARRADOR (CENA DO CRIME)',
        rightCharacterImageUrl: null,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
        isEnding: false,
        narrativeText: '⚠️ ROTA B ATIVADA (MUNDO COMPARTILHADO): Ao chegar à galeria da 23 de Maio, você encontra fita amarela da perícia policial e manchas secas no concreto. Igor Mendes já foi eliminado anteriormente em Nocturna! Um agente distraído deixou a caixa de ferramentas do técnico atrás de uma válvula.',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndSpared, {
        adventureId: ADV_IDS.CAP2,
        speakerName: NPCS.IGOR.name,
        rightCharacterImageUrl: NPCS.IGOR.avatar,
        themeId: THEMES.DIALOGUE_ALLEY,
        isEnding: true,
        narrativeText: 'Igor entrega a senha de acesso das docas do Belenzinho e jura silêncio absoluto. Você garante a pista sem deixar cadáveres para a Gazeta ou Caçadores investigarem. (Capítulo 2 concluído — siga para o Capítulo 3: O Dossiê da Linha Leste.)',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndKilled, {
        adventureId: ADV_IDS.CAP2,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.COMBAT_BRAWL,
        isEnding: true,
        narrativeText: 'Você silencia Igor Mendes definitivamente nas galerias escuras e arranca o tablet de sua mão fria. A coordenada aponta para o Belenzinho — mas a morte do técnico acaba de entrar no radar da Gazeta da Noite e dos futuros jogadores! (Capítulo 2 concluído — siga para o Capítulo 3.)',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndCrimeScene, {
        adventureId: ADV_IDS.CAP2,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
        isEnding: true,
        narrativeText: 'Mesmo com o técnico morto, você recupera o diário de manutenção e o código da doca clandestina no Belenzinho antes que a perícia recolha o restante das provas. (Capítulo 2 concluído via Rota B — siga para o Capítulo 3.)',
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000202-0000-4000-8000-000000000001', {
        nodeId: n1,
        choiceText: 'Descer pelas galerias pluviais até o setor de Igor Mendes',
        successNodeId: nIgorAlive,
        themeId: THEMES.STEALTH_SEWER,
    });
    // Escolhas sobre Igor Vivo (Rota A)
    await upsertById(models_1.DefinitionStoryChoice, 'a1000202-0000-4000-8000-000000000002', {
        nodeId: nIgorAlive,
        choiceText: 'Subornar e intimidar Igor para entregar os códigos e sumir (R$ 300 — Manipulação + Manha)',
        attributeReq: 'Manipulação',
        skillReq: 'Manha',
        difficulty: 2,
        requiredMoney: 300,
        successNodeId: nEndSpared,
        failureNodeId: nEndSpared,
        themeId: THEMES.DIALOGUE_ALLEY,
        directorOutcomeTag: 'SPARE_TARGET',
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000202-0000-4000-8000-000000000003', {
        nodeId: nIgorAlive,
        choiceText: '💀 Eliminar Igor Mendes para não deixar testemunhas e tomar o tablet (Força + Briga)',
        attributeReq: 'Força',
        skillReq: 'Briga',
        difficulty: 2,
        successNodeId: nEndKilled,
        failureNodeId: nEndSpared,
        themeId: THEMES.COMBAT_BRAWL,
        directorOutcomeTag: 'KILL_TARGET',
    });
    // Escolhas na Cena do Crime (Rota B)
    await upsertById(models_1.DefinitionStoryChoice, 'a1000202-0000-4000-8000-000000000004', {
        nodeId: nIgorDead,
        choiceText: 'Vasculhar a caixa de ferramentas de Igor sem alertar os peritos (Destreza + Furtividade)',
        attributeReq: 'Destreza',
        skillReq: 'Furtividade',
        difficulty: 2,
        successNodeId: nEndCrimeScene,
        failureNodeId: nEndCrimeScene,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
    });
}
async function seedChapter3() {
    const n1 = 'a1000103-0000-4000-8000-000000000001';
    const nCaioAlive = 'a1000103-0000-4000-8000-000000000002';
    const nCaioDead = 'a1000103-0000-4000-8000-000000000003';
    const nServer = 'a1000103-0000-4000-8000-000000000004';
    const nEndSuccess = 'a1000103-0000-4000-8000-000000000005';
    const nEndKilled = 'a1000103-0000-4000-8000-000000000006';
    await upsertById(models_1.DefinitionStoryAdventure, ADV_IDS.CAP3, {
        title: 'Ato I — Cap. 3: O Dossiê da Linha Leste',
        description: 'Belenzinho. As coordenadas levam a um sobrado de escutas da Célula Linha Leste. Exige preparo prévio (Notebook Criptografado ou R$ 600 de Missões AFK) e decide o destino do caçador Caio "Sombra-Zero" Braga.',
        firstNodeId: n1,
        maxCompletions: null,
    });
    await upsertById(models_1.DefinitionStoryNode, n1, {
        adventureId: ADV_IDS.CAP3,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.DIALOGUE_ALLEY,
        isEnding: false,
        narrativeText: 'Sob a garoa da Radial Leste no Belenzinho, o sobrado de rádio tem câmeras térmicas apontadas para a rua. Você precisa entrar no posto de escuta onde estão os nomes dos financiadores Ventrue. Como pretende romper o cerco?',
    });
    await upsertById(models_1.DefinitionStoryNode, nCaioAlive, {
        adventureId: ADV_IDS.CAP3,
        speakerName: NPCS.CAIO.name,
        rightCharacterImageUrl: NPCS.CAIO.avatar,
        themeId: THEMES.COMBAT_BRAWL,
        requiredNpcSpecies: NPCS.CAIO.species,
        requiredNpcId: NPCS.CAIO.id,
        fallbackDeadNodeId: nCaioDead,
        isEnding: false,
        narrativeText: 'Dentro da sala de monitores, Caio "Sombra-Zero" Braga gira a cadeira com um sinalizador de magnésio na mão! "Eu sabia que o sangue da Sé ia trazer um sanguessuga até aqui." Ao lado dele pisca o servidor com o dossiê bancário de Higienópolis.',
    });
    await upsertById(models_1.DefinitionStoryNode, nCaioDead, {
        adventureId: ADV_IDS.CAP3,
        speakerName: 'NARRADOR (ESCONDERIJO ABANDONADO)',
        rightCharacterImageUrl: null,
        themeId: THEMES.INVESTIGATION_ROOM,
        isEnding: false,
        narrativeText: '⚠️ ROTA B ATIVADA (MUNDO COMPARTILHADO): O sobrado da Linha Leste está revirado e vazio — Caio "Sombra-Zero" Braga já tombou em conflito recente. Os discos rígidos reservas continuam ligados sob a mesa de rádio.',
    });
    await upsertById(models_1.DefinitionStoryNode, nServer, {
        adventureId: ADV_IDS.CAP3,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.INVESTIGATION_ROOM,
        isEnding: false,
        narrativeText: 'Com o caminho livre diante do servidor principal, os arquivos estão protegidos por criptografia bancária de Higienópolis. Só um terminal dedicado ou perícia técnica avançada extrairá o nome do mandante.',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndSuccess, {
        adventureId: ADV_IDS.CAP3,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.INVESTIGATION_ROOM,
        isEnding: true,
        narrativeText: 'Os extratos bancários revelam transferências de uma conta em Higienópolis assinadas pelo Dr. Otávio Prado, com escolta da Capela de Perdizes! (Capítulo 3 concluído — avance para o Capítulo 4: Sangue e Vidro em Higienópolis.)',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndKilled, {
        adventureId: ADV_IDS.CAP3,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.COMBAT_BRAWL,
        isEnding: true,
        narrativeText: 'Caio "Sombra-Zero" Braga cai entre faíscas e monitores estilhaçados. Você copia o dossiê apontando para o Dr. Otávio Prado em Higienópolis, mas a morte do caçador altera o mundo compartilhado e acorda retaliações! (Capítulo 3 concluído — siga para o Capítulo 4.)',
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000203-0000-4000-8000-000000000001', {
        nodeId: n1,
        choiceText: 'Pagar R$ 600 a olheiros locais para desligar as câmeras da rua e entrar pela janela',
        requiredMoney: 600,
        successNodeId: nCaioAlive,
        themeId: THEMES.DIALOGUE_ALLEY,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000203-0000-4000-8000-000000000002', {
        nodeId: n1,
        choiceText: 'Forçar a entrada pelos fundos na surdina (Destreza + Furtividade)',
        attributeReq: 'Destreza',
        skillReq: 'Furtividade',
        difficulty: 3,
        successNodeId: nCaioAlive,
        failureNodeId: nCaioAlive,
        themeId: THEMES.STEALTH_SEWER,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000203-0000-4000-8000-000000000003', {
        nodeId: nCaioAlive,
        choiceText: 'Neutralizar o sinalizador e dominar o servidor sem matá-lo (Destreza + Ladroagem)',
        attributeReq: 'Destreza',
        skillReq: 'Ladroagem',
        difficulty: 2,
        successNodeId: nServer,
        failureNodeId: nServer,
        themeId: THEMES.INVESTIGATION_ROOM,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000203-0000-4000-8000-000000000004', {
        nodeId: nCaioAlive,
        choiceText: '💀 Executar Caio "Sombra-Zero" Braga e tomar o HD físico (Força + Briga)',
        attributeReq: 'Força',
        skillReq: 'Briga',
        difficulty: 2,
        successNodeId: nEndKilled,
        failureNodeId: nServer,
        themeId: THEMES.COMBAT_BRAWL,
        directorOutcomeTag: 'KILL_TARGET',
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000203-0000-4000-8000-000000000005', {
        nodeId: nCaioDead,
        choiceText: 'Conectar aos discos reservas deixados na sala de rádio',
        successNodeId: nServer,
        themeId: THEMES.INVESTIGATION_ROOM,
    });
    // Portão de equipamento AFK -> Crônica
    await upsertById(models_1.DefinitionStoryChoice, 'a1000203-0000-4000-8000-000000000006', {
        nodeId: nServer,
        choiceText: '💻 Plug-in SchreckNET: decifrar servidor sem erro (Requer Notebook Criptografado)',
        requiredEquipmentId: EQUIPMENT_NOTEBOOK_ID,
        successNodeId: nEndSuccess,
        themeId: THEMES.INVESTIGATION_ROOM,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000203-0000-4000-8000-000000000007', {
        nodeId: nServer,
        choiceText: 'Tentar quebrar a criptografia manualmente no terminal (Inteligência + Tecnologia)',
        attributeReq: 'Inteligência',
        skillReq: 'Tecnologia',
        difficulty: 4,
        successNodeId: nEndSuccess,
        failureNodeId: nEndSuccess,
        themeId: THEMES.INVESTIGATION_ROOM,
    });
}
async function seedChapter4() {
    const n1 = 'a1000104-0000-4000-8000-000000000001';
    const n2 = 'a1000104-0000-4000-8000-000000000002';
    const nElisa = 'a1000104-0000-4000-8000-000000000003';
    const nEnd = 'a1000104-0000-4000-8000-000000000004';
    await upsertById(models_1.DefinitionStoryAdventure, ADV_IDS.CAP4, {
        title: 'Ato I — Cap. 4: Sangue e Vidro em Higienópolis',
        description: 'Higienópolis & Perdizes. Com o rastro financeiro em mãos, você se infiltra no clube privado do Dr. Otávio Prado e enfrenta a Lâmina Tremere Elisa Kauffmann Abramovich para selar as provas do golpe.',
        firstNodeId: n1,
        maxCompletions: null,
    });
    await upsertById(models_1.DefinitionStoryNode, n1, {
        adventureId: ADV_IDS.CAP4,
        speakerName: NPCS.OTAVIO.name,
        rightCharacterImageUrl: NPCS.OTAVIO.avatar,
        themeId: THEMES.DIALOGUE_SALON,
        requiredNpcSpecies: NPCS.OTAVIO.species,
        requiredNpcId: NPCS.OTAVIO.id,
        isEnding: false,
        narrativeText: 'No Clube Privado da Praça Buenos Aires, taças de cristal tilintam sob lustres baixos. Dr. Otávio Prado observa a recepção à distância enquanto seus seguranças filtram convidados. Você precisa acessar a sala de cofres no subsolo.',
    });
    await upsertById(models_1.DefinitionStoryNode, n2, {
        adventureId: ADV_IDS.CAP4,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
        isEnding: false,
        narrativeText: 'No corredor blindado do subsolo, o cofre contém os contratos originais de bandeira falsa contra os hemocentros do Príncipe. Antes que você feche a maleta, o ar aquece com cheiro de enxofre e sangue.',
    });
    await upsertById(models_1.DefinitionStoryNode, nElisa, {
        adventureId: ADV_IDS.CAP4,
        speakerName: NPCS.ELISA.name,
        rightCharacterImageUrl: NPCS.ELISA.avatar,
        themeId: THEMES.COMBAT_BRAWL,
        requiredNpcSpecies: NPCS.ELISA.species,
        requiredNpcId: NPCS.ELISA.id,
        isEnding: false,
        narrativeText: 'Elisa Kauffmann Abramovich bloqueia a saída de serviço com faíscas carmesins nos dedos! "O Conselho não permitirá que um neófito exponha os acordos de Higienópolis." Como pilar protegido do Ato 1, ela não cairá fácil.',
    });
    await upsertById(models_1.DefinitionStoryNode, nEnd, {
        adventureId: ADV_IDS.CAP4,
        speakerName: 'NARRADOR',
        rightCharacterImageUrl: null,
        themeId: THEMES.STEALTH_SEWER,
        isEnding: true,
        narrativeText: 'Elisa recua ferida pelas escadas de incêndio quando o alarme do prédio dispara, jurando retaliação. Você escapa na garoa com os contratos assinados pelo Dr. Otávio Prado! (Capítulo 4 concluído — avance para o Clímax no Capítulo 5: O Julgamento do Édito.)',
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000204-0000-4000-8000-000000000001', {
        nodeId: n1,
        choiceText: 'Comprar credencial VIP falsificada na portaria (Requer R$ 800)',
        requiredMoney: 800,
        successNodeId: n2,
        themeId: THEMES.DIALOGUE_SALON,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000204-0000-4000-8000-000000000002', {
        nodeId: n1,
        choiceText: 'Infiltrar-se pelos dutos de serviço sem pagar (Destreza + Furtividade)',
        attributeReq: 'Destreza',
        skillReq: 'Furtividade',
        difficulty: 3,
        successNodeId: n2,
        failureNodeId: nElisa,
        themeId: THEMES.STEALTH_SEWER,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000204-0000-4000-8000-000000000003', {
        nodeId: n2,
        choiceText: 'Recolher os contratos assinados e enfrentar quem vier pela saída',
        successNodeId: nElisa,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000204-0000-4000-8000-000000000004', {
        nodeId: nElisa,
        choiceText: 'Pressionar Elisa com tudo para abrir rota de fuga (Vigor + Atletismo)',
        attributeReq: 'Vigor',
        skillReq: 'Atletismo',
        difficulty: 3,
        successNodeId: nEnd,
        failureNodeId: nEnd,
        themeId: THEMES.COMBAT_BRAWL,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000204-0000-4000-8000-000000000005', {
        nodeId: nElisa,
        choiceText: 'Usar blefe político sobre a queda de Prado para fazê-la hesitar (Manipulação + Subterfúgio)',
        attributeReq: 'Manipulação',
        skillReq: 'Subterfúgio',
        difficulty: 3,
        successNodeId: nEnd,
        failureNodeId: nEnd,
        themeId: THEMES.DIALOGUE_SALON,
    });
}
async function seedChapter5() {
    const n1 = 'a1000105-0000-4000-8000-000000000001';
    const n2 = 'a1000105-0000-4000-8000-000000000002';
    const nEndEdict = 'a1000105-0000-4000-8000-000000000003';
    const nEndShadow = 'a1000105-0000-4000-8000-000000000004';
    await upsertById(models_1.DefinitionStoryAdventure, ADV_IDS.CAP5, {
        title: 'Ato I — Cap. 5: O Julgamento do Édito (Final do Ato 1)',
        description: 'Itaim Bibi — Cúpula de Vidro. Clímax do Ato 1 diante do Príncipe Henrique Silveira e de Helena Albuquerque. Apresente o dossiê contra a conspiração Ventrue e defina o equilíbrio político de Nocturna.',
        firstNodeId: n1,
        maxCompletions: null,
    });
    await upsertById(models_1.DefinitionStoryNode, n1, {
        adventureId: ADV_IDS.CAP5,
        speakerName: NPCS.HENRIQUE.name,
        rightCharacterImageUrl: NPCS.HENRIQUE.avatar,
        themeId: THEMES.DIALOGUE_SALON,
        requiredNpcSpecies: NPCS.HENRIQUE.species,
        requiredNpcId: NPCS.HENRIQUE.id,
        isEnding: false,
        narrativeText: 'No topo da Torre Faria Lima, a chuva ácida escorre pelos vidros panorâmicos. O Príncipe Henrique Silveira observa a cidade ao lado de Helena Albuquerque e Beatriz Vesper. "Você atravessou os túneis da Sé, a Linha Leste e Higienópolis. O que trouxe para salvar o Édito?"',
    });
    await upsertById(models_1.DefinitionStoryNode, n2, {
        adventureId: ADV_IDS.CAP5,
        speakerName: NPCS.HELENA.name,
        rightCharacterImageUrl: NPCS.HELENA.avatar,
        themeId: THEMES.DIALOGUE_SALON,
        requiredNpcSpecies: NPCS.HELENA.species,
        requiredNpcId: NPCS.HELENA.id,
        isEnding: false,
        narrativeText: 'Helena Albuquerque lê os extratos assinados por Dr. Otávio Prado com olhar firme, enquanto alertas da Segunda Inquisição piscam discretamente nos monitores da Cúpula. "Se tornarmos isso público na Corte hoje, os Ventrue podem reagir antes do amanhecer. Qual será a sua palavra final, neófito?"',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndEdict, {
        adventureId: ADV_IDS.CAP5,
        speakerName: NPCS.HENRIQUE.name,
        rightCharacterImageUrl: NPCS.HENRIQUE.avatar,
        themeId: THEMES.DIALOGUE_SALON,
        isEnding: true,
        narrativeText: '🏆 FIM DO ATO 1 — O PACTO MANTIDO: O Príncipe Henrique ergue a taça e decreta intervenção imediata nos ativos de Higienópolis. O Édito do Sangue Limpo sobreviveu à primeira ofensiva, mas a Segunda Inquisição (Nível 4) e a retaliação dos anciões já se movem para o Ato 2!',
    });
    await upsertById(models_1.DefinitionStoryNode, nEndShadow, {
        adventureId: ADV_IDS.CAP5,
        speakerName: NPCS.VESPER.name,
        rightCharacterImageUrl: NPCS.VESPER.avatar,
        themeId: THEMES.DIALOGUE_ROOM,
        isEnding: true,
        narrativeText: '🏆 FIM DO ATO 1 — SILÊNCIO NA SCHRECKNET: Você entrega cópias criptografadas apenas aos corretores subterrâneos e mantém Otávio Prado sob chantagem silenciosa. A paz aparente na Cúpula de Vidro esconde uma bomba-relógio pronta para explodir no Ato 2!',
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000205-0000-4000-8000-000000000001', {
        nodeId: n1,
        choiceText: 'Expor formalmente o dossiê de Higienópolis diante da Corte (Carisma + Política)',
        attributeReq: 'Carisma',
        skillReq: 'Política',
        difficulty: 3,
        successNodeId: n2,
        failureNodeId: n2,
        themeId: THEMES.DIALOGUE_SALON,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000205-0000-4000-8000-000000000002', {
        nodeId: n1,
        choiceText: 'Entregar o dossiê lacrado diretamente a Helena e ao Príncipe',
        successNodeId: n2,
        themeId: THEMES.DIALOGUE_SALON,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000205-0000-4000-8000-000000000003', {
        nodeId: n2,
        choiceText: 'Defender o Édito do Sangue Limpo e selar lealdade à Cúpula de Vidro',
        successNodeId: nEndEdict,
        themeId: THEMES.DIALOGUE_SALON,
    });
    await upsertById(models_1.DefinitionStoryChoice, 'a1000205-0000-4000-8000-000000000004', {
        nodeId: n2,
        choiceText: 'Vazar uma cópia anônima na SchreckNET para manter todas as facções em xeque',
        successNodeId: nEndShadow,
        themeId: THEMES.DIALOGUE_ROOM,
    });
}
async function seedAct1DirectorRules() {
    await upsertById(models_1.WorldDirectorRule, RULE_IDS.ALPHA_FAIL, {
        name: '[Ato 1] Falha na Interceptação da AlphaSecurity',
        triggerEvent: 'MISSION_FAILED',
        targetMissionId: MISSION_IDS.GEAR,
        targetDistrictId: null,
        channel: 'TV_URGENT',
        severity: 'WARNING',
        headlineTemplates: [
            'Alerta na Radial Leste: tentativa de invasão a van tática em {{districtName}}',
            'Polícia e segurança privada reforçam cerco após incidente em {{districtName}}',
        ],
        bodyTemplates: [
            'Um veículo blindado de monitoramento sofreu tentativa de violação em {{districtName}} agora há pouco. Suspeito segue foragido na região.',
        ],
        applyTagCode: 'PROCURADO_POLICIA',
        tagDurationMinutes: 180,
        heatDelta: 1,
        cooldownMinutes: 60,
        unlockCleanupMissionId: MISSION_IDS.CLEANUP_BRIBE,
        isActive: true,
    });
    await upsertById(models_1.WorldDirectorRule, RULE_IDS.ESCORT_MESSY, {
        name: '[Ato 1] Brutalidade em Escolta do Sangue Limpo',
        triggerEvent: 'MESSY_CRITICAL',
        targetMissionId: MISSION_IDS.INCOME,
        targetDistrictId: null,
        channel: 'SCHRECKNET',
        severity: 'WARNING',
        headlineTemplates: [
            'SchreckNET: violência excessiva registrada em escolta do Édito em {{districtName}}',
        ],
        bodyTemplates: [
            'Corretores reportam que {{playerName}} perdeu o controle durante a operação "{{missionTitle}}" em {{districtName}}. A Senescal exige contenção.',
        ],
        applyTagCode: 'RASTRO_SANGUE',
        tagDurationMinutes: 120,
        heatDelta: 1,
        cooldownMinutes: 60,
        unlockCleanupMissionId: MISSION_IDS.CLEANUP_SEWER,
        isActive: true,
    });
    await upsertById(models_1.WorldDirectorRule, RULE_IDS.ACT1_BESTIAL, {
        name: '[Ato 1] Escândalo e Quebra de Máscara na Gazeta',
        triggerEvent: 'BESTIAL_FAILURE',
        targetMissionId: null,
        targetDistrictId: DISTRICTS.ITAIM_BIBI,
        channel: 'GAZETA',
        severity: 'CRITICAL',
        headlineTemplates: [
            'Pânico noturno perto de clínica médica em {{districtName}} mobiliza autoridades',
        ],
        bodyTemplates: [
            'Testemunhas relataram agressão inexplicável nas imediações de {{districtName}} recentemente. A Corregedoria abriu inquérito de emergência.',
        ],
        applyTagCode: 'QUEBRA_MASCARA',
        tagDurationMinutes: 240,
        heatDelta: 2,
        cooldownMinutes: 60,
        unlockCleanupMissionId: MISSION_IDS.CLEANUP_BRIBE,
        isActive: true,
    });
    console.log('[Act1] 3 Regras do World Director (TV_URGENT / SCHRECKNET / GAZETA) sincronizadas.');
}
async function run() {
    try {
        await models_1.sequelize.authenticate();
        console.log('[Act1] Conectado ao MySQL de produção.');
        await protectAct1CoreNpcs();
        await seedAct1Equipment();
        await seedAct1Missions();
        await seedChapter1();
        await seedChapter2();
        await seedChapter3();
        await seedChapter4();
        await seedChapter5();
        await seedAct1DirectorRules();
        console.log('✅ [Act1] Seed completo da Campanha V1 (Ato 1 de Nocturna) finalizado com sucesso!');
    }
    catch (error) {
        console.error('❌ [Act1] Erro ao executar seedAct1Campaign:', error);
        process.exitCode = 1;
    }
    finally {
        await models_1.sequelize.close();
    }
}
run();
