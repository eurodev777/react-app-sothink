import React, { useState } from 'react';
import { 
  FileText, Plus, Calendar, Clock, MapPin, Users, Target, CheckCircle2, AlertCircle, FileUp, 
  Trash2, Search, ArrowRight, UserPlus, FileSignature 
} from 'lucide-react';
import { Client, AtaReuniao, ActionItem } from '../types';

interface AtasModuleProps {
  atas: AtaReuniao[];
  clients: Client[];
  onAddAta: (ata: AtaReuniao) => void;
  onUpdateAta?: (ata: AtaReuniao) => void;
  onDeleteAta: (id: string) => void;
  showToast: (message: string, type: 'success' | 'error') => void;
  preSelectedClientId?: string;
}

export default function AtasModule({ 
  atas, 
  clients, 
  onAddAta, 
  onUpdateAta,
  onDeleteAta, 
  showToast,
  preSelectedClientId 
}: AtasModuleProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingAtaId, setEditingAtaId] = useState<string | null>(null);
  const [filterClient, setFilterClient] = useState('');
  const [selectedAtaDetail, setSelectedAtaDetail] = useState<AtaReuniao | null>(null);

  // Form states
  const [clientId, setClientId] = useState(preSelectedClientId || '');
  const [data, setData] = useState(new Date().toISOString().substring(0, 10));
  const [hora, setHora] = useState('10:00');
  const [local, setLocal] = useState('');
  const [tipo, setTipo] = useState<'Presencial' | 'Online' | 'Híbrida'>('Online');
  const [responsavel, setResponsavel] = useState('');
  const [participantesInternos, setParticipantesInternos] = useState<string[]>([]);
  const [participantesExternos, setParticipantesExternos] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [assuntosDiscutidos, setAssuntosDiscutidos] = useState('');
  const [decisoesTomadas, setDecisoesTomadas] = useState('');
  const [pendencias, setPendencias] = useState('');
  const [proximosPassos, setProximosPassos] = useState('');
  const [observacoes, setObservacoes] = useState('');
  
  // Dynamic immediate actions
  const [acoes, setAcoes] = useState<ActionItem[]>([]);
  const [actionTarefa, setActionTarefa] = useState('');
  const [actionResponsavel, setActionResponsavel] = useState('');
  const [actionPrazo, setActionPrazo] = useState('');

  // Attachments
  const [attachments, setAttachments] = useState<string[]>([]);

  // Find responsibles of selected client
  const activeClient = clients.find(c => c.id === clientId);
  const clientResponsibles = activeClient ? activeClient.responsaveis : [];

  const handleAddAction = () => {
    if (!actionTarefa) {
      showToast('Descreva a tarefa da ação', 'error');
      return;
    }
    const newAction: ActionItem = {
      id: 'act_' + Date.now(),
      tarefa: actionTarefa,
      responsavel: actionResponsavel || 'A definir',
      prazo: actionPrazo || new Date().toISOString().substring(0, 10),
      status: 'Pendente'
    };
    setAcoes([...acoes, newAction]);
    setActionTarefa('');
    setActionResponsavel('');
    setActionPrazo('');
    showToast('Ação imediata adicionada à ata.', 'success');
  };

  const handleRemoveAction = (id: string) => {
    setAcoes(acoes.filter(a => a.id !== id));
  };

  const handleToggleParticipant = (respId: string) => {
    if (participantesInternos.includes(respId)) {
      setParticipantesInternos(participantesInternos.filter(id => id !== respId));
    } else {
      setParticipantesInternos([...participantesInternos, respId]);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const names = Array.from(e.target.files).map((file: File) => file.name);
      setAttachments([...attachments, ...names]);
      showToast(`${names.length} anexo(s) adicionado(s) à ata!`, 'success');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientId || !responsavel || !objetivo) {
      showToast('Preencha o cliente, o responsável e o objetivo da reunião', 'error');
      return;
    }

    const savedAta: AtaReuniao = {
      id: editingAtaId || 'ata_' + Date.now(),
      clientId,
      clientNome: activeClient?.nomeFantasia || 'Cliente Sothink',
      data,
      hora,
      local,
      tipo,
      responsavel,
      participantesInternos,
      participantesExternos,
      objetivo,
      assuntosDiscutidos,
      decisoesTomadas,
      pendencias,
      proximosPassos,
      observacoes,
      acoes,
      anexos: attachments
    };

    if (editingAtaId && onUpdateAta) {
      onUpdateAta(savedAta);
      setSelectedAtaDetail(savedAta);
      showToast('Ata de reunião editada com sucesso!', 'success');
    } else {
      onAddAta(savedAta);
      showToast('Ata de reunião registrada com sucesso!', 'success');
    }

    setIsAdding(false);
    setEditingAtaId(null);

    // Reset Form
    setClientId('');
    setData(new Date().toISOString().substring(0, 10));
    setHora('10:00');
    setLocal('');
    setTipo('Online');
    setResponsavel('');
    setParticipantesInternos([]);
    setParticipantesExternos('');
    setObjetivo('');
    setAssuntosDiscutidos('');
    setDecisoesTomadas('');
    setPendencias('');
    setProximosPassos('');
    setObservacoes('');
    setAcoes([]);
    setAttachments([]);
  };

  const filteredAtas = filterClient 
    ? atas.filter(a => a.clientId === filterClient)
    : atas;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4" id="atas-module-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <FileText className="text-amber-500" size={32} />
            <span>Atas de Reunião</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Registro formal de decisões, participantes, prazos e ações imediatas tomadas em reuniões
          </p>
        </div>

        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full md:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            id="new-ata-btn"
          >
            <Plus size={20} />
            <span>Criar Ata de Reunião</span>
          </button>
        )}
      </div>

       {isAdding ? (
        /* CREATE MEETING MINUTE FORM */
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm" id="new-ata-form">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileSignature className="text-amber-500" size={22} />
              <span>{editingAtaId ? 'Editar Ata de Reunião Sothink' : 'Nova Ata de Reunião Comercial'}</span>
            </h3>
            <button
              type="button"
              onClick={() => { setIsAdding(false); setEditingAtaId(null); }}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-white text-sm font-semibold p-2"
              id="cancel-add-ata"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Client selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Empresa Cliente *</label>
              <select
                name="cliente_id"
                required
                value={clientId}
                onChange={(e) => { setClientId(e.target.value); setParticipantesInternos([]); }}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              >
                <option value="" className="text-slate-500">Selecione o Cliente</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id} className="text-slate-900">{c.nomeFantasia}</option>
                ))}
              </select>
            </div>

            {/* Date & Time */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Data da Reunião *</label>
              <input
                type="date"
                name="data_reuniao"
                required
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Hora da Reunião *</label>
              <input
                type="time"
                name="hora_reuniao"
                required
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            {/* Location & Type */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Local da Reunião</label>
              <input
                type="text"
                name="local_reuniao"
                placeholder="Ex: Google Meet, Escritório Sothink"
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Tipo de Reunião</label>
              <select
                name="tipo_reuniao"
                value={tipo}
                onChange={(e) => setTipo(e.target.value as any)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              >
                <option value="Online">Online</option>
                <option value="Presencial">Presencial</option>
                <option value="Híbrida">Híbrida</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Responsável pela Reunião (Sothink) *</label>
              <input
                type="text"
                name="responsavel"
                required
                placeholder="Nome do Assessor Sothink"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>
          </div>

          {/* PARTICIPANTS LIST */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Participantes do Cliente</h4>
              {clientId === '' ? (
                <p className="text-xs text-slate-400">Selecione uma empresa parceira para listar os contatos responsáveis.</p>
              ) : clientResponsibles.length === 0 ? (
                <p className="text-xs text-slate-400">Esta empresa não possui contatos cadastrados. Vá ao CRM para adicionar.</p>
              ) : (
                <div className="space-y-2">
                  {clientResponsibles.map(resp => (
                    <label key={resp.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white dark:hover:bg-slate-900 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={participantesInternos.includes(resp.id)}
                        onChange={() => handleToggleParticipant(resp.id)}
                        className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-amber-500 focus:ring-amber-500"
                      />
                      <span className="font-semibold text-slate-900 dark:text-white">{resp.nome}</span>
                      <span className="text-slate-400 font-mono">({resp.cargo || 'Contato'})</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Participantes Externos / Convidados</h4>
                <textarea
                  name="participantes_externos"
                  placeholder="Nome, e-mail e cargo de convidados que participaram da reunião (um por linha)"
                  value={participantesExternos}
                  onChange={(e) => setParticipantesExternos(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-hidden resize-none"
                />
              </div>
            </div>
          </div>

          {/* MEETING TEXT AREAS */}
          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Objetivo da Reunião *</label>
              <input
                type="text"
                name="objetivo"
                required
                placeholder="Ex: Alinhamento de briefing para a campanha de Black Friday"
                value={objetivo}
                onChange={(e) => setObjetivo(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Assuntos Discutidos</label>
                <textarea
                  name="assuntos_discutidos"
                  placeholder="Quais tópicos foram debatidos nesta reunião?"
                  value={assuntosDiscutidos}
                  onChange={(e) => setAssuntosDiscutidos(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Decisões Tomadas</label>
                <textarea
                  name="decisoes_tomadas"
                  placeholder="Quais acordos e decisões finais foram formalizados?"
                  value={decisoesTomadas}
                  onChange={(e) => setDecisoesTomadas(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Pendências</label>
                <textarea
                  name="pendencias"
                  placeholder="Existem dúvidas ou pontos que dependem de aprovação futura?"
                  value={pendencias}
                  onChange={(e) => setPendencias(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Próximos Passos & Observações</label>
                <textarea
                  name="proximos_passos"
                  placeholder="Próximas etapas de produção e comentários gerais da agência Sothink"
                  value={proximosPassos}
                  onChange={(e) => setProximosPassos(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* ACTIONS CHECKLIST TABLE */}
          <div className="bg-slate-50 dark:bg-slate-950/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 mb-8">
            <h4 className="text-md font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <CheckCircle2 size={18} className="text-amber-500" />
              <span>Ações Imediatas (Plano de Trabalho / Checklist)</span>
            </h4>

            {acoes.length > 0 ? (
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-900 text-slate-500 uppercase font-bold text-[10px]">
                      <th className="p-3 rounded-l-lg">Tarefa</th>
                      <th className="p-3">Responsável</th>
                      <th className="p-3">Prazo</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 rounded-r-lg text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {acoes.map(act => (
                      <tr key={act.id} className="hover:bg-white dark:hover:bg-slate-900/50">
                        <td className="p-3 font-semibold text-slate-900 dark:text-white">{act.tarefa}</td>
                        <td className="p-3">{act.responsavel}</td>
                        <td className="p-3 font-mono">{act.prazo}</td>
                        <td className="p-3">
                          <span className="bg-amber-500/10 text-amber-500 font-bold px-2 py-0.5 rounded text-[10px]">
                            {act.status}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveAction(act.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Nenhuma ação imediata atrelada a esta ata de reunião.</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  placeholder="Descrição da Tarefa (ex: Aprovação do layout do banner)"
                  value={actionTarefa}
                  onChange={(e) => setActionTarefa(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white bg-transparent"
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Nome do Responsável"
                  value={actionResponsavel}
                  onChange={(e) => setActionResponsavel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white bg-transparent"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={actionPrazo}
                  onChange={(e) => setActionPrazo(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-white bg-transparent"
                />
                <button
                  type="button"
                  onClick={handleAddAction}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 px-4 rounded-lg text-xs font-bold whitespace-nowrap"
                >
                  + Adicionar Ação
                </button>
              </div>
            </div>
          </div>

          {/* ATTACHMENTS */}
          <div className="bg-slate-50 dark:bg-slate-950/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 mb-8">
            <h4 className="text-md font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <FileUp size={18} className="text-amber-500" />
              <span>Anexos da Reunião</span>
            </h4>
            
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {attachments.map((file, idx) => (
                  <div key={idx} className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs">
                    <FileText size={14} className="text-amber-500" />
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{file}</span>
                    <button
                      type="button"
                      onClick={() => setAttachments(attachments.filter(a => a !== file))}
                      className="text-red-500 font-bold ml-1"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 bg-white dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900/70 transition-all cursor-pointer text-center">
              <FileUp size={24} className="text-slate-400 mb-2" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Arraste ou clique para anexar arquivos</span>
              <span className="text-[10px] text-slate-400 mt-1">Imagens de briefings, PDFs, planilhas ou documentos</span>
              <input type="file" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-6">
            <button
              type="button"
              onClick={() => { setIsAdding(false); setEditingAtaId(null); }}
              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-6 py-3 rounded-xl text-sm"
            >
              Voltar
            </button>
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-8 py-3 rounded-xl shadow-md transition-all"
              id="submit-new-ata-btn"
            >
              Gravar Ata de Reunião
            </button>
          </div>
        </form>
      ) : (
        /* MEETING MINUTES LIST & DETAIL VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LIST COLUMN */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            {/* Filter */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Relatório de Atas</h3>
              
              <div className="w-full sm:w-auto flex items-center gap-2">
                <Search size={16} className="text-slate-400" />
                <select
                  value={filterClient}
                  onChange={(e) => setFilterClient(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                  id="filter-client-select"
                >
                  <option value="">Filtrar por Cliente (Todos)</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.nomeFantasia}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredAtas.length === 0 ? (
              <div className="text-center py-16">
                <FileText size={40} className="text-slate-300 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nenhuma ata registrada</h4>
                <p className="text-xs text-slate-500 mt-1">Crie reuniões formais para registrar conversas e acordos comerciais.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAtas.map(ata => (
                  <button
                    key={ata.id}
                    onClick={() => setSelectedAtaDetail(ata)}
                    className="w-full text-left py-4 px-3 hover:bg-slate-50 dark:hover:bg-slate-900/40 rounded-xl transition-colors flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-amber-500">{ata.clientNome}</span>
                        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-mono">{ata.data}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">{ata.objetivo}</h4>
                      <p className="text-xs text-slate-400 mt-1 truncate">Responsável: {ata.responsavel} • Tipo: {ata.tipo}</p>
                    </div>

                    <div className="shrink-0 flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                        {ata.acoes.length} ações
                      </span>
                      <ArrowRight size={16} className="text-slate-400" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* DETAIL VIEW COLUMN */}
          <div className="lg:col-span-1">
            {selectedAtaDetail ? (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm max-h-[580px] overflow-y-auto" id="ata-detail-panel">
                <div className="flex justify-between items-start pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">{selectedAtaDetail.clientNome}</span>
                    <h3 className="text-md font-bold text-slate-900 dark:text-white mt-1">Ata de Reunião</h3>
                  </div>
                  <button
                    onClick={() => setSelectedAtaDetail(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-5 text-xs text-slate-600 dark:text-slate-300">
                  {/* Basic information */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Data / Hora</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{selectedAtaDetail.data} às {selectedAtaDetail.hora}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Tipo / Formato</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{selectedAtaDetail.tipo}</span>
                    </div>
                    {selectedAtaDetail.local && (
                      <div className="col-span-2 mt-1">
                        <span className="block text-[9px] text-slate-400 uppercase font-bold">Local</span>
                        <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                          <MapPin size={10} /> {selectedAtaDetail.local}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-bold mb-1">Responsável Sothink</span>
                    <p className="font-semibold text-slate-900 dark:text-white">{selectedAtaDetail.responsavel}</p>
                  </div>

                  {/* Objective */}
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-bold mb-1">Objetivo Geral</span>
                    <p className="font-semibold text-slate-900 dark:text-white leading-relaxed">{selectedAtaDetail.objetivo}</p>
                  </div>

                  {/* Content sections */}
                  {selectedAtaDetail.assuntosDiscutidos && (
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold mb-1">Assuntos Discutidos</span>
                      <p className="bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 whitespace-pre-line text-slate-700 dark:text-slate-300">
                        {selectedAtaDetail.assuntosDiscutidos}
                      </p>
                    </div>
                  )}

                  {selectedAtaDetail.decisoesTomadas && (
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold mb-1">Decisões Tomadas</span>
                      <p className="bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 whitespace-pre-line text-slate-700 dark:text-slate-300">
                        {selectedAtaDetail.decisoesTomadas}
                      </p>
                    </div>
                  )}

                  {selectedAtaDetail.pendencias && (
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold mb-1">Pendências</span>
                      <p className="bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 whitespace-pre-line text-slate-700 dark:text-slate-300">
                        {selectedAtaDetail.pendencias}
                      </p>
                    </div>
                  )}

                  {/* Actions checklist */}
                  {selectedAtaDetail.acoes.length > 0 && (
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold mb-2">Checklist de Ações</span>
                      <div className="space-y-1.5">
                        {selectedAtaDetail.acoes.map(act => (
                          <div key={act.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 text-[11px]">
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">{act.tarefa}</p>
                              <p className="text-slate-400 text-[9px]">Resp: {act.responsavel} • Prazo: {act.prazo}</p>
                            </div>
                            <span className="bg-amber-500/10 text-amber-500 font-bold px-1.5 py-0.5 rounded text-[9px]">
                              {act.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Attachments */}
                  {selectedAtaDetail.anexos && selectedAtaDetail.anexos.length > 0 && (
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold mb-1.5">Anexos ({selectedAtaDetail.anexos.length})</span>
                      <div className="space-y-1">
                        {selectedAtaDetail.anexos.map((file, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-[11px] text-blue-500 hover:underline cursor-pointer">
                            <FileText size={12} />
                            <span>{file}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <button
                      onClick={() => {
                        setEditingAtaId(selectedAtaDetail.id);
                        setClientId(selectedAtaDetail.clientId);
                        setData(selectedAtaDetail.data);
                        setHora(selectedAtaDetail.hora);
                        setLocal(selectedAtaDetail.local || '');
                        setTipo(selectedAtaDetail.tipo);
                        setResponsavel(selectedAtaDetail.responsavel);
                        setParticipantesInternos(selectedAtaDetail.participantesInternos || []);
                        setParticipantesExternos(selectedAtaDetail.participantesExternos || '');
                        setObjetivo(selectedAtaDetail.objetivo);
                        setAssuntosDiscutidos(selectedAtaDetail.assuntosDiscutidos || '');
                        setDecisoesTomadas(selectedAtaDetail.decisoesTomadas || '');
                        setPendencias(selectedAtaDetail.pendencias || '');
                        setProximosPassos(selectedAtaDetail.proximosPassos || '');
                        setObservacoes(selectedAtaDetail.observacoes || '');
                        setAcoes(selectedAtaDetail.acoes || []);
                        setAttachments(selectedAtaDetail.anexos || []);
                        setIsAdding(true);
                      }}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2.5 rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
                    >
                      Editar Ata de Reunião
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm('Excluir esta ata permanentemente?')) {
                          onDeleteAta(selectedAtaDetail.id);
                          setSelectedAtaDetail(null);
                          showToast('Ata removida com sucesso.', 'success');
                        }
                      }}
                      className="w-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-semibold py-2 rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      Excluir Ata de Reunião
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-600">
                <FileText size={32} className="mx-auto mb-3 opacity-60" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Nenhuma ata selecionada</h4>
                <p className="text-xs mt-1">Escolha uma ata da lista para visualizar a transcrição, pendências e checklist de tarefas.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
