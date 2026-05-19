import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { erro } from '../ui/alerts.js';
import { formatarDataHora } from '../utils/formatters.js';

const tamanhoPagina = 10;
let paginaAtual = 1;
let totalPaginas = 1;

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  await carregarPatio();
  document.querySelector('#atualizarPatio').addEventListener('click', carregarPatio);
  document.querySelector('#paginaAnterior').addEventListener('click', () => mudarPagina(-1));
  document.querySelector('#proximaPagina').addEventListener('click', () => mudarPagina(1));
}

async function carregarPatio() {
  try {
    const inicio = (paginaAtual - 1) * tamanhoPagina;
    const fim = inicio + tamanhoPagina - 1;
    const { data, error, count } = await supabase
      .from('movimentacoes')
      .select('id, data_hora_entrada, veiculos(placa, tipo_cliente, marcas(nome), modelos(nome), clientes(nome))', { count: 'exact' })
      .eq('status', 'aberta')
      .order('data_hora_entrada', { ascending: true })
      .range(inicio, fim);

    if (error) throw error;

    totalPaginas = Math.max(1, Math.ceil((count || 0) / tamanhoPagina));
    renderizar(data || []);
    atualizarPaginacao();
  } catch (error) {
    await erro('Erro ao carregar pátio', error.message);
  }
}

function renderizar(registros) {
  const tbody = document.querySelector('#tabelaPatio');
  if (!registros.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Não há veículos no pátio.</td></tr>';
    return;
  }

  tbody.innerHTML = registros.map((item) => `
    <tr>
      <td class="font-semibold">${item.veiculos?.placa || '-'}</td>
      <td>${item.veiculos?.marcas?.nome || '-'}</td>
      <td>${item.veiculos?.modelos?.nome || '-'}</td>
      <td>${item.veiculos?.clientes?.nome || 'Avulso'}</td>
      <td>${item.veiculos?.tipo_cliente || '-'}</td>
      <td>${formatarDataHora(item.data_hora_entrada)}</td>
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
  await carregarPatio();
}
