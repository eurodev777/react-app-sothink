import React, { useState } from 'react';
import { 
  ClipboardList, Plus, Calendar, Tag, CheckSquare, MessageSquare, History, FileText, 
  Trash2, User, Key, AlertCircle, AlertTriangle, ArrowRight, ArrowLeftRight, Check, Eye 
} from 'lucide-react';
import { Client, Job, JobStatus, JobPriority, ChecklistItem, Comment, HistoryLog } from '../types';

interface JobsModuleProps {
  jobs: Job[];
  clients: Client[];
  onAddJob: (job: Job) => void;
  onUpdateJob: (job: Job) => void;
  onDeleteJob: (id: string) => void;
  showToast: (message: string, type: 'success' | 'error') => void;
}

export default function JobsModule({ 
  jobs, 
  clients, 
  onAddJob, 
  onUpdateJob, 
  onDeleteJob, 
  showToast 
}: JobsModuleProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Form states
  const [clientId, setClientId] = useState('');
  const [titulo, setTitulo] = useState('');
  const [briefing, setBriefing] = useState('');
  const [descricao, setDescricao] = useState('');
  const [prioridade, setPrioridade] = useState<JobPriority>('Média');
  const [status, setStatus] = useState<JobStatus>('Backlog');
  const [dataEntrega, setDataEntrega] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [selectedEtiquetas, setSelectedEtiquetas] = useState<string[]>([]);
  const [permitirAcessoCliente, setPermitirAcessoCliente] = useState(false);
  const [clienteUsername, setClienteUsername] = useState('');
  const [clientePassword, setClientePassword] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const names = Array.from(e.target.files).map((file: File) => file.name);
      setAttachments([...attachments, ...names]);
      showToast(`${names.length} anexo(s) adicionado(s) ao job!`, 'success');
    }
  };

  // Checklist temp
  const [tempChecklistTexto, setTempChecklistTexto] = useState('');
  // Comment temp
  const [tempCommentTexto, setTempCommentTexto] = useState('');

  const columns: { label: string; status: JobStatus; color: string }[] = [
    { label: 'Backlog', status: 'Backlog', color: 'bg-slate-100 dark:bg-slate-900 border-t-slate-400' },
    { label: 'A Fazer', status: 'A Fazer', color: 'bg-slate-100 dark:bg-slate-900 border-t-blue-500' },
    { label: 'Em Andamento', status: 'Em andamento', color: 'bg-slate-100 dark:bg-slate-900 border-t-amber-500' },
    { label: 'Aguardando Cliente', status: 'Aguardando Cliente', color: 'bg-slate-100 dark:bg-slate-900 border-t-purple-500' },
    { label: 'Revisão', status: 'Revisão', color: 'bg-slate-100 dark:bg-slate-900 border-t-rose-500' },
    { label: 'Concluído', status: 'Concluído', color: 'bg-slate-100 dark:bg-slate-900 border-t-emerald-500' },
  ];

  const availableEtiquetas = ['Design', 'Copywriting', 'Social Media', 'Tráfego', 'Desenvolvimento', 'Vídeo', 'Estratégia'];

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, jobId: string) => {
    e.dataTransfer.setData('text/plain', jobId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStatus: JobStatus) => {
    e.preventDefault();
    const jobId = e.dataTransfer.getData('text/plain');
    const jobToUpdate = jobs.find(j => j.id === jobId);
    
    if (jobToUpdate && jobToUpdate.status !== targetStatus) {
      const updatedJob: Job = {
        ...jobToUpdate,
        status: targetStatus,
        historico: [
          {
            id: 'log_' + Date.now(),
            texto: `Fase alterada de "${jobToUpdate.status}" para "${targetStatus}" via arrastar e soltar.`,
            dataHora: new Date().toLocaleString('pt-BR')
          },
          ...jobToUpdate.historico
        ]
      };
      onUpdateJob(updatedJob);
      showToast(`Job "${jobToUpdate.titulo}" movido para ${targetStatus}!`, 'success');
    }
  };

  const handleToggleEtiqueta = (etiqueta: string) => {
    if (selectedEtiquetas.includes(etiqueta)) {
      setSelectedEtiquetas(selectedEtiquetas.filter(e => e !== etiqueta));
    } else {
      setSelectedEtiquetas([...selectedEtiquetas, etiqueta]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientId || !titulo || !responsavel) {
      showToast('Preencha a empresa, o título do job e o responsável', 'error');
      return;
    }

    const selectedClient = clients.find(c => c.id === clientId);

    if (editingJobId) {
      const existingJob = jobs.find(j => j.id === editingJobId);
      const updatedJob: Job = {
        id: editingJobId,
        clientId,
        clientNome: selectedClient?.nomeFantasia || 'Cliente',
        titulo,
        briefing,
        descricao,
        prioridade,
        status,
        dataCriacao: existingJob?.dataCriacao || new Date().toLocaleDateString('pt-BR'),
        dataEntrega,
        responsavel,
        etiquetas: selectedEtiquetas,
        checklist: existingJob?.checklist || [],
        comentarios: existingJob?.comentarios || [],
        historico: [
          {
            id: 'log_' + Date.now(),
            texto: 'Job editado e atualizado.',
            dataHora: new Date().toLocaleString('pt-BR')
          },
          ...(existingJob?.historico || [])
        ],
        anexos: attachments,
        permitirAcessoCliente,
        clienteUsername: clienteUsername || existingJob?.clienteUsername || '',
        clientePassword: clientePassword || existingJob?.clientePassword || 'senha123'
      };

      onUpdateJob(updatedJob);
      if (selectedJob && selectedJob.id === editingJobId) {
        setSelectedJob(updatedJob);
      }
      showToast('Job editado e atualizado com sucesso!', 'success');
    } else {
      const newJob: Job = {
        id: 'job_' + Date.now(),
        clientId,
        clientNome: selectedClient?.nomeFantasia || 'Cliente',
        titulo,
        briefing,
        descricao,
        prioridade,
        status,
        dataCriacao: new Date().toLocaleDateString('pt-BR'),
        dataEntrega,
        responsavel,
        etiquetas: selectedEtiquetas,
        checklist: [],
        comentarios: [],
        historico: [
          {
            id: 'log_' + Date.now(),
            texto: 'Job criado e cadastrado no Kanban.',
            dataHora: new Date().toLocaleString('pt-BR')
          }
        ],
        anexos: attachments,
        permitirAcessoCliente,
        clienteUsername: clienteUsername || (selectedClient ? 'acesso_' + selectedClient.nomeFantasia.toLowerCase().replace(/\s/g, '') : ''),
        clientePassword: clientePassword || 'senha123'
      };

      onAddJob(newJob);
      showToast('Job cadastrado no Kanban com sucesso!', 'success');
    }

    setIsAdding(false);
    setEditingJobId(null);

    // Reset Form
    setClientId('');
    setTitulo('');
    setBriefing('');
    setDescricao('');
    setPrioridade('Média');
    setStatus('Backlog');
    setDataEntrega('');
    setResponsavel('');
    setSelectedEtiquetas([]);
    setPermitirAcessoCliente(false);
    setClienteUsername('');
    setClientePassword('');
    setAttachments([]);
  };

  // Checklist inside Detail Modal
  const handleAddChecklistItem = () => {
    if (!tempChecklistTexto || !selectedJob) return;
    const newItem: ChecklistItem = {
      id: 'chk_' + Date.now(),
      texto: tempChecklistTexto,
      concluido: false
    };

    const updatedJob: Job = {
      ...selectedJob,
      checklist: [...selectedJob.checklist, newItem],
      historico: [
        {
          id: 'log_' + Date.now(),
          texto: `Adicionado item ao checklist: "${tempChecklistTexto}"`,
          dataHora: new Date().toLocaleString('pt-BR')
        },
        ...selectedJob.historico
      ]
    };

    onUpdateJob(updatedJob);
    setSelectedJob(updatedJob);
    setTempChecklistTexto('');
    showToast('Item adicionado ao checklist do Job.', 'success');
  };

  const handleToggleChecklistItem = (itemId: string) => {
    if (!selectedJob) return;
    const item = selectedJob.checklist.find(c => c.id === itemId);
    if (!item) return;

    const updatedChecklist = selectedJob.checklist.map(c => 
      c.id === itemId ? { ...c, concluido: !c.concluido } : c
    );

    const updatedJob: Job = {
      ...selectedJob,
      checklist: updatedChecklist,
      historico: [
        {
          id: 'log_' + Date.now(),
          texto: `Item "${item.texto}" marcado como ${!item.concluido ? 'concluído' : 'pendente'}.`,
          dataHora: new Date().toLocaleString('pt-BR')
        },
        ...selectedJob.historico
      ]
    };

    onUpdateJob(updatedJob);
    setSelectedJob(updatedJob);
  };

  const handleRemoveChecklistItem = (itemId: string) => {
    if (!selectedJob) return;
    const item = selectedJob.checklist.find(c => c.id === itemId);
    if (!item) return;

    const updatedJob: Job = {
      ...selectedJob,
      checklist: selectedJob.checklist.filter(c => c.id !== itemId),
      historico: [
        {
          id: 'log_' + Date.now(),
          texto: `Removido item do checklist: "${item.texto}"`,
          dataHora: new Date().toLocaleString('pt-BR')
        },
        ...selectedJob.historico
      ]
    };

    onUpdateJob(updatedJob);
    setSelectedJob(updatedJob);
  };

  // Comments inside Detail Modal
  const handleAddComment = () => {
    if (!tempCommentTexto || !selectedJob) return;
    const newComment: Comment = {
      id: 'cmt_' + Date.now(),
      autor: 'Assessor Sothink',
      texto: tempCommentTexto,
      dataHora: new Date().toLocaleString('pt-BR')
    };

    const updatedJob: Job = {
      ...selectedJob,
      comentarios: [...selectedJob.comentarios, newComment],
      historico: [
        {
          id: 'log_' + Date.now(),
          texto: 'Comentário adicionado.',
          dataHora: new Date().toLocaleString('pt-BR')
        },
        ...selectedJob.historico
      ]
    };

    onUpdateJob(updatedJob);
    setSelectedJob(updatedJob);
    setTempCommentTexto('');
    showToast('Comentário enviado!', 'success');
  };

  const handleUpdateJobClientAccess = () => {
    if (!selectedJob) return;
    const updatedJob: Job = {
      ...selectedJob,
      permitirAcessoCliente,
      clienteUsername,
      clientePassword
    };
    onUpdateJob(updatedJob);
    setSelectedJob(updatedJob);
    showToast('Configurações de acesso do cliente salvas para este Job.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4" id="jobs-module-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <ClipboardList className="text-amber-500" size={32} />
            <span>Controle de Jobs (Kanban)</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gestão visual de briefings, campanhas de tráfego, design e redação da agência Sothink
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="w-full md:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          id="new-job-btn"
        >
          <Plus size={20} />
          <span>Abertura de Job</span>
        </button>
      </div>

      {/* KANBAN BOARD VIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-6" id="kanban-columns-container">
        {columns.map((col) => {
          const colJobs = jobs.filter(j => j.status === col.status);
          return (
            <div
              key={col.status}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.status)}
              className={`rounded-2xl p-4 border-t-4 border-slate-200 dark:border-slate-800 ${col.color} min-w-[200px] flex flex-col h-[580px]`}
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200/50 dark:border-slate-800/50">
                <h3 className="font-bold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider truncate">
                  {col.label}
                </h3>
                <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {colJobs.length}
                </span>
              </div>

              {/* CARD CONTAINER */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {colJobs.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 dark:text-slate-600 text-[10px] border border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl">
                    Sem tarefas aqui
                  </div>
                ) : (
                  colJobs.map((job) => (
                    <div
                      key={job.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, job.id)}
                      onClick={() => {
                        setSelectedJob(job);
                        setPermitirAcessoCliente(job.permitirAcessoCliente);
                        setClienteUsername(job.clienteUsername || '');
                        setClientePassword(job.clientePassword || '');
                      }}
                      className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md cursor-grab active:cursor-grabbing transition-all hover:border-slate-300 dark:hover:border-slate-700 relative"
                      id={`job-card-${job.id}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-amber-500 tracking-wide truncate max-w-[120px]">
                          {job.clientNome}
                        </span>
                        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                          job.prioridade === 'Crítica' ? 'bg-red-500/10 text-red-500' :
                          job.prioridade === 'Alta' ? 'bg-orange-500/10 text-orange-500' :
                          job.prioridade === 'Média' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {job.prioridade}
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-2 leading-snug line-clamp-2">
                        {job.titulo}
                      </h4>

                      {/* Labels/Etiquetas */}
                      {job.etiquetas.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {job.etiquetas.slice(0, 2).map((et, idx) => (
                            <span key={idx} className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[8px] font-bold px-1.5 py-0.5 rounded">
                              {et}
                            </span>
                          ))}
                          {job.etiquetas.length > 2 && (
                            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[8px] font-bold px-1.5 py-0.5 rounded">
                              +{job.etiquetas.length - 2}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Footer indicators */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-900 text-[9px] text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <User size={10} className="text-slate-400" />
                          <span className="truncate max-w-[80px]">{job.responsavel}</span>
                        </div>
                        {job.dataEntrega && (
                          <span className="font-mono text-slate-500">{job.dataEntrega}</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* JOB CREATION MODAL */}
      {isAdding && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-8 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto" id="add-job-modal-form" method="POST">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ClipboardList className="text-amber-500" size={22} />
                <span>{editingJobId ? 'Editar Abertura de Job' : 'Nova Abertura de Job'}</span>
              </h3>
              <button type="button" onClick={() => { setIsAdding(false); setEditingJobId(null); setAttachments([]); }} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Empresa Cliente *</label>
                <select
                  name="cliente_id"
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                >
                  <option value="">Selecione o Cliente</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id} className="text-slate-900">{c.nomeFantasia}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Título do Job *</label>
                <input
                  type="text"
                  name="titulo_job"
                  required
                  placeholder="Ex: Landing Page de Lançamento"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Prioridade</label>
                <select
                  name="prioridade"
                  value={prioridade}
                  onChange={(e) => setPrioridade(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                >
                  <option value="Baixa">Baixa</option>
                  <option value="Média">Média</option>
                  <option value="Alta">Alta</option>
                  <option value="Crítica">Crítica</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Coluna Inicial</label>
                <select
                  name="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                >
                  <option value="Backlog">Backlog</option>
                  <option value="A Fazer">A Fazer</option>
                  <option value="Em andamento">Em andamento</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Prazo de Entrega (Entrega) *</label>
                <input
                  type="date"
                  name="prazo_job"
                  required
                  value={dataEntrega}
                  onChange={(e) => setDataEntrega(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-400 dark:text-white text-xs focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Responsável (Assessor) *</label>
                <input
                  type="text"
                  name="responsavel"
                  required
                  placeholder="Nome do Operador Sothink"
                  value={responsavel}
                  onChange={(e) => setResponsavel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden"
                />
              </div>
            </div>

            {/* Briefing / Descrição */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Briefing do Projeto</label>
                <textarea
                  name="briefing"
                  placeholder="Quais as metas, referências e orientações principais deste Job?"
                  value={briefing}
                  onChange={(e) => setBriefing(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">Descrição de Atividades</label>
                <textarea
                  name="descricao"
                  placeholder="Especificações técnicas detalhadas"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs focus:outline-hidden resize-none"
                />
              </div>
            </div>

            {/* Etiquetas selector */}
            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Etiquetas / Tags</label>
              <div className="flex flex-wrap gap-2">
                {availableEtiquetas.map((et, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleToggleEtiqueta(et)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      selectedEtiquetas.includes(et)
                        ? 'bg-amber-500 text-slate-950 border border-amber-500 shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {et}
                  </button>
                ))}
              </div>
            </div>

            {/* CLIENT ACCESS IN JOB */}
            <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 mb-6">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <Key size={14} className="text-amber-500" />
                <span>Permitir Visualização deste Job pelo Cliente</span>
              </h4>
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="checkbox"
                  id="job-client-access-check"
                  checked={permitirAcessoCliente}
                  onChange={(e) => setPermitirAcessoCliente(e.target.checked)}
                  className="h-4 w-4 rounded text-amber-500 focus:ring-amber-500"
                />
                <label htmlFor="job-client-access-check" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Habilitar portal exclusivo para este projeto específico
                </label>
              </div>
              {permitirAcessoCliente && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Login do Cliente</label>
                    <input
                      type="text"
                      placeholder="Username do cliente"
                      value={clienteUsername}
                      onChange={(e) => setClienteUsername(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Senha de Acesso</label>
                    <input
                      type="password"
                      placeholder="Senha do cliente"
                      value={clientePassword}
                      onChange={(e) => setClientePassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ATTACHMENTS */}
            <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 mb-6">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <FileText size={14} className="text-amber-500" />
                <span>Anexos do Job / Briefing ({attachments.length})</span>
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

              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-6 bg-white dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900/70 transition-all cursor-pointer text-center">
                <FileText size={20} className="text-slate-400 mb-2" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Arraste ou clique para anexar um ou vários arquivos</span>
                <span className="text-[10px] text-slate-400 mt-1">Selecione arquivos de layout, briefing, contratos, etc.</span>
                <input type="file" multiple className="hidden" onChange={handleFileUpload} />
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => { setIsAdding(false); setEditingJobId(null); setAttachments([]); }}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-5 py-2.5 rounded-xl text-xs"
              >
                Fechar
              </button>
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs"
                id="submit-job-modal-btn"
              >
                {editingJobId ? 'Salvar Alterações do Job' : 'Abrir Job no Kanban'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* JOB DETAIL VIEW MODAL */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4" id="job-detail-modal">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full p-8 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col md:flex-row gap-8">
            
            {/* Left Column: Core description & Comments */}
            <div className="flex-1 space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded-full">
                  {selectedJob.clientNome}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-3">{selectedJob.titulo}</h3>
                <p className="text-xs text-slate-400 mt-1">Status: <span className="font-bold text-slate-600 dark:text-slate-300">{selectedJob.status}</span></p>
              </div>

              {selectedJob.briefing && (
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Briefing de Alinhamento</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed font-sans whitespace-pre-wrap">
                    {selectedJob.briefing}
                  </p>
                </div>
              )}

              {selectedJob.descricao && (
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Especificações Técnicas</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
                    {selectedJob.descricao}
                  </p>
                </div>
              )}

              {/* Attachments list */}
              {selectedJob.anexos && selectedJob.anexos.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Arquivos Anexados ({selectedJob.anexos.length})</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedJob.anexos.map((file, idx) => (
                      <div key={idx} className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs">
                        <FileText size={14} className="text-amber-500 shrink-0" />
                        <span className="font-semibold text-slate-700 dark:text-slate-300 truncate flex-1">{file}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sub-checklist */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Sub-tarefas (Checklist)</h4>
                
                <div className="space-y-2 mb-4">
                  {selectedJob.checklist.map((item) => (
                    <div key={item.id} className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <label className="flex items-center gap-2.5 cursor-pointer text-xs flex-1">
                        <input
                          type="checkbox"
                          checked={item.concluido}
                          onChange={() => handleToggleChecklistItem(item.id)}
                          className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-amber-500 focus:ring-amber-500"
                        />
                        <span className={`text-slate-800 dark:text-slate-200 ${item.concluido ? 'line-through opacity-50' : ''}`}>
                          {item.texto}
                        </span>
                      </label>
                      <button
                        onClick={() => handleRemoveChecklistItem(item.id)}
                        className="text-red-500 hover:text-red-700 text-xs font-bold px-2"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Adicionar sub-tarefa..."
                    value={tempChecklistTexto}
                    onChange={(e) => setTempChecklistTexto(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    onClick={handleAddChecklistItem}
                    className="bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs px-4 rounded-xl hover:bg-slate-800"
                  >
                    Adicionar
                  </button>
                </div>
              </div>

              {/* Comments section */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <MessageSquare size={14} />
                  <span>Discussão & Comentários ({selectedJob.comentarios.length})</span>
                </h4>

                <div className="space-y-3.5 max-h-[220px] overflow-y-auto mb-4 pr-1">
                  {selectedJob.comentarios.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Nenhum comentário enviado ainda.</p>
                  ) : (
                    selectedJob.comentarios.map((cmt) => (
                      <div key={cmt.id} className="bg-slate-50 dark:bg-slate-950/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{cmt.autor}</span>
                          <span className="text-[9px] text-slate-400 font-mono">{cmt.dataHora}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">{cmt.texto}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <textarea
                    placeholder="Escreva sua mensagem ou alteração..."
                    value={tempCommentTexto}
                    onChange={(e) => setTempCommentTexto(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-xs text-slate-900 dark:text-white resize-none"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleAddComment}
                      className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-5 py-2 rounded-xl"
                    >
                      Enviar Comentário
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Parameters, access config, delete */}
            <div className="w-full md:w-[280px] bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shrink-0 space-y-6">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Especificações do Job</h4>
                <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">Assessor Responsável</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{selectedJob.responsavel}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">Prazo de Entrega</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">{selectedJob.dataEntrega || 'A definir'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">Etiquetas</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedJob.etiquetas.map((et, idx) => (
                        <span key={idx} className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[9px] font-bold px-2 py-0.5 rounded">
                          {et}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Client access controls */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Acesso do Cliente</h4>
                
                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="checkbox"
                    id="edit-job-client-access"
                    checked={permitirAcessoCliente}
                    onChange={(e) => setPermitirAcessoCliente(e.target.checked)}
                    className="h-4 w-4 rounded text-amber-500 focus:ring-amber-500"
                  />
                  <label htmlFor="edit-job-client-access" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Disponibilizar ao cliente
                  </label>
                </div>

                {permitirAcessoCliente && (
                  <div className="space-y-2 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                    <div>
                      <label className="block text-[9px] text-slate-400 uppercase font-bold">Login Exclusivo</label>
                      <input
                        type="text"
                        value={clienteUsername}
                        onChange={(e) => setClienteUsername(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 uppercase font-bold">Senha Única</label>
                      <input
                        type="password"
                        value={clientePassword}
                        onChange={(e) => setClientePassword(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <button
                      onClick={handleUpdateJobClientAccess}
                      className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold text-[10px] py-1.5 rounded-md"
                    >
                      Salvar Acesso
                    </button>
                  </div>
                )}
              </div>

              {/* History log */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <History size={12} />
                  <span>Histórico</span>
                </h4>
                <div className="space-y-2 max-h-[120px] overflow-y-auto text-[10px] text-slate-500">
                  {selectedJob.historico.map((log) => (
                    <div key={log.id} className="border-b border-slate-100 dark:border-slate-900 pb-1.5">
                      <p>{log.texto}</p>
                      <span className="font-mono text-[8px] text-slate-400">{log.dataHora}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <button
                  onClick={() => {
                    setEditingJobId(selectedJob.id);
                    setClientId(selectedJob.clientId);
                    setTitulo(selectedJob.titulo);
                    setBriefing(selectedJob.briefing || '');
                    setDescricao(selectedJob.descricao || '');
                    setPrioridade(selectedJob.prioridade);
                    setStatus(selectedJob.status);
                    setDataEntrega(selectedJob.dataEntrega || '');
                    setResponsavel(selectedJob.responsavel);
                    setSelectedEtiquetas(selectedJob.etiquetas || []);
                    setPermitirAcessoCliente(selectedJob.permitirAcessoCliente || false);
                    setClienteUsername(selectedJob.clienteUsername || '');
                    setClientePassword(selectedJob.clientePassword || '');
                    setAttachments(selectedJob.anexos || []);
                    setIsAdding(true);
                  }}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2.5 rounded-xl text-xs shadow-xs cursor-pointer"
                >
                  Editar Dados do Job
                </button>
                <button
                  onClick={() => setSelectedJob(null)}
                  className="w-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold py-2.5 rounded-xl text-xs cursor-pointer"
                >
                  Fechar Modal
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Excluir este Job permanentemente?')) {
                      onDeleteJob(selectedJob.id);
                      setSelectedJob(null);
                      showToast('Job excluído.', 'success');
                    }
                  }}
                  className="w-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Excluir Job Permanente
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
