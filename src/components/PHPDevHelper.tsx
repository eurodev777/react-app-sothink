import { useState } from 'react';
import { Database, Code, ShieldCheck, Copy, Check, FileCode, Terminal } from 'lucide-react';

export default function PHPDevHelper() {
  const [activeTab, setActiveTab] = useState<'sql' | 'php' | 'names'>('sql');
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const sqlSchema = `-- Tabela de Clientes
CREATE TABLE IF NOT EXISTS clientes (
    id VARCHAR(50) PRIMARY KEY,
    razao_social VARCHAR(255) NOT NULL,
    nome_fantasia VARCHAR(255) NOT NULL,
    cnpj VARCHAR(20) NOT NULL UNIQUE,
    inscricao_estadual VARCHAR(50),
    endereco VARCHAR(255),
    numero VARCHAR(20),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    estado VARCHAR(2),
    cep VARCHAR(10),
    telefone VARCHAR(20),
    whatsapp VARCHAR(20),
    email VARCHAR(100),
    site VARCHAR(255),
    instagram VARCHAR(100),
    facebook VARCHAR(100),
    username VARCHAR(100),
    password VARCHAR(100),
    permitir_acesso TINYINT(1) DEFAULT 0
);

-- Tabela de Contatos (Responsáveis) da Empresa
CREATE TABLE IF NOT EXISTS clientes_contatos (
    id VARCHAR(50) PRIMARY KEY,
    cliente_id VARCHAR(50),
    nome VARCHAR(255) NOT NULL,
    cargo VARCHAR(100),
    email VARCHAR(100),
    telefone VARCHAR(20),
    whatsapp VARCHAR(20),
    data_aniversario DATE,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- Tabela de Atas de Reunião
CREATE TABLE IF NOT EXISTS atas_reuniao (
    id VARCHAR(50) PRIMARY KEY,
    cliente_id VARCHAR(50),
    data_reuniao DATE NOT NULL,
    hora_reuniao TIME NOT NULL,
    local_reuniao VARCHAR(255),
    tipo_reuniao VARCHAR(50), -- Presencial, Online, Hibrida
    responsavel VARCHAR(255),
    participantes_externos TEXT,
    objetivo TEXT,
    assuntos TEXT,
    decisoes TEXT,
    pendencias TEXT,
    proximos_passos TEXT,
    observacoes TEXT,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- Tabela de Tarefas/Ações das Atas
CREATE TABLE IF NOT EXISTS atas_acoes (
    id VARCHAR(50) PRIMARY KEY,
    ata_id VARCHAR(50),
    tarefa VARCHAR(255) NOT NULL,
    responsavel VARCHAR(255),
    prazo DATE,
    status VARCHAR(50) DEFAULT 'Pendente', -- Pendente, Em Andamento, Concluido
    FOREIGN KEY (ata_id) REFERENCES atas_reuniao(id) ON DELETE CASCADE
);

-- Tabela de Jobs (Kanban)
CREATE TABLE IF NOT EXISTS jobs (
    id VARCHAR(50) PRIMARY KEY,
    cliente_id VARCHAR(50),
    titulo VARCHAR(255) NOT NULL,
    briefing TEXT,
    descricao TEXT,
    prioridade VARCHAR(50), -- Baixa, Media, Alta, Critica
    status VARCHAR(50) DEFAULT 'Backlog', -- Backlog, A Fazer, Em Andamento, etc.
    data_criacao DATETIME,
    data_entrega DATE,
    responsavel VARCHAR(255),
    etiquetas VARCHAR(255), -- Separado por vírgulas
    permitir_acesso_cliente TINYINT(1) DEFAULT 0,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);`;

  const phpController = `<?php
// Exemplo de Controlador PHP para receber dados (ex: API de Clientes)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

$conn = new PDO("mysql:host=localhost;dbname=sothink_db", "usuario", "senha", [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
]);

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'POST') {
    // Pegar dados brutos do JSON enviado pelo React
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Se for enviado via Form tradicional ou FormData (multipart)
    if (empty($data)) {
        $data = $_POST;
    }
    
    $id = uniqid('cli_');
    
    $stmt = $conn->prepare("INSERT INTO clientes (id, razao_social, nome_fantasia, cnpj, inscricao_estadual, endereco, numero, bairro, cidade, estado, cep, telefone, whatsapp, email, site, instagram, facebook) 
    VALUES (:id, :razao_social, :nome_fantasia, :cnpj, :inscricao_estadual, :endereco, :numero, :bairro, :cidade, :estado, :cep, :telefone, :whatsapp, :email, :site, :instagram, :facebook)");
    
    $stmt->execute([
        ':id' => $id,
        ':razao_social' => $data['razao_social'] ?? '',
        ':nome_fantasia' => $data['nome_fantasia'] ?? '',
        ':cnpj' => $data['cnpj'] ?? '',
        ':inscricao_estadual' => $data['inscricao_estadual'] ?? '',
        ':endereco' => $data['endereco'] ?? '',
        ':numero' => $data['numero'] ?? '',
        ':bairro' => $data['bairro'] ?? '',
        ':cidade' => $data['cidade'] ?? '',
        ':estado' => $data['estado'] ?? '',
        ':cep' => $data['cep'] ?? '',
        ':telefone' => $data['telefone'] ?? '',
        ':whatsapp' => $data['whatsapp'] ?? '',
        ':email' => $data['email'] ?? '',
        ':site' => $data['site'] ?? '',
        ':instagram' => $data['instagram'] ?? '',
        ':facebook' => $data['facebook'] ?? ''
    ]);
    
    echo json_encode(["success" => true, "id" => $id, "message" => "Cliente salvo com sucesso no phpMyAdmin!"]);
}
?>`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700 text-slate-900 dark:text-white font-medium px-4 py-3 rounded-full shadow-lg transition-transform hover:scale-105"
        id="dev-helper-toggle-btn"
      >
        <Terminal size={18} />
        <span>Auxiliar PHP & SQL</span>
      </button>

      {/* Slide-over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-950 h-full flex flex-col shadow-2xl border-l border-slate-200 dark:border-slate-800 animate-slide-in">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg">
                  <Database size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Conexão Backend PHP</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Dados do Frontend prontos para seu phpMyAdmin</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white text-sm font-semibold p-2"
                id="close-dev-helper-btn"
              >
                ✕ Fechar
              </button>
            </div>

            {/* Quick warning */}
            <div className="px-6 py-3 bg-amber-500/15 border-b border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <ShieldCheck size={16} className="shrink-0" />
              <span>Use estes esquemas exatos para criar suas tabelas no banco de dados através do phpMyAdmin da sua hospedagem.</span>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setActiveTab('sql')}
                className={`flex-1 py-3 text-sm font-medium border-b-2 text-center transition-colors ${
                  activeTab === 'sql'
                    ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/20'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Database size={16} className="inline mr-2" />
                Esquema MySQL
              </button>
              <button
                onClick={() => setActiveTab('php')}
                className={`flex-1 py-3 text-sm font-medium border-b-2 text-center transition-colors ${
                  activeTab === 'php'
                    ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/20'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Code size={16} className="inline mr-2" />
                Exemplo PHP
              </button>
              <button
                onClick={() => setActiveTab('names')}
                className={`flex-1 py-3 text-sm font-medium border-b-2 text-center transition-colors ${
                  activeTab === 'names'
                    ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/20'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <FileCode size={16} className="inline mr-2" />
                Nomes dos Inputs
              </button>
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto p-6 font-mono text-xs text-slate-800 dark:text-slate-200">
              {activeTab === 'sql' && (
                <div className="relative h-full">
                  <div className="absolute top-2 right-2 z-10">
                    <button
                      onClick={() => copyToClipboard(sqlSchema)}
                      className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 p-2 rounded-lg text-slate-700 dark:text-slate-200 transition-all flex items-center gap-1 font-sans"
                    >
                      {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                      <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                  <pre className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-pre h-full">
                    {sqlSchema}
                  </pre>
                </div>
              )}

              {activeTab === 'php' && (
                <div className="relative h-full">
                  <div className="absolute top-2 right-2 z-10">
                    <button
                      onClick={() => copyToClipboard(phpController)}
                      className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 p-2 rounded-lg text-slate-700 dark:text-slate-200 transition-all flex items-center gap-1 font-sans"
                    >
                      {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                      <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                  <pre className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-pre h-full">
                    {phpController}
                  </pre>
                </div>
              )}

              {activeTab === 'names' && (
                <div className="space-y-4 font-sans text-sm">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mb-4">
                    Todos os formulários do sistema utilizam o atributo <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-red-500">name="..."</code> de forma estrita para facilitar sua integração <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-blue-500">$_POST['...']</code> em PHP.
                  </p>
                  
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <div className="grid grid-cols-2 bg-slate-50 dark:bg-slate-900 p-3 font-semibold text-slate-700 dark:text-slate-200 text-xs border-b border-slate-200 dark:border-slate-800">
                      <span>Módulo / Campo</span>
                      <span>Atributo `name` no Frontend</span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">CRM: Razão Social</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="razao_social"</code>
                      </div>
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">CRM: Nome Fantasia</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="nome_fantasia"</code>
                      </div>
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">CRM: CNPJ</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="cnpj"</code>
                      </div>
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">Ata: Data</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="data_reuniao"</code>
                      </div>
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">Ata: Local</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="local_reuniao"</code>
                      </div>
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">Job: Título</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="titulo_job"</code>
                      </div>
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">Job: Briefing</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="briefing"</code>
                      </div>
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">Job: Descrição</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="descricao"</code>
                      </div>
                      <div className="grid grid-cols-2 p-3">
                        <span className="font-semibold text-slate-900 dark:text-white">Job: Responsável</span>
                        <code className="text-amber-600 dark:text-amber-400 font-mono">name="responsavel"</code>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col gap-2">
              <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Desenvolvido com foco em integração limpa. Sothink Marketing 🚀
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
