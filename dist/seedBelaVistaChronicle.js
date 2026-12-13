"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const models_1 = require("./models");
/**
 * Seed 100% aditivo e idempotente da Crônica "Bisturi nas Sombras: O Caso da Bela Vista"
 * (adaptada do simulado em outros/simulado para o palco Visual Novel em 4 camadas).
 */
const MEDIA = {
    BG_BECO: '/uploads/stories/bela_vista_assets/cena_01_beco_bela_vista.jpg',
    BG_DELEGACIA: '/uploads/stories/bela_vista_assets/cena_02_fundos_delegacia.jpg',
    BG_CENTRO: '/uploads/stories/bela_vista_assets/cena_03_centro_velho_apagao.jpg',
    BG_GALPAO: '/uploads/stories/bela_vista_assets/cena_04_galpao_cirurgiao.jpg',
    NPC_FLANELINHA: '/uploads/stories/bela_vista_assets/npc_01_flanelinha.jpg',
    NPC_PAULO: '/uploads/stories/bela_vista_assets/npc_02_inspetor_paulo.jpg',
    NPC_GAROTO: '/uploads/stories/bela_vista_assets/npc_03_garoto_enigmatico.jpg',
    NPC_RENATO: '/uploads/stories/bela_vista_assets/npc_04_dr_renato.jpg',
};
const THEME_CANDIDATES = {
    DIALOGUE_ALLEY: '5527e86f-879f-482e-b819-20e75dc3229b',
    INVESTIGATION_CORRIDOR: 'ff46d163-6db7-4ef4-a673-f0b74138d2ee',
    DIALOGUE_ROOM: '53c06128-c3c1-4e01-aa7a-3bc6c196de55',
    INVESTIGATION_ROOM: 'cd12f6ab-0b4c-4c0b-b315-5f5a61bc1a0d',
    STEALTH_SEWER: '56016853-bc73-48e6-b034-d40e0f82c56e',
    COMBAT_BRAWL: '478a607a-2bc9-4c44-a5ec-bf1d60022ed6',
    FEEDING_ALLEY: '0fc1d903-867f-4992-8b69-f89730f15889',
};
const ADV_ID = 'b1000000-0000-4000-8000-000000000001';
const NODES = {
    N01_OPENING: 'b1000100-0000-4000-8000-000000000001',
    N02_FLANELINHA: 'b1000100-0000-4000-8000-000000000002',
    N03_POLICIAL: 'b1000100-0000-4000-8000-000000000003',
    N04_CAMERA: 'b1000100-0000-4000-8000-000000000004',
    N05_DELEGACIA: 'b1000100-0000-4000-8000-000000000005',
    N06_IML_TWIST: 'b1000100-0000-4000-8000-000000000006',
    N07_GAROTO: 'b1000100-0000-4000-8000-000000000007',
    N08_GALPAO: 'b1000100-0000-4000-8000-000000000008',
    N09_END_A: 'b1000100-0000-4000-8000-000000000009',
    N10_END_B: 'b1000100-0000-4000-8000-000000000010',
    N11_END_C: 'b1000100-0000-4000-8000-000000000011',
    N12_END_D: 'b1000100-0000-4000-8000-000000000012',
};
const choiceId = (n) => `b1000200-0000-4000-8000-${String(n).padStart(12, '0')}`;
async function upsertById(model, id, values) {
    const existing = await model.findByPk(id);
    if (existing) {
        await existing.update(values);
        return existing;
    }
    return await model.create({ id, ...values });
}
async function resolveExistingThemes() {
    const rows = await models_1.DefinitionStoryTheme.findAll({ attributes: ['id'] });
    const existingIds = new Set(rows.map((r) => String(r.id)));
    const resolved = {};
    for (const [key, id] of Object.entries(THEME_CANDIDATES)) {
        resolved[key] = existingIds.has(id) ? id : null;
    }
    return resolved;
}
async function seedBelaVistaChronicle() {
    console.log('=== Seed: Bisturi nas Sombras: O Caso da Bela Vista ===');
    await models_1.sequelize.authenticate();
    const THEMES = await resolveExistingThemes();
    // 1. Criar/atualizar a Crônica pai (aponta para N01 após criar os nós)
    await upsertById(models_1.DefinitionStoryAdventure, ADV_ID, {
        title: 'Bisturi nas Sombras: O Caso da Bela Vista',
        description: '21h15, garoa ácida na Bela Vista. Dois corpos foram encontrados drenados e sem órgãos em um beco isolado. Entre o perímetro policial dos Alencar, o pendrive na delegacia e o apagão do Centro Velho, descubra quem está por trás do crime antes que o sol nasça.',
        coverImageUrl: MEDIA.BG_BECO,
        firstNodeId: null,
        maxCompletions: null,
    });
    // 2. Criar os 12 Nós (Finais primeiro, depois intermediários e abertura)
    await upsertById(models_1.DefinitionStoryNode, NODES.N09_END_A, {
        adventureId: ADV_ID,
        speakerName: 'NARRADOR',
        backgroundImageUrl: MEDIA.BG_GALPAO,
        rightCharacterImageUrl: null,
        themeId: THEMES.DIALOGUE_ROOM,
        isEnding: true,
        narrativeText: 'Você invade o galpão em silêncio absoluto, imobiliza **Dr. Renato Magalhães** com uma chave precisa e deixa o **dossiê do IML** junto ao **pendrive da câmera** sobre a mesa antes de desaparecer na noite.\n\nMinutos depois, as sirenes do **Delegado Ricardo Alencar** cercam o quarteirão. A mídia noticia a prisão de um cirurgião humano desequilibrado — a **Máscara** permanece intacta, o **Édito do Sangue Limpo** respira aliviado e o gabinete do **Príncipe Henrique Silveira** registra seu nome com respeito.',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N10_END_B, {
        adventureId: ADV_ID,
        speakerName: 'DR. RENATO MAGALHÃES',
        backgroundImageUrl: MEDIA.BG_GALPAO,
        rightCharacterImageUrl: MEDIA.NPC_RENATO,
        themeId: THEMES.DIALOGUE_ROOM,
        isEnding: true,
        narrativeText: 'Encurralado contra a bancada de bisturis, **Dr. Renato Magalhães** larga o aço trêmulo diante da sua pressão implacável.\n\nVocê não o entrega à polícia. Em vez disso, sela um acordo sombrio: ele passa a operar **exclusivamente nas sombras** sob seu controle — fornecendo bolsas de sangue limpas, silêncio cirúrgico e alavanca política contra o **Édito do Sangue Limpo**. Você sai antes das 06:00 com um novo peão valioso no tabuleiro de Nocturna.',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N11_END_C, {
        adventureId: ADV_ID,
        speakerName: 'NARRADOR',
        backgroundImageUrl: MEDIA.BG_GALPAO,
        rightCharacterImageUrl: null,
        themeId: THEMES.COMBAT_BRAWL,
        isEnding: true,
        narrativeText: 'A **Besta** cobra seu preço em segundos brutais. Quando o silêncio volta ao galpão, **Dr. Renato Magalhães** já não respira mais — suas vítimas na Bela Vista e na periferia estão vingadas de uma vez por todas.\n\nCom o céu começando a clarear atrás dos prédios, você apaga os rastros mais óbvios e recua pelas travessas escuras antes do amanhecer. O açougueiro caiu, mas o gosto amargo do sangue e as sirenes distantes lembram o quanto a noite em **Nocturna** cobra caro.',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N12_END_D, {
        adventureId: ADV_ID,
        speakerName: 'NARRADOR',
        backgroundImageUrl: MEDIA.BG_CENTRO,
        rightCharacterImageUrl: null,
        themeId: THEMES.STEALTH_SEWER,
        isEnding: true,
        narrativeText: 'O relógio marca **05:40** e uma faixa pálida de alvorada já rasga o horizonte atrás das torres do Centro. Você não arrisca virar cinzas no asfalto: memoriza a porta frontal e a janela lateral de madeira do galpão do **Dr. Renato Magalhães** e recua pelas sombras até trancar o **Refúgio** minutos antes das **06:00**.\n\nVocê sobreviveu à **Noite 01** com o nome e o endereço do verdadeiro culpado nas mãos — e a caçada pela alma de Nocturna recomeça assim que o sol se pôr.',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N08_GALPAO, {
        adventureId: ADV_ID,
        speakerName: 'DR. RENATO MAGALHÃES',
        backgroundImageUrl: MEDIA.BG_GALPAO,
        rightCharacterImageUrl: MEDIA.NPC_RENATO,
        themeId: THEMES.COMBAT_BRAWL,
        isEnding: false,
        narrativeText: 'Pela fresta estreita da janela do galpão improvisado, você confirma o alvo: **Dr. Renato Magalhães** está sozinho, suando frio, agitado e limpando instrumentos cirúrgicos ao lado de uma caixa térmica velha.\n\nO horizonte já começa a clarear atrás dos prédios — são **05:15 da manhã** e o **amanhecer (06:00)** se aproxima rápido. Você tem uma única janela de ação antes do sol nascer. O que você faz?',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N07_GAROTO, {
        adventureId: ADV_ID,
        speakerName: 'GAROTO ENIGMÁTICO',
        backgroundImageUrl: MEDIA.BG_CENTRO,
        rightCharacterImageUrl: MEDIA.NPC_GAROTO,
        themeId: THEMES.STEALTH_SEWER,
        isEnding: false,
        narrativeText: 'Ao cortar caminho pelo **Centro Velho** sob o apagão parcial, um garoto em roupas largas surge na esquina com uma estática estranha vibrando no ar. Ele observa você de cima a baixo com um sorriso irônico:\n\n"Todo mundo caçando monstros na Bela Vista... quando o açougueiro é de **carne e osso**. O galpão fica logo ali na divisa. Vai ter coragem de sujar as mãos ou vai fugir antes do sol?"\n\nA **Fome** arranha sua garganta diante da provocação.',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N06_IML_TWIST, {
        adventureId: ADV_ID,
        speakerName: 'NARRADOR',
        backgroundImageUrl: MEDIA.BG_DELEGACIA,
        rightCharacterImageUrl: null,
        themeId: THEMES.INVESTIGATION_ROOM,
        isEnding: false,
        narrativeText: 'Cruzando os registros do **IML** e dois boletins arquivados há três semanas na Brasilândia e no Capão Redondo, a máscara do mistério cai por completo:\n\n**Não houve marcas de presas** nas vítimas da Bela Vista. A drenagem foi feita por **punção arterial médica** e cortes cirúrgicos precisos. Tudo aponta para **Dr. Renato Magalhães (47 anos)** — ex-cirurgião vascular cassado por vício em opioides, escondido em um **galpão na divisa entre a Bela Vista e o Centro**.\n\nA cidade inteira acha que foi obra de vampiros, mas o culpado é um humano.',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N05_DELEGACIA, {
        adventureId: ADV_ID,
        speakerName: 'INSPETOR PAULO CUNHA',
        backgroundImageUrl: MEDIA.BG_DELEGACIA,
        rightCharacterImageUrl: MEDIA.NPC_PAULO,
        themeId: THEMES.DIALOGUE_ROOM,
        isEnding: false,
        narrativeText: 'No saguão da **Delegacia da Bela Vista**, dois policiais curiosos quase estragam sua abordagem. Recuando para o ponto cego da porta de serviço nos fundos, você espera sob a garoa até **Inspetor Paulo Cunha** sair acendendo um cigarro, tenso:\n\n"Fala rápido. Aqueles dois tiras estão de orelha em pé por causa do caso da Bela Vista. O que você quer daquela **câmera** antes que chegue no **Ricardo Alencar**?"',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N04_CAMERA, {
        adventureId: ADV_ID,
        speakerName: 'NARRADOR',
        backgroundImageUrl: MEDIA.BG_BECO,
        rightCharacterImageUrl: null,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
        isEnding: false,
        narrativeText: 'Nos fundos do beco da **Bela Vista**, você não encontra marcas de luta nem rastros de fuga no asfalto — **o trabalho foi limpo demais**.\n\nPorém, ao erguer os olhos sob a garoa, nota uma **câmera de vigilância pública** no poste da esquina apontada direto para a saída dos fundos. Se o **Delegado Ricardo Alencar** puxar as gravações das **21h00 às 21h40**, qualquer rastro sobrenatural pode explodir na **Segunda Inquisição**.',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N03_POLICIAL, {
        adventureId: ADV_ID,
        speakerName: 'POLICIAL DE PLANTÃO',
        backgroundImageUrl: MEDIA.BG_BECO,
        rightCharacterImageUrl: MEDIA.NPC_PAULO,
        themeId: THEMES.DIALOGUE_ALLEY,
        isEnding: false,
        narrativeText: 'O facho forte de uma lanterna corta a neblina e atinge seu rosto perto da fita zebrada. Um **policial do perímetro** estreita os olhos com a mão próxima ao coldre:\n\n"Ei, cidadão! A área aqui tá isolada por duplo homicídio. O que você tá fazendo rondando os fundos desse beco a essa hora?"',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N02_FLANELINHA, {
        adventureId: ADV_ID,
        speakerName: 'FLANELINHA DA BANCA',
        backgroundImageUrl: MEDIA.BG_BECO,
        rightCharacterImageUrl: MEDIA.NPC_FLANELINHA,
        themeId: THEMES.DIALOGUE_ALLEY,
        isEnding: false,
        narrativeText: 'Você desliza para a sombra da banca de jornal fechada. O **flanelinha** treme sob o toldo, olhando de soslaio para as viaturas:\n\n"Chefia, não vou mentir... eu **não vi ninguém saindo correndo** daquele beco. Antes das sirenes, passaram umas pessoas normais na calçada — só uma **mulher de preto** parou dois segundos e me deu vintão. Foi tudo silencioso demais."',
    });
    await upsertById(models_1.DefinitionStoryNode, NODES.N01_OPENING, {
        adventureId: ADV_ID,
        speakerName: 'NARRADOR',
        backgroundImageUrl: MEDIA.BG_BECO,
        rightCharacterImageUrl: null,
        themeId: THEMES.DIALOGUE_ALLEY,
        isEnding: false,
        narrativeText: '**Noite 01 — 21h15 | Bela Vista.** Sob garoa ácida fina, sirenes pintam de azul e vermelho um beco isolado. Dois corpos — **Márcia Tavares (36)** e **Lucas Tavares (12)** — foram encontrados drenados de sangue e sem órgãos.\n\nO **Delegado Ricardo Alencar** e a **Inspetora Marina Alencar** comandam a perícia. Tanto o **Príncipe Henrique Silveira** quanto a oposição de **Dr. Otávio Prado** querem saber quem quebrou o **Édito do Sangue Limpo** antes da **Segunda Inquisição**.\n\nUm flanelinha observa perto de uma banca fechada, e uma viela escura contorna o quarteirão.',
    });
    // Atualiza o firstNodeId da Crônica
    await upsertById(models_1.DefinitionStoryAdventure, ADV_ID, {
        firstNodeId: NODES.N01_OPENING,
    });
    // 3. Criar Escolhas (sem becos sem saída)
    // N01 -> Abertura
    await upsertById(models_1.DefinitionStoryChoice, choiceId(1), {
        nodeId: NODES.N01_OPENING,
        choiceText: '[FURTIVO] Cruzar o perímetro policial nas sombras até a banca de jornal',
        attributeReq: 'Destreza',
        skillReq: 'Furtividade',
        difficulty: 2,
        successNodeId: NODES.N02_FLANELINHA,
        failureNodeId: NODES.N03_POLICIAL,
        themeId: THEMES.DIALOGUE_ALLEY,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(2), {
        nodeId: NODES.N01_OPENING,
        choiceText: '[INVESTIGAR] Contornar pela viela lateral para examinar a saída dos fundos do beco',
        attributeReq: 'Raciocínio',
        skillReq: 'Investigação',
        difficulty: 2,
        successNodeId: NODES.N04_CAMERA,
        failureNodeId: NODES.N03_POLICIAL,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(3), {
        nodeId: NODES.N01_OPENING,
        choiceText: '[SUBMUNDO] Evitar a rua e puxar os registros do IML pelo terminal criptografado',
        attributeReq: 'Inteligência',
        skillReq: 'Tecnologia',
        difficulty: 2,
        successNodeId: NODES.N06_IML_TWIST,
        failureNodeId: NODES.N02_FLANELINHA,
        themeId: THEMES.INVESTIGATION_ROOM,
    });
    // N02 -> Flanelinha
    await upsertById(models_1.DefinitionStoryChoice, choiceId(4), {
        nodeId: NODES.N02_FLANELINHA,
        choiceText: '[MANHA] Acalmar o flanelinha e arrancar detalhes da rota dos fundos',
        attributeReq: 'Carisma',
        skillReq: 'Manha',
        difficulty: 2,
        successNodeId: NODES.N04_CAMERA,
        failureNodeId: NODES.N04_CAMERA,
        themeId: THEMES.DIALOGUE_ALLEY,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(5), {
        nodeId: NODES.N02_FLANELINHA,
        choiceText: '[PRONTIDÃO] Agradecer rápido e contornar o quarteirão pelos fundos do beco',
        attributeReq: 'Raciocínio',
        skillReq: 'Prontidão',
        difficulty: 2,
        successNodeId: NODES.N04_CAMERA,
        failureNodeId: NODES.N04_CAMERA,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
    });
    // N03 -> Abordagem Policial
    await upsertById(models_1.DefinitionStoryChoice, choiceId(6), {
        nodeId: NODES.N03_POLICIAL,
        choiceText: '[LÁBIA] Fingir ser vigia noturno voltando do turno e recuar sem alarde',
        attributeReq: 'Autocontrole',
        skillReq: 'Manha',
        difficulty: 2,
        successNodeId: NODES.N04_CAMERA,
        failureNodeId: NODES.N04_CAMERA,
        themeId: THEMES.DIALOGUE_ALLEY,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(7), {
        nodeId: NODES.N03_POLICIAL,
        choiceText: '[INTIMIDAR] Encarar o policial com frieza predatória para fazê-lo recuar',
        attributeReq: 'Carisma',
        skillReq: 'Intimidação',
        difficulty: 3,
        successNodeId: NODES.N04_CAMERA,
        failureNodeId: NODES.N06_IML_TWIST,
        customStyle: 'blood',
        themeId: THEMES.FEEDING_ALLEY,
    });
    // N04 -> Câmera no Poste
    await upsertById(models_1.DefinitionStoryChoice, choiceId(8), {
        nodeId: NODES.N04_CAMERA,
        choiceText: '[DELEGACIA] Ir até a DP da Bela Vista procurar o Inspetor Paulo Cunha para travar o vídeo',
        successNodeId: NODES.N05_DELEGACIA,
        themeId: THEMES.DIALOGUE_ROOM,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(9), {
        nodeId: NODES.N04_CAMERA,
        choiceText: '[HACKER] Cruzar os dados do IML e boletins arquivados sem pisar na delegacia',
        attributeReq: 'Inteligência',
        skillReq: 'Tecnologia',
        difficulty: 2,
        successNodeId: NODES.N06_IML_TWIST,
        failureNodeId: NODES.N05_DELEGACIA,
        themeId: THEMES.INVESTIGATION_ROOM,
    });
    // N05 -> Fundos da Delegacia
    await upsertById(models_1.DefinitionStoryChoice, choiceId(10), {
        nodeId: NODES.N05_DELEGACIA,
        choiceText: '[PERSUASÃO] Convencer Paulo Cunha a travar o servidor e entregar o pendrive das 21h00–21h40',
        attributeReq: 'Manipulação',
        skillReq: 'Persuasão',
        difficulty: 2,
        successNodeId: NODES.N06_IML_TWIST,
        failureNodeId: NODES.N06_IML_TWIST,
        themeId: THEMES.DIALOGUE_ROOM,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(11), {
        nodeId: NODES.N05_DELEGACIA,
        choiceText: '[INTIMIDAR] Cobrar lealdade ao submundo e exigir a cópia das imagens agora',
        attributeReq: 'Carisma',
        skillReq: 'Intimidação',
        difficulty: 3,
        successNodeId: NODES.N06_IML_TWIST,
        failureNodeId: NODES.N06_IML_TWIST,
        customStyle: 'blood',
        themeId: THEMES.COMBAT_BRAWL,
    });
    // N06 -> A Reviravolta do IML
    await upsertById(models_1.DefinitionStoryChoice, choiceId(12), {
        nodeId: NODES.N06_IML_TWIST,
        choiceText: '[DIRETO AO ALVO] Seguir pelas travessas escuras até o galpão do Dr. Renato Magalhães',
        successNodeId: NODES.N08_GALPAO,
        themeId: THEMES.INVESTIGATION_CORRIDOR,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(13), {
        nodeId: NODES.N06_IML_TWIST,
        choiceText: '[ATALHO NO CENTRO] Cortar caminho pelo Centro Velho apagado observando os arredores',
        attributeReq: 'Raciocínio',
        skillReq: 'Prontidão',
        difficulty: 2,
        successNodeId: NODES.N07_GAROTO,
        failureNodeId: NODES.N07_GAROTO,
        themeId: THEMES.STEALTH_SEWER,
    });
    // N07 -> Garoto Enigmático
    await upsertById(models_1.DefinitionStoryChoice, choiceId(14), {
        nodeId: NODES.N07_GAROTO,
        choiceText: '[AUTOCONTROLE] Segurar a Besta, ignorar a provocação e seguir focado para o galpão',
        attributeReq: 'Autocontrole',
        skillReq: 'Determinação',
        difficulty: 2,
        successNodeId: NODES.N08_GALPAO,
        failureNodeId: NODES.N08_GALPAO,
        themeId: THEMES.STEALTH_SEWER,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(15), {
        nodeId: NODES.N07_GAROTO,
        choiceText: '[SUBTERFÚGIO] Pressionar o garoto para arrancar o ponto cego da entrada do galpão',
        attributeReq: 'Manipulação',
        skillReq: 'Subterfúgio',
        difficulty: 2,
        successNodeId: NODES.N08_GALPAO,
        failureNodeId: NODES.N08_GALPAO,
        themeId: THEMES.DIALOGUE_ALLEY,
    });
    // N08 -> Clímax (4 rotas para os 4 finais)
    await upsertById(models_1.DefinitionStoryChoice, choiceId(16), {
        nodeId: NODES.N08_GALPAO,
        choiceText: '[MÁSCARA] Invadir em silêncio, imobilizar Renato e deixar o dossiê para os Alencar prenderem-no',
        attributeReq: 'Destreza',
        skillReq: 'Furtividade',
        difficulty: 3,
        successNodeId: NODES.N09_END_A,
        failureNodeId: NODES.N12_END_D,
        themeId: THEMES.DIALOGUE_ROOM,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(17), {
        nodeId: NODES.N08_GALPAO,
        choiceText: '[OPOSIÇÃO] Dobrar Renato sob ameaça e torná-lo um peão cirúrgico clandestino',
        attributeReq: 'Manipulação',
        skillReq: 'Intimidação',
        difficulty: 3,
        successNodeId: NODES.N10_END_B,
        failureNodeId: NODES.N12_END_D,
        themeId: THEMES.DIALOGUE_ROOM,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(18), {
        nodeId: NODES.N08_GALPAO,
        choiceText: '[PREDADOR] Executar o açougueiro ali mesmo antes que faça outra vítima',
        attributeReq: 'Força',
        skillReq: 'Briga',
        difficulty: 3,
        successNodeId: NODES.N11_END_C,
        failureNodeId: NODES.N12_END_D,
        customStyle: 'blood',
        themeId: THEMES.COMBAT_BRAWL,
    });
    await upsertById(models_1.DefinitionStoryChoice, choiceId(19), {
        nodeId: NODES.N08_GALPAO,
        choiceText: '[CAUTELA] Memorizar o esconderijo e recuar para o Refúgio antes do sol das 06:00',
        successNodeId: NODES.N12_END_D,
        themeId: THEMES.STEALTH_SEWER,
    });
    console.log('Crônica "Bisturi nas Sombras: O Caso da Bela Vista" cadastrada com sucesso!');
    console.log(`Adventure ID: ${ADV_ID} | 12 Nós | 19 Escolhas`);
}
seedBelaVistaChronicle()
    .catch((err) => {
    console.error('Erro ao executar seedBelaVistaChronicle:', err);
    process.exitCode = 1;
})
    .finally(async () => {
    await models_1.sequelize.close();
});
