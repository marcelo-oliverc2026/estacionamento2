import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { aviso, confirmar, erro, sucesso } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';

const tamanhoPagina = 10;
let paginaAtual = 1;
let totalPaginas = 1;
let modelos = [];
let marcas = [];

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  await carregarMarcas();
  await carregarModelos();

  document.querySelector('#formModelo').addEventListener('submit', salvarModelo);
  document.querySelector('#formBusca').addEventListener('submit', async (event) => {
    event.preventDefault();
    paginaAtual = 1;
    await carregarModelos();
  });
  document.querySelector('#cancelarEdicao').addEventListener('click', limparFormulario);
  document.querySelector('#paginaAnterior').addEventListener('click', () => mudarPagina(-1));
  document.querySelector('#proximaPagina').addEventListener('click', () => mudarPagina(1));
}

async function carregarMarcas() {
  try {
    const { data, error } = await supabase
      .from('marcas')
      .select('id, nome')
      .eq('ativo', true)
      .order('nome', { ascending: true });

    if (error) throw error;
    marcas = data || [];
    renderizarMarcasSelect();
  } catch (error) {
    await erro('Erro ao carregar marcas', error.message);
  }
}

async function carregarModelos() {
  try {
    const inicio = (paginaAtual - 1) * tamanhoPagina;
    const fim = inicio + tamanhoPagina - 1;
    const busca = document.querySelector('#busca').value.trim();
    const marcaId = document.querySelector('#filtroMarca').value;

    let consulta = supabase
      .from('modelos')
      .select('id, marca_id, nome, ativo, marcas(nome)', { count: 'exact' })
      .order('nome', { ascending: true });

    if (busca) consulta = consulta.ilike('nome', `%${busca}%`);
    if (marcaId) consulta = consulta.eq('marca_id', marcaId);

    const { data, error, count } = await consulta.range(inicio, fim);
    if (error) throw error;

    modelos = data || [];
    totalPaginas = Math.max(1, Math.ceil((count || 0) / tamanhoPagina));
    renderizarModelos();
    atualizarPaginacao();
  } catch (error) {
    await erro('Erro ao carregar modelos', error.message);
  }
}

async function salvarModelo(event) {
  event.preventDefault();
  const id = document.querySelector('#modeloId').value;
  const marcaId = document.querySelector('#marcaId').value;
  const nome = document.querySelector('#nome').value.trim();

  if (!marcaId || !nome) {
    await aviso('Selecione a marca e informe o nome do modelo');
    return;
  }

  try {
    const dados = { marca_id: marcaId, nome };
    const resposta = id
      ? await supabase.from('modelos').update(dados).eq('id', id)
      : await supabase.from('modelos').insert({ ...dados, ativo: true });

    if (resposta.error) throw resposta.error;

    limparFormulario();
    await carregarModelos();
    await sucesso(id ? 'Modelo atualizado' : 'Modelo cadastrado');
  } catch (error) {
    await erro('Erro ao salvar modelo', error.message);
  }
}

function renderizarModelos() {
  const tbody = document.querySelector('#tabelaModelos');
  if (!modelos.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center">Não há modelos para os filtros atuais.</td></tr>';
    return;
  }

  tbody.innerHTML = modelos.map((modelo) => `
    <tr>
      <td class="font-semibold">${modelo.nome}</td>
      <td>${modelo.marcas?.nome || '-'}</td>
      <td>${modelo.ativo ? 'Ativo' : 'Inativo'}</td>
      <td>
        <div class="flex flex-wrap gap-2">
          <button class="btn-secondary px-3 py-1.5" type="button" data-editar="${modelo.id}" title="Editar">${heroicon('pencil-square')}</button>
          <button class="${modelo.ativo ? 'btn-danger' : 'btn-success'} px-3 py-1.5" type="button" data-alternar="${modelo.id}" title="${modelo.ativo ? 'Inativar' : 'Reativar'}">
            ${heroicon(modelo.ativo ? 'x-circle' : 'arrow-path')}
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('[data-editar]').forEach((botao) => {
    botao.addEventListener('click', () => preencherFormulario(botao.dataset.editar));
  });
  tbody.querySelectorAll('[data-alternar]').forEach((botao) => {
    botao.addEventListener('click', () => alternarSituacao(botao.dataset.alternar));
  });
  renderHeroicons(tbody);
}

function renderizarMarcasSelect() {
  const opcoes = marcas.map((marca) => `<option value="${marca.id}">${marca.nome}</option>`).join('');
  document.querySelector('#marcaId').innerHTML = `<option value="">Selecione</option>${opcoes}`;
  document.querySelector('#filtroMarca').innerHTML = `<option value="">Todas</option>${opcoes}`;
}

function preencherFormulario(id) {
  const modelo = modelos.find((item) => item.id === id);
  if (!modelo) return;

  document.querySelector('#tituloFormulario').textContent = 'Editar modelo';
  document.querySelector('#modeloId').value = modelo.id;
  document.querySelector('#marcaId').value = modelo.marca_id;
  document.querySelector('#nome').value = modelo.nome;
}

async function alternarSituacao(id) {
  const modelo = modelos.find((item) => item.id === id);
  if (!modelo) return;

  const acao = modelo.ativo ? 'inativar' : 'reativar';
  const confirmado = await confirmar(`${modelo.ativo ? 'Inativar' : 'Reativar'} modelo?`, `Deseja ${acao} ${modelo.nome}?`, modelo.ativo ? 'Inativar' : 'Reativar');
  if (!confirmado) return;

  try {
    const { error } = await supabase.from('modelos').update({ ativo: !modelo.ativo }).eq('id', id);
    if (error) throw error;

    await carregarModelos();
    await sucesso(modelo.ativo ? 'Modelo inativado' : 'Modelo reativado');
  } catch (error) {
    await erro('Erro ao alterar modelo', error.message);
  }
}

function limparFormulario() {
  document.querySelector('#tituloFormulario').textContent = 'Novo modelo';
  document.querySelector('#formModelo').reset();
  document.querySelector('#modeloId').value = '';
}

function atualizarPaginacao() {
  document.querySelector('#infoPagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.querySelector('#paginaAnterior').disabled = paginaAtual <= 1;
  document.querySelector('#proximaPagina').disabled = paginaAtual >= totalPaginas;
}

async function mudarPagina(direcao) {
  paginaAtual = Math.min(totalPaginas, Math.max(1, paginaAtual + direcao));
  await carregarModelos();
}
