"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const sequelize_1 = require("sequelize");
const models_1 = require("./models");
async function syncAdditiveSchema() {
    console.log('1) Sincronizando 25 novas tabelas (CREATE TABLE IF NOT EXISTS)...');
    const catalogModels = [
        models_1.DefinitionWerewolfAuspice,
        models_1.DefinitionWerewolfTribe,
        models_1.DefinitionWerewolfGift,
        models_1.DefinitionWerewolfRite,
        models_1.DefinitionHunterCreed,
        models_1.DefinitionHunterEdge,
        models_1.DefinitionHunterPerk,
        models_1.DefinitionMageTradition,
        models_1.DefinitionMageSphere,
        models_1.DefinitionMageRote,
    ];
    const characterModels = [
        models_1.CharacterHuman,
        models_1.CharacterHunter,
        models_1.CharacterWerewolf,
        models_1.CharacterMage,
    ];
    const associativeAndPowerModels = [
        models_1.CharacterEntityAttribute,
        models_1.CharacterEntitySkill,
        models_1.CharacterEntityBackground,
        models_1.CharacterEntityMeritFlaw,
        models_1.CharacterEntityEquipment,
        models_1.CharacterHunterEdge,
        models_1.CharacterWerewolfGift,
        models_1.CharacterWerewolfRite,
        models_1.CharacterMageSphere,
        models_1.CharacterMageRote,
        models_1.WorldRelationship,
    ];
    for (const model of [...catalogModels, ...characterModels, ...associativeAndPowerModels]) {
        await model.sync();
        console.log(`   ✔ Tabela pronta: ${model.tableName}`);
    }
    console.log('2) Verificando colunas aditivas em CharacterVampire...');
    const qi = models_1.sequelize.getQueryInterface();
    const tableDesc = await qi.describeTable('CharacterVampire');
    const columnsToAdd = [
        { name: 'homeLocationId', spec: { type: sequelize_1.DataTypes.STRING(36), allowNull: true } },
        { name: 'status', spec: { type: sequelize_1.DataTypes.STRING(20), allowNull: false, defaultValue: 'ALIVE' } },
        { name: 'threatTier', spec: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: 1 } },
        { name: 'isUnique', spec: { type: sequelize_1.DataTypes.BOOLEAN, allowNull: false, defaultValue: true } },
    ];
    for (const col of columnsToAdd) {
        if (!tableDesc[col.name]) {
            await qi.addColumn('CharacterVampire', col.name, col.spec);
            console.log(`   ✔ Coluna adicionada em CharacterVampire: ${col.name}`);
        }
        else {
            console.log(`   • Coluna já existe em CharacterVampire: ${col.name}`);
        }
    }
}
async function seedWerewolfCatalog() {
    console.log('3) Semeando catálogos de Lobisomem: O Apocalipse (W5)...');
    const auspicesData = [
        {
            slug: 'ragabash',
            name: 'Ragabash',
            moonPhase: 'Lua Nova',
            roleSummary: 'Trapaceiro, batedor e questionador da tradição.',
            description: 'Nascidos sob a Lua Nova, os Ragabash desafiam dogmas, infiltram territórios hostis e revelam verdades incômodas.',
        },
        {
            slug: 'theurge',
            name: 'Theurge',
            moonPhase: 'Lua Crescente',
            roleSummary: 'Místico, vidente e mediador com a Umbra.',
            description: 'Os Theurge caminham entre o mundo físico e espiritual, barganhando com espíritos e realizando ritos sagrados.',
        },
        {
            slug: 'philodox',
            name: 'Philodox',
            moonPhase: 'Meia-Lua',
            roleSummary: 'Juiz, mediador e guardião da Litania.',
            description: 'Nascidos sob a Meia-Lua equilibrada, os Philodox arbitram disputas, mantêm a coesão da alcateia e preservam a honra.',
        },
        {
            slug: 'galliard',
            name: 'Galliard',
            moonPhase: 'Lua Gibosa',
            roleSummary: 'Bardo, cronista e arauto do Renome.',
            description: 'Os Galliard inspiram a alcateia com uivos, preservam histórias ancestrais e inflamam a glória dos Garou.',
        },
        {
            slug: 'ahroun',
            name: 'Ahroun',
            moonPhase: 'Lua Cheia',
            roleSummary: 'Guerreiro, protetor e ponta de lança da fúria.',
            description: 'Nascidos sob a Lua Cheia, os Ahroun lideram o combate físico contra as forças da Wyrm e da Weaver.',
        },
    ];
    const auspiceMap = {};
    for (const a of auspicesData) {
        const [record] = await models_1.DefinitionWerewolfAuspice.findOrCreate({
            where: { slug: a.slug },
            defaults: a,
        });
        auspiceMap[a.slug] = record.id;
    }
    const tribesData = [
        {
            slug: 'glass-walkers',
            name: 'Andarilhos do Asfalto',
            patronSpirit: 'Aranha',
            favoredRenown: 'WISDOM',
            favor: 'Afinidade com tecnologia urbana, redes digitais e espíritos das cidades.',
            ban: 'Devem sempre respeitar o pulso da cidade e nunca abandonar um território urbano sem lutar por ele.',
            description: 'Garou urbanos que dominam tecnologia, finanças e vigilância para proteger Gaia nas metrópoles.',
        },
        {
            slug: 'bone-gnawers',
            name: 'Roedores de Ossos',
            patronSpirit: 'Rato',
            favoredRenown: 'HONOR',
            favor: 'Sobrevivência extrema nas margens da cidade e rede de informantes entre os esquecidos.',
            ban: 'Nunca ignorar um pedido de ajuda de outro marginalizado ou membro da tribo em necessidade.',
            description: 'Sobreviventes astutos das ruas, becos, túneis e periferias de São Paulo.',
        },
        {
            slug: 'children-of-gaia',
            name: 'Filhos de Gaia',
            patronSpirit: 'Unicórnio',
            favoredRenown: 'WISDOM',
            favor: 'Empatia sobrenatural, cura e apaziguamento da Fúria.',
            ban: 'Devem buscar soluções pacíficas antes de recorrer ao derramamento de sangue entre Garou.',
            description: 'Curandeiros e pacificadores que ainda acreditam na redenção da humanidade.',
        },
        {
            slug: 'black-furies',
            name: 'Fúrias Negras',
            patronSpirit: 'Górgona',
            favoredRenown: 'GLORY',
            favor: 'Vigor implacável contra opressores e guardiãs da Wyld.',
            ban: 'Jamais recuar diante de abusos contra inocentes ou da profanação de lugares sagrados.',
            description: 'Guerreiras ferozes da justiça primordial e da fúria contra a tirania.',
        },
        {
            slug: 'silver-fangs',
            name: 'Presas de Prata',
            patronSpirit: 'Falcão',
            favoredRenown: 'HONOR',
            favor: 'Presença régia e liderança nata sobre espíritos e alcateias.',
            ban: 'Nunca demonstrar covardia ou quebrar um juramento público.',
            description: 'Antiga linhagem nobre marcada pela grandeza e pelo peso das tradições.',
        },
        {
            slug: 'shadow-lords',
            name: 'Senhores das Sombras',
            patronSpirit: 'Trovão-Avô',
            favoredRenown: 'WISDOM',
            favor: 'Estratégia implacável, intimidação e domínio sobre fraquezas alheias.',
            ban: 'Nunca permitir que um líder incompetente conduza a alcateia à ruína sem desafiá-lo.',
            description: 'Estrategistas sombrios dispostos a fazer o necessário para vencer a guerra secreta.',
        },
        {
            slug: 'silent-striders',
            name: 'Peregrinos Silenciosos',
            patronSpirit: 'Coruja',
            favoredRenown: 'WISDOM',
            favor: 'Velocidade, navegação entre territórios e percepção de espectros.',
            ban: 'Nunca permanecer enraizado em um único lugar por tempo demais.',
            description: 'Mensageiros errantes que percorrem estradas noturnas e fronteiras espirituais.',
        },
        {
            slug: 'red-talons',
            name: 'Garras Vermelhas',
            patronSpirit: 'Grifo',
            favoredRenown: 'GLORY',
            favor: 'Fúria primal da selva e conexão absoluta com os lobos.',
            ban: 'Jamais confiar plenamente nas criações ou promessas humanas.',
            description: 'Feras indomáveis nascidas da natureza selvagem que veem a civilização como veneno.',
        },
        {
            slug: 'ghost-council',
            name: 'Fantasmas do Conselho',
            patronSpirit: 'Corvo-da-Tempestade',
            favoredRenown: 'WISDOM',
            favor: 'Coleta de segredos ocultos, investigações e conhecimento proibido.',
            ban: 'Nunca reter um conhecimento vital quando a alcateia precisa dele para sobreviver.',
            description: 'Investigadores e ocultistas que desvendam conspirações da Wyrm e da Segunda Inquisição.',
        },
        {
            slug: 'hart-wardens',
            name: 'Guardiões do Cervo',
            patronSpirit: 'Cervo',
            favoredRenown: 'GLORY',
            favor: 'Devoção territorial, vigor e proteção feroz dos Caerns e matas.',
            ban: 'Nunca abandonar seu território sagrado enquanto ainda houver fôlego.',
            description: 'Protetores apaixonados dos últimos santuários naturais e parques fechados.',
        },
        {
            slug: 'galestalkers',
            name: 'Caçadores da Tempestade',
            patronSpirit: 'Vento-Norte',
            favoredRenown: 'HONOR',
            favor: 'Rastreamento implacável e resistência sob condições extremas.',
            ban: 'Nunca abandonar uma caçada iniciada até que a presa caia ou a verdade seja revelada.',
            description: 'Predadores pacientes que perseguem horrores sobrenaturais através de chuva e concreto.',
        },
    ];
    const tribeMap = {};
    for (const t of tribesData) {
        const [record] = await models_1.DefinitionWerewolfTribe.findOrCreate({
            where: { slug: t.slug },
            defaults: t,
        });
        tribeMap[t.slug] = record.id;
    }
    const giftsData = [
        // Nativos
        {
            slug: 'catfeet',
            name: 'Patas de Gato',
            category: 'NATIVE',
            renownType: 'GLORY',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Destreza + Atletismo',
            description: 'Equilíbrio perfeito em superfícies estreitas e queda sem dano de alturas moderadas.',
        },
        {
            slug: 'eyes-of-the-owl',
            name: 'Olhos da Coruja',
            category: 'NATIVE',
            renownType: 'WISDOM',
            minRenown: 1,
            cost: 'Gratuito',
            dicePool: 'Raciocínio + Percepção',
            description: 'Permite enxergar na escuridão total como se fosse crepúsculo.',
        },
        {
            slug: 'hare-leap',
            name: 'Salto da Lebre',
            category: 'NATIVE',
            renownType: 'GLORY',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Força + Atletismo',
            description: 'Dobra a distância de saltos verticais e horizontais.',
        },
        {
            slug: 'sharpened-senses',
            name: 'Sentidos Aguçados',
            category: 'NATIVE',
            renownType: 'WISDOM',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Raciocínio + Sobrevivência',
            description: 'Amplia olfato e audição para rastrear presas por quilômetros na cidade.',
        },
        // Auspícios
        {
            slug: 'blur-of-the-milky-eye',
            name: 'Borrão do Olho Leitoso',
            category: 'AUSPICE',
            auspiceId: auspiceMap['ragabash'],
            renownType: 'WISDOM',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Manipulação + Furtividade',
            description: 'Desvia a atenção de observadores casuais, permitindo passar despercebido em multidões.',
        },
        {
            slug: 'open-seal',
            name: 'Abrir o Selo',
            category: 'AUSPICE',
            auspiceId: auspiceMap['ragabash'],
            renownType: 'WISDOM',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Raciocínio + Ladroagem',
            description: 'Destranca portas, cadeados ou travas eletrônicas simples com um toque.',
        },
        {
            slug: 'spirit-speech',
            name: 'Fala dos Espíritos',
            category: 'AUSPICE',
            auspiceId: auspiceMap['theurge'],
            renownType: 'WISDOM',
            minRenown: 1,
            cost: 'Gratuito',
            dicePool: 'Raciocínio + Ocultismo',
            description: 'Compreende e se comunica com qualquer espírito da Umbra.',
        },
        {
            slug: 'sight-from-beyond',
            name: 'Visão do Além',
            category: 'AUSPICE',
            auspiceId: auspiceMap['theurge'],
            renownType: 'WISDOM',
            minRenown: 2,
            cost: '1 Teste de Fúria',
            dicePool: 'Determinação + Ocultismo',
            description: 'Enxerga através da Película para observar espíritos ocultos e máculas espirituais.',
        },
        {
            slug: 'truth-of-gaia',
            name: 'Verdade de Gaia',
            category: 'AUSPICE',
            auspiceId: auspiceMap['philodox'],
            renownType: 'HONOR',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Inteligência + Empatia',
            description: 'Detecta mentiras e omissões deliberadas na fala de um interlocutor.',
        },
        {
            slug: 'pack-tactics',
            name: 'Táticas de Alcateia',
            category: 'AUSPICE',
            auspiceId: auspiceMap['philodox'],
            renownType: 'HONOR',
            minRenown: 2,
            cost: '1 Teste de Fúria',
            dicePool: 'Carisma + Liderança',
            description: 'Coordena aliados próximos concedendo bônus de ataque e flanqueamento.',
        },
        {
            slug: 'howl-of-assembly',
            name: 'Uivo da Reunião',
            category: 'AUSPICE',
            auspiceId: auspiceMap['galliard'],
            renownType: 'GLORY',
            minRenown: 1,
            cost: 'Gratuito',
            dicePool: 'Carisma + Performance',
            description: 'Convoca todos os membros da alcateia a quilômetros de distância.',
        },
        {
            slug: 'razor-claws',
            name: 'Garras de Navalha',
            category: 'AUSPICE',
            auspiceId: auspiceMap['ahroun'],
            renownType: 'GLORY',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Força + Briga',
            description: 'Afia as garras em Crinos ou Glabro, aumentando o dano agravado infligido.',
        },
        {
            slug: 'halt-the-cowards-flight',
            name: 'Deter a Fuga do Covarde',
            category: 'AUSPICE',
            auspiceId: auspiceMap['ahroun'],
            renownType: 'GLORY',
            minRenown: 2,
            cost: '1 Teste de Fúria',
            dicePool: 'Força + Intimidação',
            description: 'Um rugido aterrador que paralisa presas em fuga por um turno.',
        },
        // Tribos
        {
            slug: 'plug-and-play',
            name: 'Plug and Play',
            category: 'TRIBE',
            tribeId: tribeMap['glass-walkers'],
            renownType: 'WISDOM',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Inteligência + Tecnologia',
            description: 'Comunica-se diretamente com máquinas, câmeras de segurança e terminais urbanos.',
        },
        {
            slug: 'control-simple-machine',
            name: 'Comandar Máquina Simples',
            category: 'TRIBE',
            tribeId: tribeMap['glass-walkers'],
            renownType: 'WISDOM',
            minRenown: 2,
            cost: '1 Teste de Fúria',
            dicePool: 'Manipulação + Tecnologia',
            description: 'Trava portas automáticas, apaga luzes ou desarma alarmes à distância.',
        },
        {
            slug: 'scent-of-sweet-honey',
            name: 'Aroma da Cidade',
            category: 'TRIBE',
            tribeId: tribeMap['bone-gnawers'],
            renownType: 'HONOR',
            minRenown: 1,
            cost: 'Gratuito',
            dicePool: 'Raciocínio + Manha',
            description: 'Encontra abrigo, comida ou pistas entre becos e populações invisíveis.',
        },
        {
            slug: 'blissful-ignorance',
            name: 'Ignorância Abençoada',
            category: 'TRIBE',
            tribeId: tribeMap['bone-gnawers'],
            renownType: 'HONOR',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Manipulação + Furtividade',
            description: 'Faz humanos comuns ignorarem o Garou como parte da paisagem urbana.',
        },
        {
            slug: 'mothers-touch',
            name: 'Toque da Mãe',
            category: 'TRIBE',
            tribeId: tribeMap['children-of-gaia'],
            renownType: 'WISDOM',
            minRenown: 1,
            cost: '1 Teste de Fúria',
            dicePool: 'Inteligência + Medicina',
            description: 'Cura ferimentos superficiais e agravados de aliados mediante toque.',
        },
    ];
    for (const g of giftsData) {
        await models_1.DefinitionWerewolfGift.findOrCreate({
            where: { slug: g.slug },
            defaults: g,
        });
    }
    const ritesData = [
        {
            slug: 'rite-of-spirit-heritage',
            name: 'Rito da Herança Espiritual',
            category: 'SAGRADO',
            dicePool: 'Carisma + Ocultismo',
            description: 'Invoca a atenção e bênção de um espírito patrono para o território da alcateia.',
        },
        {
            slug: 'rite-of-cleansing',
            name: 'Rito de Purificação',
            category: 'MÍSTICO',
            dicePool: 'Raciocínio + Ocultismo',
            description: 'Remove máculas espirituais da Wyrm de pessoas, objetos ou pequenas áreas.',
        },
        {
            slug: 'rite-of-the-shroud',
            name: 'Rito da Mortalha',
            category: 'FÚNEBRE',
            dicePool: 'Carisma + Performance',
            description: 'Honra um Garou ou aliado caído para que seu espírito encontre paz na Umbra.',
        },
        {
            slug: 'rite-of-renown',
            name: 'Rito do Renome',
            category: 'SOCIAL',
            dicePool: 'Carisma + Etiqueta',
            description: 'Reconhece formalmente feitos de Glória, Honra ou Sabedoria diante do Septo.',
        },
        {
            slug: 'rite-of-contrition',
            name: 'Rito de Contrição',
            category: 'SOCIAL',
            dicePool: 'Determinação + Liderança',
            description: 'Permite a um Garou reparar uma falta grave perante a alcateia e espíritos.',
        },
        {
            slug: 'rite-of-binding',
            name: 'Rito de Aprisionamento',
            category: 'MÍSTICO',
            dicePool: 'Determinação + Ocultismo',
            description: 'Sela um espírito hostil ou objeto amaldiçoado em um receptáculo físico.',
        },
        {
            slug: 'rite-of-the-pack-bond',
            name: 'Rito do Elo da Alcateia',
            category: 'SAGRADO',
            dicePool: 'Carisma + Empatia',
            description: 'Une espiritualmente os membros de uma alcateia, permitindo sentir quando um irmão sangra.',
        },
    ];
    for (const r of ritesData) {
        await models_1.DefinitionWerewolfRite.findOrCreate({
            where: { slug: r.slug },
            defaults: r,
        });
    }
}
async function seedHunterCatalog() {
    console.log('4) Semeando catálogos de Caçador: A Revanche (H5)...');
    const creedsData = [
        {
            slug: 'entrepreneurial',
            name: 'Empreendedor',
            field: 'Engenharia, improvisação, logística e armamento tático.',
            desperationBonus: 'Recebe bônus ao improvisar equipamentos, armadilhas ou planos de extração sob pressão.',
            description: 'Caçadores pragmáticos que usam tecnologia, preparação e engenhosidade contra monstros.',
        },
        {
            slug: 'faithful',
            name: 'Fiel',
            field: 'Convicção inabalável, rituais sagrados e proteção espiritual.',
            desperationBonus: 'Resistência elevada contra controle mental, medo sobrenatural e dominação.',
            description: 'Movidos por fé ou código moral absoluto, enfrentam as trevas sem hesitar.',
        },
        {
            slug: 'inquisitive',
            name: 'Inquisitivo',
            field: 'Investigação, forense, ocultismo e coleta de inteligência.',
            desperationBonus: 'Vantagem ao analisar pistas sobrenaturais, identificar fraquezas e interrogar suspeitos.',
            description: 'Detetives, jornalistas e analistas obcecados em expor a verdade oculta.',
        },
        {
            slug: 'martial',
            name: 'Marcial',
            field: 'Combate direto, táticas de esquadrão e neutralização física.',
            desperationBonus: 'Precisão e letalidade ampliadas em confrontos diretos contra alvos superiores.',
            description: 'Ex-militares, policiais e combatentes treinados para abater predadores noturnos.',
        },
        {
            slug: 'underground',
            name: 'Clandestino',
            field: 'Infiltração, submundo, identidades falsas e contatos marginais.',
            desperationBonus: 'Facilidade para desaparecer, conseguir itens ilegais e navegar pelo submundo.',
            description: 'Operadores que vivem nas sombras da sociedade, sempre um passo à frente das presas.',
        },
    ];
    for (const c of creedsData) {
        await models_1.DefinitionHunterCreed.findOrCreate({
            where: { slug: c.slug },
            defaults: c,
        });
    }
    const edgesData = [
        {
            slug: 'arsenal',
            name: 'Arsenal',
            category: 'ASSETS',
            dicePool: 'Inteligência + Armas de Fogo',
            description: 'Acesso a armamento especializado, munição incendiária, prata e equipamentos táticos.',
        },
        {
            slug: 'fleet',
            name: 'Frota',
            category: 'ASSETS',
            dicePool: 'Destreza + Condução',
            description: 'Veículos modificados, blindagem discreta e rotas de fuga mapeadas pela cidade.',
        },
        {
            slug: 'ordnance',
            name: 'Explosivos & Armadilhas',
            category: 'ASSETS',
            dicePool: 'Inteligência + Ofícios',
            description: 'Dispositivos incendiários, granadas de fósforo e armadilhas de contenção.',
        },
        {
            slug: 'library',
            name: 'Biblioteca',
            category: 'ASSETS',
            dicePool: 'Inteligência + Ocultismo',
            description: 'Arquivos encriptados, dossiês da Segunda Inquisição e grimórios catalogados.',
        },
        {
            slug: 'drone-jockey',
            name: 'Dronética',
            category: 'APTITUDES',
            dicePool: 'Raciocínio + Tecnologia',
            description: 'Vigilância aérea com drones térmicos e varredura eletrônica de esconderijos.',
        },
        {
            slug: 'improvised-gear',
            name: 'Equipamento Improvisado',
            category: 'APTITUDES',
            dicePool: 'Raciocínio + Ofícios',
            description: 'Criação rápida de armas improvisadas, estacas, coquetéis molotov e sensores.',
        },
        {
            slug: 'beast-whisperer',
            name: 'Adestrador de Feras',
            category: 'APTITUDES',
            dicePool: 'Carisma + Empatia com Animais',
            description: 'Cães treinados para farejar cadáveres ambulantes e anomalias sobrenaturais.',
        },
        {
            slug: 'global-access',
            name: 'Acesso Global',
            category: 'APTITUDES',
            dicePool: 'Inteligência + Tecnologia',
            description: 'Invasão de câmeras públicas, registros policiais e rastreamento financeiro.',
        },
        {
            slug: 'sense-the-unnatural',
            name: 'Sentir o Sobrenatural',
            category: 'ENDOWMENTS',
            dicePool: 'Raciocínio + Percepção',
            description: 'Instinto aguçado que detecta a proximidade de mortos-vivos, metamorfos ou feitiçaria.',
        },
        {
            slug: 'repel-the-unnatural',
            name: 'Repelir o Sobrenatural',
            category: 'ENDOWMENTS',
            dicePool: 'Determinação + Ocultismo',
            description: 'Força de fé ou vontade pura que afasta criaturas das trevas e bloqueia poderes mentais.',
        },
        {
            slug: 'thwart-the-unnatural',
            name: 'Frustrar o Sobrenatural',
            category: 'ENDOWMENTS',
            dicePool: 'Determinação + Percepção',
            description: 'Resiste ativamente a ilusões, dominação mental e efeitos sobrenaturais diretos.',
        },
        {
            slug: 'artifact',
            name: 'Artefato',
            category: 'ENDOWMENTS',
            dicePool: 'Determinação + Ocultismo',
            description: 'Relíquia antiga ou arma consagrada com propriedades letais contra entidades noturnas.',
        },
    ];
    const edgeMap = {};
    for (const e of edgesData) {
        const [record] = await models_1.DefinitionHunterEdge.findOrCreate({
            where: { slug: e.slug },
            defaults: e,
        });
        edgeMap[e.slug] = record.id;
    }
    const perksData = [
        { slug: 'arsenal-special-ammo', edgeId: edgeMap['arsenal'], name: 'Munição Especializada', description: 'Acesso constante a munição incendiária (Dragon’s Breath) e projéteis de prata.' },
        { slug: 'arsenal-concealed-armory', edgeId: edgeMap['arsenal'], name: 'Paiol Oculto', description: 'Esconderijo seguro com reservas de armas prontas em um bairro da cidade.' },
        { slug: 'fleet-ramming-rig', edgeId: edgeMap['fleet'], name: 'Chassi Reforçado', description: 'Veículo preparado para colisões táticas sem perder dirigibilidade.' },
        { slug: 'fleet-ghost-plates', edgeId: edgeMap['fleet'], name: 'Placas Fantasmas', description: 'Documentação clonada que evita rastreamento por radares e câmeras.' },
        { slug: 'library-weakness-dossier', edgeId: edgeMap['library'], name: 'Dossiê de Fraquezas', description: 'Identifica rapidamente fraquezas de clãs vampíricos ou tribos Garou.' },
        { slug: 'library-occult-crossref', edgeId: edgeMap['library'], name: 'Referência Cruzada', description: 'Conecta símbolos rituais e incidentes históricos em São Paulo.' },
        { slug: 'drone-thermal-optics', edgeId: edgeMap['drone-jockey'], name: 'Óptica Térmica', description: 'Distingue facilmente corpos frios (vampiros) de mortais vivos à noite.' },
        { slug: 'drone-silent-rotors', edgeId: edgeMap['drone-jockey'], name: 'Rotores Silenciosos', description: 'Voo furtivo para reconhecimento noturno sem alertar sentinelas.' },
        { slug: 'improvised-flashbang', edgeId: edgeMap['improvised-gear'], name: 'Clarão Tático', description: 'Montagem rápida de dispositivos de luz intensa e fumaça.' },
        { slug: 'global-traffic-cams', edgeId: edgeMap['global-access'], name: 'Olhos da CET', description: 'Acesso em tempo real às câmeras de tráfego e metrô de São Paulo.' },
        { slug: 'sense-blood-chill', edgeId: edgeMap['sense-the-unnatural'], name: 'Arrepio do Predador', description: 'Detecta imediatamente quando um vampiro usa Disciplinas nas proximidades.' },
        { slug: 'repel-iron-will', edgeId: edgeMap['repel-the-unnatural'], name: 'Barreira de Convicção', description: 'Protege aliados próximos contra pânico sobrenatural ou comandos mentais.' },
        { slug: 'artifact-blessed-blade', edgeId: edgeMap['artifact'], name: 'Lâmina Consagrada', description: 'Arma branca gravada com inscrições antigas que causa dano agravado a mortos-vivos.' },
    ];
    for (const p of perksData) {
        await models_1.DefinitionHunterPerk.findOrCreate({
            where: { slug: p.slug },
            defaults: p,
        });
    }
}
async function seedMageCatalog() {
    console.log('5) Semeando catálogos de Mago: A Ascensão (M20)...');
    const traditionsData = [
        // 9 Tradições
        {
            slug: 'akashayana',
            name: 'Irmandade de Akasha (Akashayana)',
            factionGroup: 'TRADITION',
            affinitySphere: 'Mente',
            defaultParadigm: 'Iluminação interior, disciplina corporal e harmonia com o fluxo do Do.',
            description: 'Monges e artistas marciais que transcendem limites físicos através da mente disciplinada.',
        },
        {
            slug: 'celestial-chorus',
            name: 'Coro Celestial',
            factionGroup: 'TRADITION',
            affinitySphere: 'Primórdio',
            defaultParadigm: 'A Criação entoa a Canção do Uno; a fé canaliza a luz divina.',
            description: 'Místicos devotos de diversas fés que veem a magia como oração e harmonia sagrada.',
        },
        {
            slug: 'cult-of-ecstasy',
            name: 'Culto do Êxtase',
            factionGroup: 'TRADITION',
            affinitySphere: 'Tempo',
            defaultParadigm: 'Quebrar as barreiras da percepção através da arte, música, dor ou prazer.',
            description: 'Visionários que distorcem o tempo e a percepção nos clubes noturnos e estúdios.',
        },
        {
            slug: 'dreamspeakers',
            name: 'Vozes dos Sonhos (Kha’vadi)',
            factionGroup: 'TRADITION',
            affinitySphere: 'Espírito',
            defaultParadigm: 'Tudo possui espírito; o xamã negocia entre os mundos.',
            description: 'Guardiões ancestrais e mediadores com os espíritos da cidade e da mata.',
        },
        {
            slug: 'euthanatos',
            name: 'Eutanatos (Chakravanti)',
            factionGroup: 'TRADITION',
            affinitySphere: 'Entropia',
            defaultParadigm: 'A Roda gira: morte e renovação devem seguir o destino justo.',
            description: 'Juízes do destino e da entropia que eliminam corrupções estagnadas.',
        },
        {
            slug: 'order-of-hermes',
            name: 'Ordem de Hermes',
            factionGroup: 'TRADITION',
            affinitySphere: 'Forças',
            defaultParadigm: 'A Vontade comanda os elementos através de geometria sagrada, latim e sigilos.',
            description: 'Magos acadêmicos e ritualistas organizados em Casas antigas de alto poder.',
        },
        {
            slug: 'society-of-ether',
            name: 'Sociedade do Éter (Filhos do Éter)',
            factionGroup: 'TRADITION',
            affinitySphere: 'Matéria',
            defaultParadigm: 'Ciência ousada e éter luminífero além dos dogmas acadêmicos.',
            description: 'Cientistas visionários e inventores de dispositivos impossíveis.',
        },
        {
            slug: 'verbena',
            name: 'Verbena',
            factionGroup: 'TRADITION',
            affinitySphere: 'Vida',
            defaultParadigm: 'Sangue, seiva, sacrifício e os ciclos antigos da natureza viva.',
            description: 'Bruxas e curandeiros ligados à força vital, ervas e pactos ancestrais.',
        },
        {
            slug: 'virtual-adepts',
            name: 'Adeptos da Virtualidade',
            factionGroup: 'TRADITION',
            affinitySphere: 'Correspondência',
            defaultParadigm: 'A realidade é informação compilada; código altera o espaço e os dados.',
            description: 'Hackers da realidade que dobram redes digitais e o espaço físico em São Paulo.',
        },
        // 5 Convenções da Tecnocracia
        {
            slug: 'iteration-x',
            name: 'Iteração X',
            factionGroup: 'TECHNOCRACY',
            affinitySphere: 'Matéria',
            defaultParadigm: 'Aperfeiçoamento cibernético, cálculo e eficiência mecânica absoluta.',
            description: 'Engenheiros tecnocratas de implantes, armas avançadas e inteligência tática.',
        },
        {
            slug: 'new-world-order',
            name: 'Nova Ordem Mundial (NWO)',
            factionGroup: 'TECHNOCRACY',
            affinitySphere: 'Mente',
            defaultParadigm: 'Controle social, vigilância, informação e estabilidade do Consenso.',
            description: 'Agentes de terno escuro que monitoram desvios de realidade e entidades anômalas.',
        },
        {
            slug: 'progenitors',
            name: 'Progenitores',
            factionGroup: 'TECHNOCRACY',
            affinitySphere: 'Vida',
            defaultParadigm: 'Biotecnologia de ponta, genética e medicina experimental.',
            description: 'Cientistas biológicos operando em laboratórios secretos de hospitais e institutos.',
        },
        {
            slug: 'syndicate',
            name: 'Sindicato',
            factionGroup: 'TECHNOCRACY',
            affinitySphere: 'Entropia',
            defaultParadigm: 'O fluxo de capital e probabilidade molda o mundo material.',
            description: 'Magnatas e corretores de poder na Faria Lima e Avenida Paulista.',
        },
        {
            slug: 'void-engineers',
            name: 'Engenheiros do Vácuo',
            factionGroup: 'TECHNOCRACY',
            affinitySphere: 'Espírito',
            defaultParadigm: 'Exploração dimensional e contenção de ameaças extraplanares.',
            description: 'Desbravadores das fronteiras dimensionais e anomalias da Umbra.',
        },
        // Órfãos
        {
            slug: 'orphans',
            name: 'Órfãos',
            factionGroup: 'ORPHAN',
            affinitySphere: 'Primórdio',
            defaultParadigm: 'Magia intuitiva de rua, sem mestres ou dogmas formais.',
            description: 'Despertos autodidatas que sobrevivem entre facções sem proteção de uma Tradição.',
        },
    ];
    const traditionMap = {};
    for (const t of traditionsData) {
        const [record] = await models_1.DefinitionMageTradition.findOrCreate({
            where: { slug: t.slug },
            defaults: t,
        });
        traditionMap[t.slug] = record.id;
    }
    const spheresData = [
        { slug: 'correspondence', name: 'Correspondência', description: 'Domínio sobre espaço, distância, localização e conexões entre pontos.' },
        { slug: 'entropy', name: 'Entropia', description: 'Domínio sobre acaso, sorte, destino, decadência e probabilidade.' },
        { slug: 'forces', name: 'Forças', description: 'Domínio sobre energia cinética, fogo, eletricidade, luz, som e gravidade.' },
        { slug: 'life', name: 'Vida', description: 'Domínio sobre organismos vivos, cura, mutação e forma biológica.' },
        { slug: 'matter', name: 'Matéria', description: 'Domínio sobre substâncias inertes, metais, transmutação e estrutura física.' },
        { slug: 'mind', name: 'Mente', description: 'Domínio sobre pensamentos, emoções, memória, telepatia e aura.' },
        { slug: 'prime', name: 'Primórdio', description: 'Domínio sobre Quintessência, energia mágica pura e encantamentos.' },
        { slug: 'spirit', name: 'Espírito', description: 'Domínio sobre a Umbra, Película, espíritos e entidades efêmeras.' },
        { slug: 'time', name: 'Tempo', description: 'Domínio sobre fluxo temporal, percepção do passado/futuro e aceleração.' },
    ];
    for (const s of spheresData) {
        await models_1.DefinitionMageSphere.findOrCreate({
            where: { slug: s.slug },
            defaults: s,
        });
    }
    const rotesData = [
        {
            slug: 'hermetic-flame-bolt',
            name: 'Raio de Fogo Hermético',
            traditionId: traditionMap['order-of-hermes'],
            requiredSpheresJson: { forces: 3, prime: 2 },
            isVulgarLikely: true,
            description: 'Conjura uma descarga ígnea concentrada a partir de sigilos traçados no ar.',
        },
        {
            slug: 'ward-against-intruders',
            name: 'Salvaguarda Arcana',
            traditionId: traditionMap['order-of-hermes'],
            requiredSpheresJson: { correspondence: 2, forces: 2, prime: 2 },
            isVulgarLikely: false,
            description: 'Sela um Sanctum contra intrusões físicas e espionagem mágica.',
        },
        {
            slug: 'digital-ghost-step',
            name: 'Passo Fantasma na Rede',
            traditionId: traditionMap['virtual-adepts'],
            requiredSpheresJson: { correspondence: 2, forces: 1 },
            isVulgarLikely: false,
            description: 'Desvia fluxos de câmeras digitais e triangula localizações em segundos.',
        },
        {
            slug: 'spatial-fold-shortcut',
            name: 'Dobra Espacial',
            traditionId: traditionMap['virtual-adepts'],
            requiredSpheresJson: { correspondence: 3 },
            isVulgarLikely: true,
            description: 'Atravessa portas trancadas ou salta entre dois pontos próximos instantaneamente.',
        },
        {
            slug: 'karmic-trigger',
            name: 'Gatilho Cármico',
            traditionId: traditionMap['euthanatos'],
            requiredSpheresJson: { entropy: 2 },
            isVulgarLikely: false,
            description: 'Alinha probabilidades mínimas para causar falhas em armas ou tropeços fatais.',
        },
        {
            slug: 'death-sight',
            name: 'Olhar da Mortalha',
            traditionId: traditionMap['euthanatos'],
            requiredSpheresJson: { entropy: 1, spirit: 1 },
            isVulgarLikely: false,
            description: 'Identifica mortos-vivos, espectros e marcas recentes de morte.',
        },
        {
            slug: 'pulse-of-the-living',
            name: 'Pulso dos Vivos',
            traditionId: traditionMap['verbena'],
            requiredSpheresJson: { life: 2 },
            isVulgarLikely: false,
            description: 'Acelera regeneração orgânica e neutraliza venenos comuns.',
        },
        {
            slug: 'temporal-echo',
            name: 'Eco Temporal',
            traditionId: traditionMap['cult-of-ecstasy'],
            requiredSpheresJson: { time: 2 },
            isVulgarLikely: false,
            description: 'Vislumbra os últimos minutos ocorridos em uma cena através de sinestesia.',
        },
        {
            slug: 'whisper-of-the-umbrian-wind',
            name: 'Sussurro do Vento Umbral',
            traditionId: traditionMap['dreamspeakers'],
            requiredSpheresJson: { spirit: 2 },
            isVulgarLikely: false,
            description: 'Chama um espírito local da cidade para obter informações sobre um bairro.',
        },
        {
            slug: 'mind-shield-protocol',
            name: 'Protocolo de Blindagem Mental',
            traditionId: traditionMap['new-world-order'],
            requiredSpheresJson: { mind: 2 },
            isVulgarLikely: false,
            description: 'Erige uma barreira psíquica impenetrável contra Dominação ou leitura de aura.',
        },
        {
            slug: 'memetic-erase',
            name: 'Protocolo de Esquecimento',
            traditionId: traditionMap['new-world-order'],
            requiredSpheresJson: { mind: 3 },
            isVulgarLikely: false,
            description: 'Implanta uma sugestão burocrática que faz testemunhas esquecerem um incidente.',
        },
        {
            slug: 'probability-dividend',
            name: 'Dividendo de Probabilidade',
            traditionId: traditionMap['syndicate'],
            requiredSpheresJson: { entropy: 2, mind: 1 },
            isVulgarLikely: false,
            description: 'Favorece negociações, apostas e liquidez financeira imediata.',
        },
        {
            slug: 'kinetic-dampener',
            name: 'Amortecedor Cinético',
            traditionId: traditionMap['iteration-x'],
            requiredSpheresJson: { forces: 2, matter: 1 },
            isVulgarLikely: false,
            description: 'Reduz o impacto de projéteis e golpes físicos através de micro-campos.',
        },
        {
            slug: 'prime-sense',
            name: 'Visão do Primórdio',
            traditionId: null,
            requiredSpheresJson: { prime: 1 },
            isVulgarLikely: false,
            description: 'Percebe fluxos de Quintessência, nodos e assinaturas mágicas ativas.',
        },
    ];
    for (const r of rotesData) {
        await models_1.DefinitionMageRote.findOrCreate({
            where: { slug: r.slug },
            defaults: r,
        });
    }
}
async function main() {
    try {
        await models_1.sequelize.authenticate();
        console.log('Conexão MySQL estabelecida com sucesso.');
        await syncAdditiveSchema();
        await seedWerewolfCatalog();
        await seedHunterCatalog();
        await seedMageCatalog();
        console.log('✅ seedWoDSystems concluído com sucesso (100% aditivo e idempotente).');
        process.exit(0);
    }
    catch (err) {
        console.error('❌ Erro ao executar seedWoDSystems:', err);
        process.exit(1);
    }
}
main();
