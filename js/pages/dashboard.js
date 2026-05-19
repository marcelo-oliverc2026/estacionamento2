import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { erro } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';
import { fimDoDiaISO, formatarDataHora, inicioDoDiaISO } from '../utils/formatters.js';

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  await carregarDashboard();
  document.querySelector('#atualizarDashboard').addEventListener('click', carregarDashboard);
}

async function carregarDashboard() {
  try {
    const inicio = inicioDoDiaISO();
    const fim = fimDoDiaISO();

    const [patio, mensalistas, entradas, saidas, recentes] = await Promise.all([
      contar('movimentacoes', (query) => query.eq('status', 'aberta')),
      contar('clientes', (query) => query.eq('ativo', true)),
      contar('movimentacoes', (query) => query.gte('data_hora_entrada', inicio).lte('data_hora_entrada', fim)),
      contar('movimentacoes', (query) => query.gte('data_hora_saida', inicio).lte('data_hora_saida', fim)),
      supabase
        .from('movimentacoes')
        .select('id, data_hora_entrada, status, veiculos(placa, clientes(nome))')
        .order('data_hora_entrada', { ascending: false })
        .limit(5)
    ]);

    if (recentes.error) throw recentes.error;

    renderizarCards([
      ['Veículos no pátio', patio, 'truck', 'bg-purple-600'],
      ['Mensalistas ativos', mensalistas, 'user-group', 'bg-green-600'],
      ['Entradas hoje', entradas, 'calendar-days', 'bg-amber-500'],
      ['Saídas hoje', saidas, 'banknotes', 'bg-red-600']
    ]);
    renderizarRecentes(recentes.data || []);
    renderHeroicons();
  } catch (error) {
    await erro('Erro ao carregar dashboard', error.message);
  }
}

async function contar(tabela, filtro) {
  const consulta = filtro(supabase.from(tabela).select('id', { count: 'exact', head: true }));
  const { count, error } = await consulta;
  if (error) throw error;
  return count || 0;
}

function renderizarCards(cards) {
  document.querySelector('#cardsResumo').innerHTML = cards.map(([titulo, valor, icone, cor]) => `
    <article class="card flex items-center justify-between">
      <div>
        <p class="text-sm font-medium text-slate-500 dark:text-slate-400">${titulo}</p>
        <strong class="mt-2 block text-3xl font-bold text-slate-900 dark:text-white">${valor}</strong>
      </div>
      <span class="rounded-lg ${cor} p-3 text-white">${heroicon(icone, 'h-7 w-7')}</span>
    </article>
  `).join('');
}

function renderizarRecentes(registros) {
  const tbody = document.querySelector('#movimentacoesRecentes');
  if (!registros.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center">Não há movimentações recentes.</td></tr>';
    return;
  }

  tbody.innerHTML = registros.map((item) => `
    <tr>
      <td class="font-semibold">${item.veiculos?.placa || '-'}</td>
      <td>${item.veiculos?.clientes?.nome || 'Avulso'}</td>
      <td>${formatarDataHora(item.data_hora_entrada)}</td>
      <td><span class="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-100">${item.status}</span></td>
    </tr>
  `).join('');
}
