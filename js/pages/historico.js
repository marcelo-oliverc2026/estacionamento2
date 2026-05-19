import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { erro } from '../ui/alerts.js';
import { formatarDataHora, formatarMoeda } from '../utils/formatters.js';

const tamanhoPagina = 10;
let paginaAtual = 1;
let totalPaginas = 1;

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  await carregarHistorico();

  document.querySelector('#filtrosHistorico').addEventListener('submit', async (event) => {
    event.preventDefault();
    paginaAtual = 1;
    await carregarHistorico();
  });
  document.querySelector('#limparFiltros').addEventListener('click', async () => {
    document.querySelector('#filtrosHistorico').reset();
    paginaAtual = 1;
    await carregarHistorico();
  });
  document.querySelector('#paginaAnterior').addEventListener('click', () => mudarPagina(-1));
  document.querySelector('#proximaPagina').addEventListener('click', () => mudarPagina(1));
}

async function carregarHistorico() {
  try {
    const inicio = (paginaAtual - 1) * tamanhoPagina;
    const fim = inicio + tamanhoPagina - 1;
    const placa = normalizarPlaca(document.querySelector('#filtroPlaca').value);
    const dataInicio = document.querySelector('#filtroInicio').value;
    const dataFim = document.querySelector('#filtroFim').value;
    const status = document.querySelector('#filtroStatus').value;

    let consulta = supabase
      .from('movimentacoes')
      .select('id, data_hora_entrada, data_hora_saida, valor_cobrado, status, veiculos(placa, clientes(nome))', { count: 'exact' })
      .order('data_hora_entrada', { ascending: false });

    if (status) consulta = consulta.eq('status', status);
    if (dataInicio) consulta = consulta.gte('data_hora_entrada', `${dataInicio}T00:00:00`);
    if (dataFim) consulta = consulta.lte('data_hora_entrada', `${dataFim}T23:59:59`);
    if (placa) consulta = consulta.ilike('veiculos.placa', `%${placa}%`);

    const { data, error, count } = await consulta.range(inicio, fim);
    if (error) throw error;

    totalPaginas = Math.max(1, Math.ceil((count || 0) / tamanhoPagina));
    renderizar(data || []);
    atualizarPaginacao();
  } catch (error) {
    await erro('Erro ao carregar histórico', error.message);
  }
}

function renderizar(registros) {
  const tbody = document.querySelector('#tabelaHistorico');
  if (!registros.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Não há movimentações para os filtros atuais.</td></tr>';
    return;
  }

  tbody.innerHTML = registros.map((item) => `
    <tr>
      <td class="font-semibold">${item.veiculos?.placa || '-'}</td>
      <td>${item.veiculos?.clientes?.nome || 'Avulso'}</td>
      <td>${formatarDataHora(item.data_hora_entrada)}</td>
      <td>${formatarDataHora(item.data_hora_saida)}</td>
      <td>${formatarMoeda(item.valor_cobrado)}</td>
      <td><span class="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-100">${item.status}</span></td>
    </tr>
  `).join('');
}

function atualizarPaginacao() {
  document.querySelector('#infoPagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.querySelector('#paginaAnterior').disabled = paginaAtual <= 1;
  document.querySelector('#proximaPagina').disabled = paginaAtual >= totalPaginas;
}

async function mudarPagina(direcao) {
  paginaAtual = Math.min(totalPaginas, Math.max(1, paginaAtual + direcao));
  await carregarHistorico();
}

function normalizarPlaca(placa) {
  return placa.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}
