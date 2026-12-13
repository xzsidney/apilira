"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
const database_1 = __importDefault(require("../config/database"));
const NEW_COLUMNS = [
    { name: 'obscurity_level', label: 'Ocultação / Discrição' },
    { name: 'size_level', label: 'Tamanho / Capacidade' },
    { name: 'escape_routes_level', label: 'Acesso / Rotas de Fuga' },
    { name: 'network_level', label: 'Rede / Infraestrutura' },
    { name: 'domain_level', label: 'Domínio / Controle Local' },
];
/**
 * Script aditivo idempotente: adiciona as 5 novas colunas de atributos do Refúgio
 * na tabela `character_havens` verificando `INFORMATION_SCHEMA.COLUMNS` antes.
 */
async function addHavenAttributes() {
    try {
        await database_1.default.authenticate();
        console.log('Conectado ao banco de dados.');
        const [rows] = await database_1.default.query(`SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'character_havens'`);
        const existingColumns = new Set(rows.map((r) => r.COLUMN_NAME.toLowerCase()));
        for (const col of NEW_COLUMNS) {
            if (existingColumns.has(col.name)) {
                console.log(`Coluna '${col.name}' já existe em character_havens. Ignorando.`);
                continue;
            }
            await database_1.default.query(`ALTER TABLE character_havens ADD COLUMN ${col.name} INT NOT NULL DEFAULT 1`);
            console.log(`Coluna '${col.name}' (${col.label}) adicionada com sucesso.`);
        }
        console.log('Atualização aditiva de character_havens concluída.');
        process.exit(0);
    }
    catch (error) {
        console.error('Erro ao adicionar colunas em character_havens:', error);
        process.exit(1);
    }
}
void addHavenAttributes();
