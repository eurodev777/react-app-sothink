import React, { useState, useEffect } from 'react';
import {
  Users, Building2, Search, Plus, Trash2, Calendar, Mail, Phone, ExternalLink, MapPin,
  Briefcase, FileText, ClipboardList, FolderOpen, History, Settings, Key, AlertCircle, CheckCircle, SearchCode
} from 'lucide-react';
import { Client, Responsavel, AtaReuniao, Job } from '../types';

interface CRMModuleProps {
  onAddClient: (client: Client) => void;
  onUpdateClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
  atas: AtaReuniao[];
  jobs: Job[];
  showToast: (message: string, type: 'success' | 'error') => void;
}

const API = "https://sothink.com.br/app/api";

export default function CRMModule({
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  atas,
  jobs,
  showToast
}: CRMModuleProps) {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'info' | 'atas' | 'jobs' | 'arquivos' | 'historico' | 'config'>('info');
  const [isAdding, setIsAdding] = useState(false);
  const [isLoadingCnpj, setIsLoadingCnpj] = useState(false);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);

  // Form states
  const [razaoSocial, setRazaoSocial] = useState('');
  const [nomeFantasia, setNomeFantasia] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [inscricaoEstadual, setInscricaoEstadual] = useState('');
  const [endereco, setEndereco] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [cep, setCep] = useState('');
  const [telefone, setTelefone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [site, setSite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [permitirAcesso, setPermitirAcesso] = useState(false);
  const [situacao, setSituacao] = useState('');
  const [dataAbertura, setDataAbertura] = useState('');
  const [cnae, setCnae] = useState('');
  const [clientes, setClientes] = useState([]);

  useEffect(() => {
    carregarClientes();
  }, []);

  async function carregarClientes() {
    const dados = await listarClientes();
    setClientes(dados);
  }

  const resetForm = () => {
    setRazaoSocial('');
    setNomeFantasia('');
    setCnpj('');
    setInscricaoEstadual('');
    setEndereco('');
    setNumero('');
    setBairro('');
    setCidade('');
    setEstado('');
    setCep('');
    setTelefone('');
    setWhatsapp('');
    setEmail('');
    setSite('');
    setInstagram('');
    setFacebook('');
    setResponsaveis([]);
    setUsername('');
    setPassword('');
    setPermitirAcesso(false);
    setSituacao('');
    setDataAbertura('');
    setCnae('');
    setEditingClientId(null);
  };

  async function listarClientes() {
    const res = await fetch(`${API}/listar?tabela=clientes`);
    return await res.json();
  }

  async function criarCliente(dados: any) {
    const form = new FormData();

    form.append("tabela", "clientes");

    Object.entries(dados).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        form.append(k, String(v));
      }
    });

    const res = await fetch(`${API}/inserir`, {
      method: "POST",
      body: form
    });

    return await res.json();
  }

  async function editarCliente(id: string, dados: any) {
    const form = new FormData();

    form.append("tabela", "clientes");
    form.append("id", id);

    Object.entries(dados).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        form.append(k, String(v));
      }
    });

    const res = await fetch(`${API}/editar`, {
      method: "POST",
      body: form
    });

    return await res.json();
  }

  async function excluirCliente(id: string) {
    const res = await fetch(
      `${API}/deletar?tabela=clientes&id=${id}`
    );

    return await res.json();
  }

  // Dynamic responsibles
  const [responsaveis, setResponsaveis] = useState<Responsavel[]>([]);

  // Temp responsible inputs
  const [respNome, setRespNome] = useState('');
  const [respCargo, setRespCargo] = useState('');
  const [respEmail, setRespEmail] = useState('');
  const [respTelefone, setRespTelefone] = useState('');
  const [respWhatsapp, setRespWhatsapp] = useState('');
  const [respAniversario, setRespAniversario] = useState('');

  // Simulated Client Files
  const [clientFiles, setClientFiles] = useState<{ name: string, size: string, date: string }[]>([
    { name: 'logomarca_sothink_vetor.svg', size: '1.2 MB', date: '29/06/2026' },
    { name: 'briefing_campanha_junho.pdf', size: '4.5 MB', date: '30/06/2026' }
  ]);

  const handleConsultCNPJ = async () => {
    const cleanCnpj = cnpj.replace(/\D/g, '');
    if (cleanCnpj.length !== 14) {
      showToast('CNPJ deve conter exatamente 14 dígitos.', 'error');
      return;
    }

    setIsLoadingCnpj(true);
    showToast('Consultando CNPJ na Receita Federal...', 'success');

    try {
      const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cleanCnpj}`);
      if (!response.ok) {
        throw new Error('Falha na resposta da API');
      }
      const data = await response.json();

      setRazaoSocial(data.razao_social || '');
      setNomeFantasia(data.nome_fantasia || data.razao_social || '');
      setEndereco(data.logradouro || '');
      setNumero(data.numero || '');
      setBairro(data.bairro || '');
      setCidade(data.municipio || '');
      setEstado(data.uf || '');
      setCep(data.cep || '');
      setSituacao(data.descricao_situacao_cadastral || 'ATIVA');
      setDataAbertura(data.data_inicio_atividade || '');
      setCnae(data.cnae_fiscal_descricao || '');

      showToast('Dados preenchidos automaticamente com sucesso!', 'success');
    } catch (err) {
      showToast('API de CNPJ temporariamente offline. Insira os dados manualmente.', 'error');
      // Set mock fallback
      setRazaoSocial('Sothink Client Ltda');
      setNomeFantasia('Parceiro Comercial Sothink');
      setEndereco('Av. Paulista');
      setNumero('1000');
      setBairro('Bela Vista');
      setCidade('São Paulo');
      setEstado('SP');
      setCep('01310-100');
      setSituacao('ATIVA');
      setDataAbertura('2018-05-12');
      setCnae('6201-5/01 - Desenvolvimento de programas de computador');
    } finally {
      setIsLoadingCnpj(false);
    }
  };

  const handleAddResponsible = () => {
    if (!respNome) {
      showToast('Nome do responsável é obrigatório', 'error');
      return;
    }
    const newResp: Responsavel = {
      id: 'resp_' + Date.now(),
      nome: respNome,
      cargo: respCargo,
      email: respEmail,
      telefone: respTelefone,
      whatsapp: respWhatsapp,
      dataAniversario: respAniversario
    };
    setResponsaveis([...responsaveis, newResp]);
    // Clear temp inputs
    setRespNome('');
    setRespCargo('');
    setRespEmail('');
    setRespTelefone('');
    setRespWhatsapp('');
    setRespAniversario('');
    showToast('Contato responsável adicionado à lista.', 'success');
  };

  const handleRemoveResponsible = (id: string) => {
    setResponsaveis(responsaveis.filter(r => r.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const dados = {
      razao_social: razaoSocial,
      nome_fantasia: nomeFantasia,
      cnpj,
      inscricao_estadual: inscricaoEstadual,
      endereco,
      numero,
      bairro,
      cidade,
      estado,
      cep,
      telefone,
      whatsapp,
      email,
      site,
      instagram,
      facebook,
      username,
      password,
      permitir_acesso: permitirAcesso ? 1 : 0
    };

    try {

      if (editingClientId) {

        await editarCliente(editingClientId, dados);

        showToast("Empresa atualizada com sucesso!", "success");

      } else {

        await criarCliente(dados);

        showToast("Empresa cadastrada com sucesso!", "success");

      }

      await carregarClientes();
      resetForm();

    } catch (err) {

      console.error(err);
      showToast("Erro ao salvar empresa.", "error");

    }
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setClientFiles([...clientFiles, {
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        date: new Date().toLocaleDateString('pt-BR')
      }]);
      showToast('Arquivo enviado com sucesso!', 'success');
    }
  };

  const handleSaveConfig = () => {
    if (selectedClient) {
      const updated = {
        ...selectedClient,
        username,
        password,
        permitirAcesso
      };
      onUpdateClient(updated);
      setSelectedClient(updated);
      showToast('Configurações de acesso do cliente salvas!', 'success');
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4" id="crm-module-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Users className="text-amber-500" size={32} />
            <span>Cadastro de Clientes</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gerenciamento de empresas parceiras, contatos e credenciais da Sothink
          </p>
        </div>

        {!isAdding && (
          <button
            onClick={() => { resetForm(); setIsAdding(true); }}
            className="w-full md:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            id="add-client-btn"
          >
            <Plus size={20} />
            <span>Novo Cliente</span>
          </button>
        )}
      </div>

      {isAdding ? (
        /* REGISTER CLIENT FORM */
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm" method="POST" id="new-client-form">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="text-amber-500" size={22} />
              <span>{editingClientId ? 'Editar Cadastro da Empresa Cliente' : 'Dados Cadastrais da Empresa'}</span>
            </h3>
            <button
              type="button"
              onClick={() => { setIsAdding(false); resetForm(); }}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-white text-sm font-semibold p-2"
              id="cancel-add-client"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* CNPJ automatic lookup */}
            <div className="md:col-span-3 bg-amber-500/5 border border-amber-500/20 p-5 rounded-2xl flex flex-col md:flex-row items-end gap-4">
              <div className="flex-1 w-full">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">
                  CNPJ para Consulta *
                </label>
                <input
                  type="text"
                  name="cnpj"
                  required
                  placeholder="00.000.000/0000-00"
                  value={cnpj}
                  onChange={(e) => setCnpj(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  id="cnpj-lookup-input"
                />
              </div>
              <button
                type="button"
                onClick={handleConsultCNPJ}
                disabled={isLoadingCnpj}
                className="w-full md:w-auto bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-bold px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                id="consult-cnpj-btn"
              >
                {isLoadingCnpj ? (
                  <div className="h-4 w-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <SearchCode size={18} />
                )}
                <span>{isLoadingCnpj ? 'Consultando...' : 'Consultar CNPJ'}</span>
              </button>
            </div>

            {/* Basic Info */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Razão Social *</label>
              <input
                type="text"
                name="razao_social"
                required
                value={razaoSocial}
                onChange={(e) => setRazaoSocial(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Nome Fantasia *</label>
              <input
                type="text"
                name="nome_fantasia"
                required
                value={nomeFantasia}
                onChange={(e) => setNomeFantasia(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Inscrição Estadual</label>
              <input
                type="text"
                name="inscricao_estadual"
                value={inscricaoEstadual}
                onChange={(e) => setInscricaoEstadual(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            {/* Address fields */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Endereço</label>
              <input
                type="text"
                name="endereco"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Número</label>
                <input
                  type="text"
                  name="numero"
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Bairro</label>
                <input
                  type="text"
                  name="bairro"
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">CEP</label>
              <input
                type="text"
                name="cep"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Cidade</label>
              <input
                type="text"
                name="cidade"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Estado</label>
              <input
                type="text"
                name="estado"
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            {/* Contacts & Social */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Telefone</label>
              <input
                type="text"
                name="telefone"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">WhatsApp</label>
              <input
                type="text"
                name="whatsapp"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">E-mail Comercial</label>
              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Website</label>
              <input
                type="text"
                name="site"
                value={site}
                onChange={(e) => setSite(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Instagram (ex: @sothink)</label>
              <input
                type="text"
                name="instagram"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Facebook URL</label>
              <input
                type="text"
                name="facebook"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>
          </div>

          {/* DYNAMIC CONTACT RESPONSIBLES */}
          <div className="bg-slate-50 dark:bg-slate-950/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 mb-8">
            <h4 className="text-md font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Users size={18} className="text-amber-500" />
              <span>Contatos Responsáveis na Empresa</span>
            </h4>

            {responsaveis.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {responsaveis.map((resp) => (
                  <div key={resp.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{resp.nome}</p>
                      <p className="text-xs text-slate-500">{resp.cargo || 'Responsável'}</p>
                      <div className="flex gap-2 mt-1.5 text-xs text-slate-400">
                        {resp.email && <span>{resp.email}</span>}
                        {resp.whatsapp && <span>• {resp.whatsapp}</span>}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveResponsible(resp.id)}
                      className="text-red-500 hover:text-red-700 p-1.5"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Nenhum responsável adicionado a esta empresa ainda.</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <input
                type="text"
                placeholder="Nome do contato"
                value={respNome}
                onChange={(e) => setRespNome(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white bg-transparent"
              />
              <input
                type="text"
                placeholder="Cargo (ex: Diretor de Marketing)"
                value={respCargo}
                onChange={(e) => setRespCargo(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white bg-transparent"
              />
              <input
                type="email"
                placeholder="E-mail"
                value={respEmail}
                onChange={(e) => setRespEmail(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white bg-transparent"
              />
              <input
                type="text"
                placeholder="Telefone"
                value={respTelefone}
                onChange={(e) => setRespTelefone(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white bg-transparent"
              />
              <input
                type="text"
                placeholder="WhatsApp"
                value={respWhatsapp}
                onChange={(e) => setRespWhatsapp(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white bg-transparent"
              />
              <input
                type="date"
                placeholder="Aniversário"
                value={respAniversario}
                onChange={(e) => setRespAniversario(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-white bg-transparent"
              />
              <div className="sm:col-span-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleAddResponsible}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all"
                >
                  + Adicionar Contato à Lista
                </button>
              </div>
            </div>
          </div>

          {/* ACCESS CONFIGS */}
          <div className="bg-slate-50 dark:bg-slate-950/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 mb-8">
            <h4 className="text-md font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Key size={18} className="text-amber-500" />
              <span>Configuração de Acesso do Cliente</span>
            </h4>
            <div className="flex items-center gap-3 mb-4">
              <input
                type="checkbox"
                name="permitir_acesso_cliente"
                id="allow-access-check"
                checked={permitirAcesso}
                onChange={(e) => setPermitirAcesso(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-amber-500 focus:ring-amber-500"
              />
              <label htmlFor="allow-access-check" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Permitir acesso do cliente a este portal
              </label>
            </div>
            {permitirAcesso && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Login do Cliente</label>
                  <input
                    type="text"
                    name="cliente_username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ex: sothink_parceiro"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Senha do Cliente</label>
                  <input
                    type="password"
                    name="cliente_password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Sua senha forte"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:outline-hidden"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-6">
            <button
              type="button"
              onClick={() => { setIsAdding(false); resetForm(); }}
              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-6 py-3 rounded-xl text-sm"
            >
              Voltar
            </button>
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-8 py-3 rounded-xl shadow-md transition-all cursor-pointer"
              id="submit-new-client-btn"
            >
              {editingClientId ? 'Salvar Alterações da Empresa' : 'Salvar Empresa Cliente'}
            </button>
          </div>
        </form>
      ) : (
        /* CLIENT LIST & SPLIT SCREEN SIDEBAR */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* CLIENT LIST COLUMN */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Empresas Parceiras Cadastradas</h3>

            {clientes?.length === 0 ? (
              <div className="text-center py-16">
                <div className="h-14 w-14 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 size={28} />
                </div>
                <h4 className="text-md font-semibold text-slate-700 dark:text-slate-300">Nenhum cliente cadastrado</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Adicione novos clientes para gerenciar atas de reunião, jobs em formato Kanban e credenciais de acesso.</p>
                <button
                  onClick={() => setIsAdding(true)}
                  className="mt-6 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 text-xs font-bold px-4 py-2 rounded-lg"
                >
                  Cadastrar Primeiro Cliente
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {clientes?.map((cli) => (
                  <button
                    key={cli.id}
                    onClick={() => { setSelectedClient(cli); setSidebarTab('info'); }}
                    className={`w-full text-left p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer ${selectedClient?.id === cli.id
                      ? 'border-amber-500 bg-amber-500/5'
                      : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50'
                      }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Building2 size={16} className="text-amber-500" />
                        <span className="font-bold text-slate-900 dark:text-white">{cli.nome_fantasia}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{cli.razao_social}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-slate-500">
                        <span>CNPJ: {cli.cnpj}</span>
                        {cli.cidade && <span>• {cli.cidade}/{cli.estado}</span>}
                        {/* <span>• {cli.responsaveis.length} contatos</span> */}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {cli.permitir_acesso && (
                        <span className="bg-green-500/10 text-green-500 text-[10px] font-bold px-2.5 py-1 rounded-full border border-green-500/20">
                          Acesso Ativo
                        </span>
                      )}
                      <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                        →
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ACTIVE SIDEBAR PANEL */}
          <div className="lg:col-span-1">
            {selectedClient ? (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col" id="crm-sidebar-panel">
                {/* Panel Header */}
                <div className="p-6 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-amber-500 tracking-widest uppercase">Empresa Selecionada</span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">{selectedClient?.nomeFantasia}</h3>
                  </div>
                  <button
                    onClick={() => setSelectedClient(null)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {/* Panel Navigation Menu */}
                <div className="flex border-b border-slate-100 dark:border-slate-800 text-xs overflow-x-auto shrink-0 bg-slate-50/50 dark:bg-slate-950/20">
                  <button
                    onClick={() => setSidebarTab('info')}
                    className={`px-4 py-3 font-semibold border-b-2 whitespace-nowrap ${sidebarTab === 'info' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500'
                      }`}
                  >
                    Ficha
                  </button>
                  <button
                    onClick={() => setSidebarTab('atas')}
                    className={`px-4 py-3 font-semibold border-b-2 whitespace-nowrap ${sidebarTab === 'atas' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500'
                      }`}
                  >
                    Atas
                  </button>
                  <button
                    onClick={() => setSidebarTab('jobs')}
                    className={`px-4 py-3 font-semibold border-b-2 whitespace-nowrap ${sidebarTab === 'jobs' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500'
                      }`}
                  >
                    Jobs
                  </button>
                  <button
                    onClick={() => setSidebarTab('arquivos')}
                    className={`px-4 py-3 font-semibold border-b-2 whitespace-nowrap ${sidebarTab === 'arquivos' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500'
                      }`}
                  >
                    Arquivos
                  </button>
                  <button
                    onClick={() => setSidebarTab('historico')}
                    className={`px-4 py-3 font-semibold border-b-2 whitespace-nowrap ${sidebarTab === 'historico' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500'
                      }`}
                  >
                    Histórico
                  </button>
                  <button
                    onClick={() => setSidebarTab('config')}
                    className={`px-4 py-3 font-semibold border-b-2 whitespace-nowrap ${sidebarTab === 'config' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500'
                      }`}
                  >
                    Acesso
                  </button>
                </div>

                {/* Panel Content Area */}
                <div className="p-6 overflow-y-auto max-h-[450px]">
                  {/* TAB 1: Company Info */}
                  {sidebarTab === 'info' && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Informações de Contato</h4>
                        <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                          {selectedClient?.email && <div className="flex items-center gap-2"><Mail size={14} className="text-slate-400" /> <span>{selectedClient?.email}</span></div>}
                          {selectedClient?.whatsapp && <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400" /> <span>{selectedClient?.whatsapp} (WhatsApp)</span></div>}
                          {selectedClient?.site && <div className="flex items-center gap-2"><ExternalLink size={14} className="text-slate-400" /> <a href={`https://${selectedClient?.site}`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">{selectedClient?.site}</a></div>}
                        </div>
                      </div>

                      {selectedClient?.endereco && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Localização</h4>
                          <p className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                            <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />
                            <span>
                              {selectedClient?.endereco}, {selectedClient?.numero}<br />
                              {selectedClient?.bairro} - {selectedClient?.cidade}/{selectedClient?.estado}<br />
                              CEP: {selectedClient?.cep}
                            </span>
                          </p>
                        </div>
                      )}

                      <div>
                        {/* <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Responsáveis cadastrados ({selectedClient?.responsaveis.length})</h4>
                        <div className="space-y-3">
                          {selectedClient?.responsaveis.map((resp) => (
                            <div key={resp.id} className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                              <p className="text-xs font-bold text-slate-900 dark:text-white">{resp.nome}</p>
                              <p className="text-[10px] text-amber-500 mt-0.5">{resp.cargo || 'Responsável'}</p>
                              <div className="flex gap-2 mt-2 text-[10px] text-slate-400">
                                {resp.email && <span>{resp.email}</span>}
                                {resp.telefone && <span>• {resp.telefone}</span>}
                              </div>
                            </div>
                          ))}
                        </div> */}
                      </div>

                      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={() => {
                            setEditingClientId(selectedClient?.id);
                            setRazaoSocial(selectedClient?.razao_social);
                            setNomeFantasia(selectedClient?.nome_fantasia);
                            setCnpj(selectedClient?.cnpj);
                            setInscricaoEstadual(selectedClient?.inscricao_estadual || '');
                            setEndereco(selectedClient?.endereco || '');
                            setNumero(selectedClient?.numero || '');
                            setBairro(selectedClient?.bairro || '');
                            setCidade(selectedClient?.cidade || '');
                            setEstado(selectedClient?.estado || '');
                            setCep(selectedClient?.cep || '');
                            setTelefone(selectedClient?.telefone || '');
                            setWhatsapp(selectedClient?.whatsapp || '');
                            setEmail(selectedClient?.email || '');
                            setSite(selectedClient?.site || '');
                            setInstagram(selectedClient?.instagram || '');
                            setFacebook(selectedClient?.facebook || '');
                            setUsername(selectedClient?.username || '');
                            setPassword(selectedClient?.password || '');
                            setPermitirAcesso(selectedClient?.permitir_acesso || false);
                            setIsAdding(true);
                          }}
                          className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2.5 rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
                        >
                          Editar Ficha do Cliente
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: Atas de Reunião */}
                  {sidebarTab === 'atas' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Atas deste Cliente</h4>
                      {atas.filter(a => a.clientId === selectedClient?.id).length === 0 ? (
                        <p className="text-xs text-slate-500">Nenhuma ata cadastrada para esta empresa parceira.</p>
                      ) : (
                        atas.filter(a => a.clientId === selectedClient?.id).map(ata => (
                          <div key={ata.id} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">{ata.data} - {ata.hora}</span>
                              <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full">{ata.tipo}</span>
                            </div>
                            <p className="text-xs text-slate-500 italic mt-1 font-semibold">Responsável: {ata.responsavel}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">{ata.objetivo}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* TAB 3: Jobs Kanban */}
                  {sidebarTab === 'jobs' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jobs cadastrados</h4>
                      {jobs.filter(j => j.clientId === selectedClient?.id).length === 0 ? (
                        <p className="text-xs text-slate-500">Nenhum job em andamento.</p>
                      ) : (
                        jobs.filter(j => j.clientId === selectedClient?.id).map(job => (
                          <div key={job.id} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">{job.titulo}</span>
                              <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-full font-bold">{job.status}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-2">Prazo de entrega: {job.dataEntrega || 'A definir'}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* TAB 4: Arquivos */}
                  {sidebarTab === 'arquivos' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Arquivos do Cliente</h4>
                        <label className="text-[11px] font-bold text-amber-500 hover:underline cursor-pointer">
                          + Enviar
                          <input type="file" className="hidden" onChange={handleUploadFile} />
                        </label>
                      </div>

                      <div className="space-y-2">
                        {clientFiles.map((file, idx) => (
                          <div key={idx} className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2 overflow-hidden">
                              <FolderOpen size={16} className="text-amber-500 shrink-0" />
                              <span className="truncate text-slate-800 dark:text-slate-200 font-medium">{file.name}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 whitespace-nowrap">{file.size}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: Histórico */}
                  {sidebarTab === 'historico' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Timeline</h4>
                      <div className="relative pl-4 border-l-2 border-slate-100 dark:border-slate-800 space-y-4 text-xs">
                        <div>
                          <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-green-500"></div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">Cliente cadastrado no sistema</p>
                          <span className="text-[10px] text-slate-400">Ontem às 10:14</span>
                        </div>
                        <div>
                          <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-blue-500"></div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">CNPJ validado via Receita Federal</p>
                          <span className="text-[10px] text-slate-400">Ontem às 10:15</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 6: Configurações de Acesso */}
                  {sidebarTab === 'config' && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Editar Credenciais de Acesso</h4>

                      <div className="flex items-center gap-2 mb-3">
                        <input
                          type="checkbox"
                          id="edit-allow-access"
                          checked={permitirAcesso}
                          onChange={(e) => setPermitirAcesso(e.target.checked)}
                          className="h-4 w-4 rounded text-amber-500 focus:ring-amber-500"
                        />
                        <label htmlFor="edit-allow-access" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          Habilitar acesso do cliente ao painel
                        </label>
                      </div>

                      {permitirAcesso && (
                        <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Login do Cliente</label>
                            <input
                              type="text"
                              value={username}
                              onChange={(e) => setUsername(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nova Senha</label>
                            <input
                              type="password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                            />
                          </div>
                        </div>
                      )}

                      <div className="pt-3">
                        <button
                          onClick={handleSaveConfig}
                          className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2 rounded-xl text-xs"
                        >
                          Salvar Acesso do Cliente
                        </button>
                      </div>

                      <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Excluir esta empresa parceira do Sothink?')) {
                              onDeleteClient(selectedClient?.id);
                              setSelectedClient(null);
                              showToast('Cliente removido permanentemente.', 'success');
                            }
                          }}
                          className="w-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-semibold py-2 rounded-xl text-xs transition-colors"
                        >
                          Deletar Cliente Permanente
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-600">
                <Users size={32} className="mx-auto mb-3 opacity-60" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Nenhum cliente selecionado</h4>
                <p className="text-xs mt-1">Selecione um cliente ao lado para visualizar a ficha de informações, atas, arquivos e jobs.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
