"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DISTRICT_GEO_COORDS = void 0;
exports.isValidTransitModeId = isValidTransitModeId;
exports.slugifyDistrictName = slugifyDistrictName;
exports.resolveDistrictGeoCoords = resolveDistrictGeoCoords;
exports.formatNightHourPure = formatNightHourPure;
exports.calculateRoadDistanceKm = calculateRoadDistanceKm;
exports.computeTransitModes = computeTransitModes;
const VALID_MODE_IDS = new Set([
    'walk',
    'bike',
    'transit',
    'rideshare',
    'vehicle',
]);
function isValidTransitModeId(value) {
    return typeof value === 'string' && VALID_MODE_IDS.has(value);
}
/**
 * Coordenadas reais [longitude, latitude] dos 48 bairros de São Paulo (Nocturna).
 * Extraídas de prototype/js/data.js.
 */
exports.DISTRICT_GEO_COORDS = {
    // Zona Central (10)
    'se-centro-velho': [-46.6333, -23.5505],
    republica: [-46.643, -23.5432],
    'santa-ifigenia': [-46.6388, -23.5385],
    luz: [-46.6345, -23.532],
    'bom-retiro': [-46.641, -23.526],
    higienopolis: [-46.6565, -23.545],
    consolacao: [-46.652, -23.5555],
    'bela-vista-bixiga': [-46.6465, -23.5605],
    liberdade: [-46.635, -23.5595],
    cambuci: [-46.6215, -23.5645],
    // Zona Oeste (10)
    'barra-funda': [-46.6665, -23.5255],
    perdizes: [-46.6745, -23.538],
    pompeia: [-46.6855, -23.5305],
    lapa: [-46.704, -23.5225],
    'vila-leopoldina': [-46.731, -23.5285],
    'vila-madalena': [-46.691, -23.553],
    pinheiros: [-46.6895, -23.5665],
    'alto-de-pinheiros': [-46.712, -23.5535],
    butanta: [-46.726, -23.571],
    jaguare: [-46.746, -23.548],
    // Zona Sul (10)
    jardins: [-46.666, -23.5685],
    'itaim-bibi': [-46.678, -23.5845],
    'vila-olimpia': [-46.6855, -23.5975],
    moema: [-46.6625, -23.603],
    jabaquara: [-46.6415, -23.6465],
    'santo-amaro': [-46.7075, -23.6525],
    'campo-limpo': [-46.758, -23.6455],
    'capao-redondo': [-46.774, -23.6685],
    interlagos: [-46.7, -23.701],
    grajau: [-46.695, -23.748],
    // Zona Norte (8)
    'casa-verde': [-46.6565, -23.5045],
    santana: [-46.6285, -23.5015],
    'vila-maria': [-46.588, -23.5105],
    brasilandia: [-46.691, -23.468],
    tucuruvi: [-46.605, -23.4795],
    jacana: [-46.5805, -23.462],
    tremembe: [-46.618, -23.457],
    'cantareira-serra': [-46.632, -23.428],
    // Zona Leste (10)
    bras: [-46.6155, -23.5415],
    belenzinho: [-46.5915, -23.5405],
    mooca: [-46.599, -23.5585],
    tatuape: [-46.571, -23.54],
    'vila-formosa': [-46.548, -23.5685],
    penha: [-46.5415, -23.524],
    sapopemba: [-46.512, -23.603],
    itaquera: [-46.4565, -23.541],
    'sao-miguel-paulista': [-46.441, -23.4955],
    'cidade-tiradentes': [-46.404, -23.588],
};
const DISTRICT_GEO_ALIASES = {
    se: 'se-centro-velho',
    'centro-velho': 'se-centro-velho',
    centro: 'se-centro-velho',
    'bela-vista': 'bela-vista-bixiga',
    bixiga: 'bela-vista-bixiga',
    'jardins-europa-paulista': 'jardins',
    'jardins-europa': 'jardins',
    'jardins-paulista': 'jardins',
    'serra-da-cantareira': 'cantareira-serra',
    cantareira: 'cantareira-serra',
    belem: 'belenzinho',
    'sao-miguel': 'sao-miguel-paulista',
    'santa-ephigenia': 'santa-ifigenia',
};
function slugifyDistrictName(name) {
    return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
function resolveDistrictGeoCoords(districtName) {
    if (!districtName)
        return null;
    const normalized = slugifyDistrictName(districtName);
    const baseSegment = slugifyDistrictName(districtName.split(/[/(]/)[0] || districtName);
    const candidates = [
        normalized,
        DISTRICT_GEO_ALIASES[normalized],
        baseSegment,
        DISTRICT_GEO_ALIASES[baseSegment],
    ].filter((key) => Boolean(key));
    for (const key of candidates) {
        if (exports.DISTRICT_GEO_COORDS[key]) {
            return exports.DISTRICT_GEO_COORDS[key];
        }
    }
    const partialMatches = Object.entries(exports.DISTRICT_GEO_COORDS).filter(([coordKey]) => normalized.startsWith(coordKey) ||
        (baseSegment.length >= 3 && coordKey.startsWith(baseSegment)));
    if (partialMatches.length === 1) {
        return partialMatches[0][1];
    }
    return null;
}
function toRadians(deg) {
    return (deg * Math.PI) / 180;
}
function haversineKm(coordsA, coordsB) {
    const [lon1, lat1] = coordsA;
    const [lon2, lat2] = coordsB;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
            Math.cos(toRadians(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return 6371 * c;
}
function formatNightHourPure(minutesSpent) {
    if (minutesSpent >= 600)
        return '06:00';
    const startHour = 20;
    const totalMinutes = startHour * 60 + Math.max(0, minutesSpent);
    const hour = Math.floor((totalMinutes / 60) % 24);
    const min = totalMinutes % 60;
    return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}
function calculateRoadDistanceKm(fromName, toName, isSameDistrict, isSameZone) {
    if (isSameDistrict)
        return 0;
    const fromCoords = resolveDistrictGeoCoords(fromName);
    const toCoords = resolveDistrictGeoCoords(toName);
    if (fromCoords && toCoords) {
        const rawKm = haversineKm(fromCoords, toCoords);
        return Math.max(0.8, Math.round(rawKm * 1.28 * 10) / 10);
    }
    return isSameZone ? 3.5 : 11.5;
}
function computeTransitModes(roadKm, currentNightMinutes, hasDriverRetainer) {
    const safeMinutes = Math.max(0, currentNightMinutes);
    const totalClockMinutes = 20 * 60 + safeMinutes;
    const hour = Math.floor((totalClockMinutes / 60) % 24);
    const minute = totalClockMinutes % 60;
    const isLateNight = safeMinutes < 600 && (hour < 4 || (hour === 4 && minute < 30));
    const walkMinutes = roadKm === 0 ? 0 : Math.max(5, Math.round((roadKm / 4.8) * 60));
    const bikeMinutes = roadKm === 0 ? 0 : Math.max(4, Math.round((roadKm / 15) * 60) + 2);
    const transitMinutes = roadKm === 0
        ? 0
        : isLateNight
            ? Math.max(10, Math.round((roadKm / 14) * 60) + 12)
            : Math.max(8, Math.round((roadKm / 23) * 60) + 6);
    const rideshareMinutes = roadKm === 0 ? 0 : Math.max(5, Math.round((roadKm / 35) * 60) + 3);
    const vehicleMinutes = roadKm === 0 ? 0 : Math.max(4, Math.round((roadKm / 48) * 60));
    const rawModes = [
        {
            id: 'walk',
            label: 'A Pé',
            minutes: walkMinutes,
            cost: 0,
            unlocked: true,
            note: 'Sem gasto financeiro, mas consome bastante tempo para médias e longas distâncias.',
        },
        {
            id: 'bike',
            label: 'Bike',
            minutes: bikeMinutes,
            cost: roadKm === 0 ? 0 : 4,
            unlocked: true,
            note: 'Bike compartilhada de estação (+2 min para retirada e taxa fixa de R$ 4).',
        },
        {
            id: 'transit',
            label: 'Público',
            minutes: transitMinutes,
            cost: roadKm === 0 ? 0 : 5,
            unlocked: true,
            isLateNight,
            note: isLateNight
                ? 'Madrugada (00:00–04:29): Metrô fechado, operando apenas com ônibus noturno mais lento.'
                : 'Integração Metrô + Ônibus — tarifa única de R$ 5 com bom custo-benefício.',
        },
        {
            id: 'rideshare',
            label: 'Particular',
            minutes: rideshareMinutes,
            cost: roadKm === 0 ? 0 : Math.round(8 + roadKm * 2.4),
            unlocked: true,
            note: 'Carro de aplicativo / táxi particular: rápido em qualquer horário, cobrado por km.',
        },
        {
            id: 'vehicle',
            label: 'Motorista Ghoul',
            minutes: vehicleMinutes,
            cost: 0,
            unlocked: hasDriverRetainer,
            lockedReason: hasDriverRetainer
                ? undefined
                : 'Contrate o Piloto de Fuga (Motorista Ghoul) no Refúgio',
            note: hasDriverRetainer
                ? 'Piloto de Fuga Ghoul a serviço do seu Refúgio: velocidade máxima urbana (48 km/h) e custo zero.'
                : 'Contrate o Piloto de Fuga (Motorista Ghoul) no Refúgio para liberar deslocamento particular gratuito.',
        },
    ];
    return rawModes.map((mode) => {
        const arrivalMinutes = safeMinutes + mode.minutes;
        return {
            ...mode,
            arrivalHourFormatted: formatNightHourPure(arrivalMinutes),
            crossesSunrise: arrivalMinutes >= 600,
        };
    });
}
