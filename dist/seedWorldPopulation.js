"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const models_1 = require("./models");
function pickDistrict(districts, keywords, fallbackIndex) {
    if (!districts.length)
        return null;
    for (const kw of keywords) {
        const normKw = kw.toLowerCase();
        const found = districts.find((d) => d.name.toLowerCase().includes(normKw));
        if (found)
            return found.id;
    }
    return districts[fallbackIndex % districts.length].id;
}
async function main() {
    try {
        await models_1.sequelize.authenticate();
        console.log('Conexão MySQL estabelecida. Carregando bairros e catálogos...');
        const districts = await models_1.DefinitionLocation.findAll({
            where: { level: 3 },
            attributes: ['id', 'name'],
            order: [['name', 'ASC']],
        });
        const districtList = districts.map((d) => ({ id: d.id, name: d.name }));
        console.log(`Bairros (level 3) encontrados: ${districtList.length}`);
        const resonances = await models_1.DefinitionResonance.findAll();
        const resMap = {};
        for (const r of resonances) {
            resMap[r.name.toLowerCase()] = r.id;
        }
        const findResonance = (kw) => {
            const entry = Object.entries(resMap).find(([k]) => k.includes(kw.toLowerCase()));
            return entry ? entry[1] : resonances[0]?.id ?? null;
        };
        const disciplines = await models_1.DefinitionDiscipline.findAll();
        const findDiscipline = (kw) => {
            const found = disciplines.find((d) => d.name.toLowerCase().includes(kw.toLowerCase()));
            return found?.id ?? disciplines[0]?.id ?? null;
        };
        const vampireNpcs = await models_1.CharacterVampire.findAll({
            where: { isNpc: true },
            attributes: ['id', 'name', 'currentLocationId'],
        });
        const sampleVampire = vampireNpcs[0] ?? null;
        // Catálogos H5
        const creeds = await models_1.DefinitionHunterCreed.findAll();
        const creedBySlug = Object.fromEntries(creeds.map((c) => [c.slug, c.id]));
        const edges = await models_1.DefinitionHunterEdge.findAll();
        const edgeBySlug = Object.fromEntries(edges.map((e) => [e.slug, e.id]));
        // Catálogos W5
        const auspices = await models_1.DefinitionWerewolfAuspice.findAll();
        const auspiceBySlug = Object.fromEntries(auspices.map((a) => [a.slug, a.id]));
        const tribes = await models_1.DefinitionWerewolfTribe.findAll();
        const tribeBySlug = Object.fromEntries(tribes.map((t) => [t.slug, t.id]));
        const gifts = await models_1.DefinitionWerewolfGift.findAll();
        const giftBySlug = Object.fromEntries(gifts.map((g) => [g.slug, g.id]));
        const rites = await models_1.DefinitionWerewolfRite.findAll();
        const riteBySlug = Object.fromEntries(rites.map((r) => [r.slug, r.id]));
        // Catálogos M20
        const traditions = await models_1.DefinitionMageTradition.findAll();
        const traditionBySlug = Object.fromEntries(traditions.map((t) => [t.slug, t.id]));
        const spheres = await models_1.DefinitionMageSphere.findAll();
        const sphereBySlug = Object.fromEntries(spheres.map((s) => [s.slug, s.id]));
        const rotes = await models_1.DefinitionMageRote.findAll();
        const roteBySlug = Object.fromEntries(rotes.map((r) => [r.slug, r.id]));
        // Locais por região (5 Zonas de São Paulo)
        const locBelenzinho = pickDistrict(districtList, ['belenzinho', 'belém', 'mooca', 'tatuapé'], 0);
        const locMooca = pickDistrict(districtList, ['mooca', 'brás', 'belenzinho'], 1);
        const locCentro = pickDistrict(districtList, ['sé', 'república', 'centro', 'liberdade', 'bela vista'], 2);
        const locLiberdade = pickDistrict(districtList, ['liberdade', 'sé', 'consolação'], 3);
        const locPaulista = pickDistrict(districtList, ['paulista', 'jardins', 'pinheiros', 'vila madalena'], 4);
        const locPinheiros = pickDistrict(districtList, ['pinheiros', 'vila madalena', 'perdizes'], 5);
        const locSantana = pickDistrict(districtList, ['santana', 'tucuruvi', 'casa verde', 'freguesia'], 6);
        const locZonaSul = pickDistrict(districtList, ['vila mariana', 'moema', 'itaim', 'ibirapuera', 'ipiranga'], 7);
        const locIbirapuera = pickDistrict(districtList, ['ibirapuera', 'moema', 'vila mariana'], 8);
        // =========================================================================
        // 1. HUMANOS & CARNIÇAIS (12 NPCs)
        // =========================================================================
        const humansSeed = [
            {
                name: 'Seu Valdir do Copo Sujo',
                title: 'Frequência da Noite',
                concept: 'Mortal Embriagado do Belenzinho',
                occupation: 'Aposentado / Boêmio',
                wealthTier: 1,
                resonanceId: findResonance('fleum'),
                resonanceIntensity: 'INTENSE',
                supernaturalAwareness: 'OBLIVIOUS',
                isGhoul: false,
                activeSchedule: 'NIGHT',
                homeLocationId: locBelenzinho,
                currentLocationId: locBelenzinho,
                threatTier: 1,
                history: 'Conhece cada esquina entre a Radial Leste e a Celso Garcia; sempre visto cambaleando perto do boteco.',
                tagsJson: ['mortal', 'belenzinho', 'zona-leste'],
            },
            {
                name: 'Marlon "Sombra" Teixeira',
                title: 'Barman do Beco',
                concept: 'Barman Noturno',
                occupation: 'Bartender',
                wealthTier: 2,
                resonanceId: findResonance('sangu'),
                resonanceIntensity: 'FLEETING',
                supernaturalAwareness: 'SUSPICIOUS',
                isGhoul: false,
                activeSchedule: 'NIGHT',
                homeLocationId: locBelenzinho,
                currentLocationId: locBelenzinho,
                threatTier: 1,
                history: 'Serve drinques até as 5h da manhã e já viu clientes pálidos demais que nunca tocam no copo.',
                tagsJson: ['mortal', 'informante', 'belenzinho'],
            },
            {
                name: 'Camila Vasconcelos',
                title: 'Repórter Policial',
                concept: 'Repórter Investigativa',
                occupation: 'Jornalista',
                wealthTier: 2,
                resonanceId: findResonance('colér'),
                resonanceIntensity: 'INTENSE',
                supernaturalAwareness: 'SUSPICIOUS',
                isGhoul: false,
                activeSchedule: 'BOTH',
                homeLocationId: locCentro,
                currentLocationId: locCentro,
                threatTier: 2,
                history: 'Investiga desaparecimentos noturnos no Centro e na Zona Leste; carrega gravador e câmera escondida.',
                tagsJson: ['mortal', 'imprensa', 'centro'],
            },
            {
                name: 'Dr. Henrique Bastos',
                title: 'Cirurgião de Plantão',
                concept: 'Médico de Pronto-Socorro',
                occupation: 'Médico Emergencista',
                wealthTier: 3,
                resonanceId: findResonance('melanc'),
                resonanceIntensity: 'FLEETING',
                supernaturalAwareness: 'SUSPICIOUS',
                isGhoul: false,
                activeSchedule: 'NIGHT',
                homeLocationId: locPaulista,
                currentLocationId: locPaulista,
                threatTier: 1,
                history: 'Cansado de plantões intermináveis perto da Paulista, desconfia dos casos de anemia severa sem hemorragia.',
                tagsJson: ['mortal', 'medicina', 'paulista'],
            },
            {
                name: 'Cabo Renato Queiroz',
                title: 'Ronda Noturna',
                concept: 'Policial Militar',
                occupation: 'Policial Militar',
                wealthTier: 2,
                resonanceId: findResonance('colér'),
                resonanceIntensity: 'FLEETING',
                supernaturalAwareness: 'OBLIVIOUS',
                isGhoul: false,
                activeSchedule: 'NIGHT',
                homeLocationId: locSantana,
                currentLocationId: locSantana,
                threatTier: 2,
                history: 'Patrulha a Zona Norte com olho clínico para movimentações suspeitas em galpões.',
                tagsJson: ['mortal', 'policia', 'zona-norte'],
            },
            {
                name: 'Igor Mendes',
                title: 'Madrugada no Volante',
                concept: 'Motorista de App',
                occupation: 'Motorista Particular',
                wealthTier: 1,
                resonanceId: findResonance('sangu'),
                resonanceIntensity: 'FLEETING',
                supernaturalAwareness: 'OBLIVIOUS',
                isGhoul: false,
                activeSchedule: 'NIGHT',
                homeLocationId: locMooca,
                currentLocationId: locCentro,
                threatTier: 1,
                history: 'Roda a cidade inteira entre 22h e 6h; conhece atalhos e blitz antes de todo mundo.',
                tagsJson: ['mortal', 'transporte', 'centro'],
            },
            {
                name: 'Letícia Morais',
                title: 'Curadora da Galeria',
                concept: 'Curadora de Arte Noturna',
                occupation: 'Marchand / Curadora',
                wealthTier: 4,
                resonanceId: findResonance('sangu'),
                resonanceIntensity: 'ACUTE',
                supernaturalAwareness: 'OBLIVIOUS',
                isGhoul: false,
                activeSchedule: 'NIGHT',
                homeLocationId: locPinheiros,
                currentLocationId: locPaulista,
                threatTier: 1,
                history: 'Frequenta vernissages exclusivas nos Jardins e Paulista, cercada por mecenas excêntricos.',
                tagsJson: ['mortal', 'alta-sociedade', 'paulista'],
            },
            {
                name: 'Padre Jonas Almeida',
                title: 'Confessor da Sé',
                concept: 'Sacerdote Paroquial',
                occupation: 'Padre',
                wealthTier: 1,
                resonanceId: findResonance('melanc'),
                resonanceIntensity: 'INTENSE',
                supernaturalAwareness: 'AWARE',
                isGhoul: false,
                activeSchedule: 'DAY',
                homeLocationId: locCentro,
                currentLocationId: locCentro,
                threatTier: 2,
                history: 'Ouve confissões terríveis no Centro antigo e suspeita que algo antigo caminha sob as galerias.',
                tagsJson: ['mortal', 'igreja', 'centro'],
            },
            {
                name: 'Tainá "Neko" Sato',
                title: 'Estafeta da Liberdade',
                concept: 'Motoboy / Entregadora Noturna',
                occupation: 'Entregadora',
                wealthTier: 1,
                resonanceId: findResonance('colér'),
                resonanceIntensity: 'FLEETING',
                supernaturalAwareness: 'OBLIVIOUS',
                isGhoul: false,
                activeSchedule: 'BOTH',
                homeLocationId: locLiberdade,
                currentLocationId: locLiberdade,
                threatTier: 1,
                history: 'Entrega encomendas discretas pela Liberdade e Bela Vista a qualquer hora.',
                tagsJson: ['mortal', 'liberdade', 'centro'],
            },
            {
                name: 'Beto "Ferro-Velho" Nunes',
                title: 'Vigília do Pátio',
                concept: 'Vigia de Galpão Industrial',
                occupation: 'Segurança Noturno',
                wealthTier: 1,
                resonanceId: findResonance('fleum'),
                resonanceIntensity: 'FLEETING',
                supernaturalAwareness: 'OBLIVIOUS',
                isGhoul: false,
                activeSchedule: 'NIGHT',
                homeLocationId: locBelenzinho,
                currentLocationId: locMooca,
                threatTier: 1,
                history: 'Guarda um depósito antigo na linha férrea entre Mooca e Belenzinho.',
                tagsJson: ['mortal', 'zona-leste'],
            },
            {
                name: 'Dante Ferraz',
                title: 'Mordomo do Domínio',
                concept: 'Carniçal Lealdoso',
                occupation: 'Administrador de Imóveis',
                wealthTier: 3,
                resonanceId: findResonance('melanc'),
                resonanceIntensity: 'INTENSE',
                supernaturalAwareness: 'AWARE',
                isGhoul: true,
                domitorVampireId: sampleVampire?.id ?? null,
                ghoulDisciplineId: findDiscipline('pot'),
                activeSchedule: 'BOTH',
                homeLocationId: locZonaSul,
                currentLocationId: locZonaSul,
                threatTier: 2,
                history: 'Serve como testa-de-ferro diurno para negócios vampíricos na Zona Sul, mantendo refúgios impecáveis.',
                tagsJson: ['carnical', 'ghoul', 'zona-sul'],
            },
            {
                name: 'Silvana "Viper" Duarte',
                title: 'Carniçal Guarda-Costas',
                concept: 'Segurança Privada Aprimorada',
                occupation: 'Escolta Armada',
                wealthTier: 2,
                resonanceId: findResonance('colér'),
                resonanceIntensity: 'ACUTE',
                supernaturalAwareness: 'AWARE',
                isGhoul: true,
                domitorVampireId: sampleVampire?.id ?? null,
                ghoulDisciplineId: findDiscipline('fort'),
                activeSchedule: 'DAY',
                homeLocationId: locCentro,
                currentLocationId: locPaulista,
                threatTier: 3,
                history: 'Viciada em Vitae, protege carregamentos e refúgios durante o sol a pino.',
                tagsJson: ['carnical', 'ghoul', 'paulista'],
            },
        ];
        const createdHumans = {};
        for (const h of humansSeed) {
            const [record] = await models_1.CharacterHuman.findOrCreate({
                where: { name: h.name, isNpc: true },
                defaults: { ...h, isNpc: true, userId: null },
            });
            createdHumans[h.name] = record;
        }
        // =========================================================================
        // 2. CAÇADORES H5 (5 NPCs - Célula Vigília Paulistana)
        // =========================================================================
        const huntersSeed = [
            {
                name: 'Tenente Marcus Tavares',
                title: 'Líder da Célula Vigília',
                concept: 'Ex-BOPE / Comandante da Segunda Inquisição',
                creedId: creedBySlug['martial'] ?? null,
                drive: 'OATH',
                redemption: 'Limpar os bairros de São Paulo de predadores antes que sua família vire estatística.',
                cellName: 'Célula Vigília Paulistana',
                ambition: 'Mapear todos os refúgios do Centro e Zona Leste.',
                desire: 'Capturar um Membro vivo para interrogatório.',
                desperation: 2,
                danger: 3,
                healthMax: 7,
                willpowerMax: 6,
                activeSchedule: 'NIGHT',
                homeLocationId: locSantana,
                currentLocationId: locCentro,
                threatTier: 4,
                history: 'Coordena operações táticas discretas usando equipamentos térmicos e munição incendiária.',
                tagsJson: ['cacador', 'segunda-inquisicao', 'centro'],
                edgeSlugs: ['arsenal', 'fleet'],
            },
            {
                name: 'Dra. Helena Kury',
                title: 'Analista Forense',
                concept: 'Legista e Investigadora Oculta',
                creedId: creedBySlug['inquisitive'] ?? null,
                drive: 'CURIOSITY',
                redemption: 'Provar cientificamente a biologia anômala dos mortos-vivos.',
                cellName: 'Célula Vigília Paulistana',
                ambition: 'Decifrar a assinatura sanguínea de três clãs diferentes.',
                desire: 'Obter amostras de sangue coagulado pós-morte.',
                desperation: 1,
                danger: 2,
                healthMax: 5,
                willpowerMax: 7,
                activeSchedule: 'BOTH',
                homeLocationId: locPaulista,
                currentLocationId: locPaulista,
                threatTier: 3,
                history: 'Cruza laudos do IML com câmeras de segurança para rastrear predadores na Paulista.',
                tagsJson: ['cacador', 'forense', 'paulista'],
                edgeSlugs: ['library', 'sense-the-unnatural'],
            },
            {
                name: 'Gabriel "Faísca" Rocha',
                title: 'Operador de Drones',
                concept: 'Engenheiro de Vigilância',
                creedId: creedBySlug['entrepreneurial'] ?? null,
                drive: 'PRIDE',
                redemption: 'Construir uma rede de sensores térmicos inviolável.',
                cellName: 'Célula Vigília Paulistana',
                ambition: 'Interceptar comunicações de carniçais na Zona Leste.',
                desire: 'Testar seu novo drone silenciado no Belenzinho.',
                desperation: 2,
                danger: 2,
                healthMax: 5,
                willpowerMax: 5,
                activeSchedule: 'NIGHT',
                homeLocationId: locBelenzinho,
                currentLocationId: locBelenzinho,
                threatTier: 3,
                history: 'Opera de uma van estacionada perto da Radial Leste, varrendo telhados com visão infravermelha.',
                tagsJson: ['cacador', 'tecnologia', 'belenzinho'],
                edgeSlugs: ['drone-jockey', 'global-access'],
            },
            {
                name: 'Irmã Beatriz Monteiro',
                title: 'Fé Inabalável',
                concept: 'Exorcista Leiga',
                creedId: creedBySlug['faithful'] ?? null,
                drive: 'ATONEMENT',
                redemption: 'Salvar almas perdidas e expulsar os filhos da noite das igrejas antigas.',
                cellName: 'Célula Vigília Paulistana',
                ambition: 'Consagrar os santuários do Centro Histórico.',
                desire: 'Proteger Padre Jonas de retaliações.',
                desperation: 1,
                danger: 2,
                healthMax: 6,
                willpowerMax: 8,
                activeSchedule: 'BOTH',
                homeLocationId: locCentro,
                currentLocationId: locCentro,
                threatTier: 3,
                history: 'Carrega um rosário de prata antiga e sua convicção já repeliu mais de um neófito.',
                tagsJson: ['cacador', 'fe', 'centro'],
                edgeSlugs: ['repel-the-unnatural', 'artifact'],
            },
            {
                name: 'Caio "Sombra-Zero" Braga',
                title: 'Caçador Solitário',
                concept: 'Irmão em Busca de Vingança',
                creedId: creedBySlug['underground'] ?? null,
                drive: 'VENGEANCE',
                redemption: 'Descobrir quem transformou ou matou sua irmã no Centro.',
                cellName: 'Independente',
                ambition: 'Infiltrar-se nos clubes noturnos da Zona Sul.',
                desire: 'Seguir o rastro de um vampiro específico sem alertar a célula oficial.',
                desperation: 3,
                danger: 2,
                healthMax: 6,
                willpowerMax: 6,
                activeSchedule: 'NIGHT',
                homeLocationId: locMooca,
                currentLocationId: locBelenzinho,
                threatTier: 3,
                history: 'Age por conta própria nos becos da Zona Leste, usando documentos falsos e armas improvisadas.',
                tagsJson: ['cacador', 'independente', 'belenzinho'],
                edgeSlugs: ['improvised-gear', 'thwart-the-unnatural'],
            },
        ];
        const createdHunters = {};
        for (const h of huntersSeed) {
            const { edgeSlugs, ...data } = h;
            const [record] = await models_1.CharacterHunter.findOrCreate({
                where: { name: data.name, isNpc: true },
                defaults: { ...data, isNpc: true, userId: null },
            });
            createdHunters[data.name] = record;
            for (const slug of edgeSlugs) {
                const edgeId = edgeBySlug[slug];
                if (edgeId) {
                    await models_1.CharacterHunterEdge.findOrCreate({
                        where: { characterHunterId: record.id, definitionHunterEdgeId: edgeId },
                        defaults: { characterHunterId: record.id, definitionHunterEdgeId: edgeId },
                    });
                }
            }
        }
        // =========================================================================
        // 3. LOBISOMENS W5 (5 NPCs - Alcateia Circuito de Ferro)
        // =========================================================================
        const werewolvesSeed = [
            {
                name: 'Kaelen "Fio-Terra" Moreira',
                title: 'Alfa da Alcateia Circuito de Ferro',
                concept: 'Hacker e Guerreiro Urbano',
                auspiceId: auspiceBySlug['philodox'] ?? null,
                tribeId: tribeBySlug['glass-walkers'] ?? null,
                packName: 'Circuito de Ferro',
                patronSpirit: 'Espírito da Subestação Elétrica',
                rage: 3,
                renownGlory: 2,
                renownHonor: 3,
                renownWisdom: 2,
                harano: 1,
                hauglosk: 1,
                currentForm: 'HOMID',
                healthMax: 8,
                willpowerMax: 7,
                activeSchedule: 'NIGHT',
                homeLocationId: locBelenzinho,
                currentLocationId: locBelenzinho,
                threatTier: 4,
                history: 'Lidera os Garou urbanos entre o Belenzinho e a Mooca, vigiando torres de transmissão e linhas férreas.',
                tagsJson: ['garou', 'andarilhos-do-asfalto', 'belenzinho'],
                giftSlugs: ['plug-and-play', 'truth-of-gaia'],
                riteSlugs: ['rite-of-the-pack-bond'],
            },
            {
                name: 'Vera "Presa-de-Ferro" Costa',
                title: 'Ponta de Lança',
                concept: 'Lutadora Clandestina',
                auspiceId: auspiceBySlug['ahroun'] ?? null,
                tribeId: tribeBySlug['bone-gnawers'] ?? null,
                packName: 'Circuito de Ferro',
                patronSpirit: 'Rato-dos-Trilhos',
                rage: 4,
                renownGlory: 3,
                renownHonor: 1,
                renownWisdom: 1,
                harano: 1,
                hauglosk: 2,
                currentForm: 'HOMID',
                healthMax: 9,
                willpowerMax: 6,
                activeSchedule: 'NIGHT',
                homeLocationId: locMooca,
                currentLocationId: locMooca,
                threatTier: 4,
                history: 'Patrulha túneis ferroviários e viadutos abandonados, pronta para rasgar qualquer cria da Wyrm.',
                tagsJson: ['garou', 'roedores-de-ossos', 'mooca'],
                giftSlugs: ['razor-claws', 'scent-of-sweet-honey'],
                riteSlugs: ['rite-of-renown'],
            },
            {
                name: 'Thiago "Olho-de-Coruja" Lins',
                title: 'Guardião da Película',
                concept: 'Xamã das Águas Ocultas',
                auspiceId: auspiceBySlug['theurge'] ?? null,
                tribeId: tribeBySlug['glass-walkers'] ?? null,
                packName: 'Circuito de Ferro',
                patronSpirit: 'Espírito do Rio Tietê',
                rage: 2,
                renownGlory: 1,
                renownHonor: 2,
                renownWisdom: 3,
                harano: 2,
                hauglosk: 0,
                currentForm: 'HOMID',
                healthMax: 7,
                willpowerMax: 8,
                activeSchedule: 'BOTH',
                homeLocationId: locSantana,
                currentLocationId: locSantana,
                threatTier: 3,
                history: 'Realiza ritos de purificação perto das marginais e lê presságios na Umbra industrial.',
                tagsJson: ['garou', 'theurge', 'zona-norte'],
                giftSlugs: ['spirit-speech', 'eyes-of-the-owl'],
                riteSlugs: ['rite-of-cleansing', 'rite-of-spirit-heritage'],
            },
            {
                name: 'Yara "Sussurro-Branco" Pinto',
                title: 'Batedora das Copas',
                concept: 'Vigia do Parque Ibirapuera',
                auspiceId: auspiceBySlug['ragabash'] ?? null,
                tribeId: tribeBySlug['hart-wardens'] ?? null,
                packName: 'Sentinelas do Verde',
                patronSpirit: 'Cervo-da-Neblina',
                rage: 2,
                renownGlory: 2,
                renownHonor: 1,
                renownWisdom: 2,
                harano: 1,
                hauglosk: 1,
                currentForm: 'HOMID',
                healthMax: 7,
                willpowerMax: 6,
                activeSchedule: 'NIGHT',
                homeLocationId: locIbirapuera,
                currentLocationId: locIbirapuera,
                threatTier: 3,
                history: 'Protege os bolsões verdes da Zona Sul contra invasões vampíricas e espíritos corrompidos.',
                tagsJson: ['garou', 'guardioes-do-cervo', 'zona-sul'],
                giftSlugs: ['blur-of-the-milky-eye', 'catfeet'],
                riteSlugs: ['rite-of-the-shroud'],
            },
            {
                name: 'Breno "Trovão-Baixo" Silva',
                title: 'Arauto dos Becos',
                concept: 'Músico de Rua e Cronista',
                auspiceId: auspiceBySlug['galliard'] ?? null,
                tribeId: tribeBySlug['bone-gnawers'] ?? null,
                packName: 'Circuito de Ferro',
                patronSpirit: 'Cão-Sem-Dono',
                rage: 2,
                renownGlory: 2,
                renownHonor: 2,
                renownWisdom: 1,
                harano: 0,
                hauglosk: 1,
                currentForm: 'HOMID',
                healthMax: 7,
                willpowerMax: 6,
                activeSchedule: 'BOTH',
                homeLocationId: locPinheiros,
                currentLocationId: locPinheiros,
                threatTier: 3,
                history: 'Espalha recados codificados entre alcateias através de grafites e rodas de samba noturnas em Pinheiros.',
                tagsJson: ['garou', 'roedores-de-ossos', 'pinheiros'],
                giftSlugs: ['howl-of-assembly', 'blissful-ignorance'],
                riteSlugs: ['rite-of-contrition'],
            },
        ];
        const createdWerewolves = {};
        for (const w of werewolvesSeed) {
            const { giftSlugs, riteSlugs, ...data } = w;
            const [record] = await models_1.CharacterWerewolf.findOrCreate({
                where: { name: data.name, isNpc: true },
                defaults: { ...data, isNpc: true, userId: null },
            });
            createdWerewolves[data.name] = record;
            for (const slug of giftSlugs) {
                const giftId = giftBySlug[slug];
                if (giftId) {
                    await models_1.CharacterWerewolfGift.findOrCreate({
                        where: { characterWerewolfId: record.id, definitionWerewolfGiftId: giftId },
                        defaults: { characterWerewolfId: record.id, definitionWerewolfGiftId: giftId },
                    });
                }
            }
            for (const slug of riteSlugs) {
                const riteId = riteBySlug[slug];
                if (riteId) {
                    await models_1.CharacterWerewolfRite.findOrCreate({
                        where: { characterWerewolfId: record.id, definitionWerewolfRiteId: riteId },
                        defaults: { characterWerewolfId: record.id, definitionWerewolfRiteId: riteId },
                    });
                }
            }
        }
        // =========================================================================
        // 4. MAGOS M20 (5 NPCs - Despertos de Nocturna)
        // =========================================================================
        const magesSeed = [
            {
                name: 'Mestre Júlio "Aurelius" Vasconcellos',
                title: 'Magister Hermético',
                concept: 'Professor de História Antiga e Ocultista',
                traditionId: traditionBySlug['order-of-hermes'] ?? null,
                essence: 'DYNAMIC',
                paradigm: 'A Vontade humana comanda os elementos mediante geometria sagrada e latim.',
                practice: 'Alta Magia Ritualística',
                arete: 4,
                quintessence: 6,
                paradox: 1,
                cabalName: 'Cabal da Torre Paulista',
                seekerGoal: 'Preservar um Nodo adormecido sob uma biblioteca do Centro.',
                healthMax: 6,
                willpowerMax: 8,
                activeSchedule: 'BOTH',
                homeLocationId: locCentro,
                currentLocationId: locCentro,
                threatTier: 4,
                history: 'Mantém uma livraria antiquária no Centro que serve de fachada para seu Sanctum hermético.',
                tagsJson: ['mago', 'ordem-de-hermes', 'centro'],
                spheres: { forces: 3, prime: 3, correspondence: 2 },
                roteSlugs: ['hermetic-flame-bolt', 'ward-against-intruders', 'prime-sense'],
            },
            {
                name: 'Clara "ZeroDay" Nogueira',
                title: 'Arquiteta de Dados',
                concept: 'Hacker da Realidade',
                traditionId: traditionBySlug['virtual-adepts'] ?? null,
                essence: 'QUESTING',
                paradigm: 'O mundo físico é apenas uma interface renderizada sobre código quântico.',
                practice: 'Hipertecnologia / Hacking',
                arete: 3,
                quintessence: 4,
                paradox: 2,
                cabalName: 'Cabal da Torre Paulista',
                seekerGoal: 'Mapear anomalias de vigilância da Tecnocracia na Avenida Paulista.',
                healthMax: 5,
                willpowerMax: 7,
                activeSchedule: 'NIGHT',
                homeLocationId: locPinheiros,
                currentLocationId: locPaulista,
                threatTier: 3,
                history: 'Conecta seu deck em cafés 24h da Paulista, apagando rastros digitais de aliados e espionando câmeras.',
                tagsJson: ['mago', 'adeptos-da-virtualidade', 'paulista'],
                spheres: { correspondence: 3, forces: 2, prime: 1 },
                roteSlugs: ['digital-ghost-step', 'spatial-fold-shortcut'],
            },
            {
                name: 'Mateus "Caronte" Alencar',
                title: 'Juiz da Entropia',
                concept: 'Restaurador de Arte Sacra',
                traditionId: traditionBySlug['euthanatos'] ?? null,
                essence: 'PRIMORDIAL',
                paradigm: 'Todo ser estagnado além do seu ciclo rompe a Roda e atrai a desarmonia.',
                practice: 'Adivinhação & Tanatologia',
                arete: 3,
                quintessence: 5,
                paradox: 0,
                cabalName: 'Cabal da Torre Paulista',
                seekerGoal: 'Observar quais vampiros do Centro cruzam a linha da tirania irreversível.',
                healthMax: 6,
                willpowerMax: 7,
                activeSchedule: 'NIGHT',
                homeLocationId: locLiberdade,
                currentLocationId: locLiberdade,
                threatTier: 4,
                history: 'Caminha silenciosamente pela Liberdade e Cemitério da Consolação, sentindo o peso da morte.',
                tagsJson: ['mago', 'eutanatos', 'liberdade'],
                spheres: { entropy: 3, spirit: 2, life: 1 },
                roteSlugs: ['karmic-trigger', 'death-sight'],
            },
            {
                name: 'Agente Vitor "NWO-14" Ramos',
                title: 'Supervisor do Consenso',
                concept: 'Auditor de Inteligência Corporativa',
                traditionId: traditionBySlug['new-world-order'] ?? null,
                essence: 'STATIC',
                paradigm: 'A estabilidade social exige controle absoluto da narrativa e supressão de desvios.',
                practice: 'Psicologia Social & Vigilância',
                arete: 3,
                quintessence: 4,
                paradox: 0,
                cabalName: 'Divisão Paulista NWO',
                seekerGoal: 'Conter violações evidentes da Máscara e desvios de Tradição sem causar pânico.',
                healthMax: 6,
                willpowerMax: 8,
                activeSchedule: 'DAY',
                homeLocationId: locPaulista,
                currentLocationId: locZonaSul,
                threatTier: 4,
                history: 'Usa terno impecável, crachá governamental genérico e coordena apagamentos meméticos.',
                tagsJson: ['mago', 'tecnocracia', 'nwo', 'zona-sul'],
                spheres: { mind: 3, correspondence: 2, entropy: 1 },
                roteSlugs: ['mind-shield-protocol', 'memetic-erase'],
            },
            {
                name: 'Solange "Raiz" Ferreira',
                title: 'Curandeira da Zona Leste',
                concept: 'Botânica e Parteira Urbana',
                traditionId: traditionBySlug['verbena'] ?? null,
                essence: 'PRIMORDIAL',
                paradigm: 'O sangue, as ervas e os ciclos da terra ainda pulsam sob o asfalto.',
                practice: 'Bruxaria Popular & Herbalismo',
                arete: 2,
                quintessence: 3,
                paradox: 0,
                cabalName: 'Independente',
                seekerGoal: 'Proteger os moradores simples do Belenzinho contra predadores noturnos.',
                healthMax: 6,
                willpowerMax: 7,
                activeSchedule: 'BOTH',
                homeLocationId: locBelenzinho,
                currentLocationId: locBelenzinho,
                threatTier: 2,
                history: 'Mantém um jardim oculto no quintal no Belenzinho e prepara infusões que fortalecem feridos.',
                tagsJson: ['mago', 'verbena', 'belenzinho'],
                spheres: { life: 2, prime: 1 },
                roteSlugs: ['pulse-of-the-living', 'prime-sense'],
            },
        ];
        const createdMages = {};
        for (const m of magesSeed) {
            const { spheres: spheresMap, roteSlugs, ...data } = m;
            const [record] = await models_1.CharacterMage.findOrCreate({
                where: { name: data.name, isNpc: true },
                defaults: { ...data, isNpc: true, userId: null },
            });
            createdMages[data.name] = record;
            for (const [slug, val] of Object.entries(spheresMap)) {
                const sphereId = sphereBySlug[slug];
                if (sphereId) {
                    await models_1.CharacterMageSphere.findOrCreate({
                        where: { characterMageId: record.id, definitionMageSphereId: sphereId },
                        defaults: { characterMageId: record.id, definitionMageSphereId: sphereId, value: val },
                    });
                }
            }
            for (const slug of roteSlugs) {
                const roteId = roteBySlug[slug];
                if (roteId) {
                    await models_1.CharacterMageRote.findOrCreate({
                        where: { characterMageId: record.id, definitionMageRoteId: roteId },
                        defaults: { characterMageId: record.id, definitionMageRoteId: roteId },
                    });
                }
            }
        }
        // =========================================================================
        // 5. VÍNCULOS CRUZADOS (world_relationships) - 9 relações iniciais
        // =========================================================================
        const relationshipsSeed = [
            {
                sourceType: 'HUNTER',
                sourceId: createdHunters['Tenente Marcus Tavares']?.id,
                targetType: 'HUNTER',
                targetId: createdHunters['Dra. Helena Kury']?.id,
                relationType: 'CELL',
                affinity: 75,
                notesJson: { note: 'Parceiros na Célula Vigília Paulistana.' },
            },
            {
                sourceType: 'HUNTER',
                sourceId: createdHunters['Tenente Marcus Tavares']?.id,
                targetType: 'HUNTER',
                targetId: createdHunters['Gabriel "Faísca" Rocha']?.id,
                relationType: 'CELL',
                affinity: 65,
                notesJson: { note: 'Coordenação tática de vigilância por drones.' },
            },
            {
                sourceType: 'HUNTER',
                sourceId: createdHunters['Irmã Beatriz Monteiro']?.id,
                targetType: 'HUMAN',
                targetId: createdHumans['Padre Jonas Almeida']?.id,
                relationType: 'ALLY',
                affinity: 85,
                notesJson: { note: 'Protege o pároco da Sé contra ameaças noturnas.' },
            },
            {
                sourceType: 'HUNTER',
                sourceId: createdHunters['Caio "Sombra-Zero" Braga']?.id,
                targetType: 'HUMAN',
                targetId: createdHumans['Marlon "Sombra" Teixeira']?.id,
                relationType: 'CONTACT',
                affinity: 40,
                notesJson: { note: 'Usa o barman do Belenzinho para ouvir boatos da madrugada.' },
            },
            {
                sourceType: 'WEREWOLF',
                sourceId: createdWerewolves['Kaelen "Fio-Terra" Moreira']?.id,
                targetType: 'WEREWOLF',
                targetId: createdWerewolves['Vera "Presa-de-Ferro" Costa']?.id,
                relationType: 'PACKMATE',
                affinity: 80,
                notesJson: { note: 'Membros centrais da alcateia Circuito de Ferro.' },
            },
            {
                sourceType: 'WEREWOLF',
                sourceId: createdWerewolves['Kaelen "Fio-Terra" Moreira']?.id,
                targetType: 'MAGE',
                targetId: createdMages['Solange "Raiz" Ferreira']?.id,
                relationType: 'ALLY',
                affinity: 55,
                notesJson: { note: 'Trégua silenciosa para proteger o Belenzinho.' },
            },
            {
                sourceType: 'MAGE',
                sourceId: createdMages['Mestre Júlio "Aurelius" Vasconcellos']?.id,
                targetType: 'MAGE',
                targetId: createdMages['Clara "ZeroDay" Nogueira']?.id,
                relationType: 'CABAL',
                affinity: 70,
                notesJson: { note: 'Aliados na Cabal da Torre Paulista.' },
            },
            {
                sourceType: 'MAGE',
                sourceId: createdMages['Agente Vitor "NWO-14" Ramos']?.id,
                targetType: 'MAGE',
                targetId: createdMages['Clara "ZeroDay" Nogueira']?.id,
                relationType: 'RIVAL',
                affinity: -60,
                notesJson: { note: 'Tecnocracia monitora as invasões digitais de Clara.' },
            },
            ...(sampleVampire
                ? [
                    {
                        sourceType: 'HUNTER',
                        sourceId: createdHunters['Tenente Marcus Tavares']?.id,
                        targetType: 'VAMPIRE',
                        targetId: sampleVampire.id,
                        relationType: 'HUNTER_TARGET',
                        affinity: -90,
                        notesJson: { note: 'Dossiê ativo da Segunda Inquisição sobre atividades noturnas.' },
                    },
                    {
                        sourceType: 'HUMAN',
                        sourceId: createdHumans['Dante Ferraz']?.id,
                        targetType: 'VAMPIRE',
                        targetId: sampleVampire.id,
                        relationType: 'DOMITOR',
                        affinity: 85,
                        notesJson: { note: 'Laço de sangue ativo com seu Domitor.' },
                    },
                ]
                : []),
        ];
        let relCreated = 0;
        for (const rel of relationshipsSeed) {
            if (!rel.sourceId || !rel.targetId)
                continue;
            const [, created] = await models_1.WorldRelationship.findOrCreate({
                where: {
                    sourceType: rel.sourceType,
                    sourceId: rel.sourceId,
                    targetType: rel.targetType,
                    targetId: rel.targetId,
                    relationType: rel.relationType,
                },
                defaults: {
                    sourceType: rel.sourceType,
                    sourceId: rel.sourceId,
                    targetType: rel.targetType,
                    targetId: rel.targetId,
                    relationType: rel.relationType,
                    affinity: rel.affinity,
                    notesJson: rel.notesJson,
                },
            });
            if (created)
                relCreated++;
        }
        console.log('✅ População inicial de Nocturna semeada com sucesso:');
        console.log(`   - Humanos & Carniçais: ${Object.keys(createdHumans).length}`);
        console.log(`   - Caçadores (H5): ${Object.keys(createdHunters).length}`);
        console.log(`   - Lobisomens (W5): ${Object.keys(createdWerewolves).length}`);
        console.log(`   - Magos (M20): ${Object.keys(createdMages).length}`);
        console.log(`   - Novos vínculos criados nesta execução: ${relCreated}`);
        process.exit(0);
    }
    catch (err) {
        console.error('❌ Erro ao executar seedWorldPopulation:', err);
        process.exit(1);
    }
}
main();
