import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { aviso, confirmar, erro, sucesso } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';

const tamanhoPagina = 10;
let paginaAtual = 1;
let totalPaginas = 1;
let marcas = [];

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  await carregarMarcas();

  document.querySelector('#formMarca').addEventListener('submit', salvarMarca);
  document.querySelector('#formBusca').addEventListener('submit', async (event) => {
    event.preventDefault();
    paginaAtual = 1;
    await carregarMarcas();
  });
  document.querySelector('#cancelarEdicao').addEventListener('click', limparFormulario);
  document.querySelector('#paginaAnterior').addEventListener('click', () => mudarPagina(-1));
  document.querySelector('#proximaPagina').addEventListener('click', () => mudarPagina(1));
}

async function carregarMarcas() {
  try {
    const inicio = (paginaAtual - 1) * tamanhoPagina;
    const fim = inicio + tamanhoPagina - 1;
    const busca = document.querySelector('#busca').value.trim();

    let consulta = supabase
      .from('marcas')
      .select('id, nome, ativo', { count: 'exact' })
      .order('nome', { ascending: true });

    if (busca) consulta = consulta.ilike('nome', `%${busca}%`);

    const { data, error, count } = await consulta.range(inicio, fim);
    if (error) throw error;

    marcas = data || [];
    totalPaginas = Math.max(1, Math.ceil((count || 0) / tamanhoPagina));
    renderizarMarcas();
    atualizarPaginacao();
  } catch (error) {
    await erro('Erro ao carregar marcas', error.message);
  }
}

async function salvarMarca(event) {
  event.preventDefault();
  const id = document.querySelector('#marcaId').value;
  const nome = document.querySelector('#nome').value.trim();

  if (!nome) {
    await aviso('Informe o nome da marca');
    return;
  }

  try {
    const resposta = id
      ? await supabase.from('marcas').update({ nome }).eq('id', id)
      : await supabase.from('marcas').insert({ nome, ativo: true });

    if (resposta.error) throw resposta.error;

    limparFormulario();
    await carregarMarcas();
    await sucesso(id ? 'Marca atualizada' : 'Marca cadastrada');
  } catch (error) {
    await erro('Erro ao salvar marca', error.message);
  }
}

function renderizarMarcas() {
  const tbody = document.querySelector('#tabelaMarcas');
  if (!marcas.length) {
    tbody.innerHTML = '<tr><td colspan="3" class="text-center">Não há marcas para os filtros atuais.</td></tr>';
    return;
  }

  tbody.innerHTML = marcas.map((marca) => `
    <tr>
      <td class="font-semibold">${marca.nome}</td>
      <td>${marca.ativo ? 'Ativa' : 'Inativa'}</td>
      <td>
        <div class="flex flex-wrap gap-2">
          <button class="btn-secondary px-3 py-1.5" type="button" data-editar="${marca.id}" title="Editar">${heroicon('pencil-square')}</button>
          <button class="${marca.ativo ? 'btn-danger' : 'btn-success'} px-3 py-1.5" type="button" data-alternar="${marca.id}" title="${marca.ativo ? 'Inativar' : 'Reativar'}">
            ${heroicon(marca.ativo ? 'x-circle' : 'arrow-path')}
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

function preencherFormulario(id) {
  const marca = marcas.find((item) => item.id === id);
  if (!marca) return;

  document.querySelector('#tituloFormulario').textContent = 'Editar marca';
  document.querySelector('#marcaId').value = marca.id;
  document.querySelector('#nome').value = marca.nome;
}

async function alternarSituacao(id) {
  const marca = marcas.find((item) => item.id === id);
  if (!marca) return;

  const acao = marca.ativo ? 'inativar' : 'reativar';
  const confirmado = await confirmar(`${marca.ativo ? 'Inativar' : 'Reativar'} marca?`, `Deseja ${acao} ${marca.nome}?`, marca.ativo ? 'Inativar' : 'Reativar');
  if (!confirmado) return;

  try {
    const { error } = await supabase.from('marcas').update({ ativo: !marca.ativo }).eq('id', id);
    if (error) throw error;

    await carregarMarcas();
    await sucesso(marca.ativo ? 'Marca inativada' : 'Marca reativada');
  } catch (error) {
    await erro('Erro ao alterar marca', error.message);
  }
}

function limparFormulario() {
  document.querySelector('#tituloFormulario').textContent = 'Nova marca';
  document.querySelector('#formMarca').reset();
  document.querySelector('#marcaId').value = '';
}

function atualizarPaginacao() {
  document.querySelector('#infoPagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.querySelector('#paginaAnterior').disabled = paginaAtual <= 1;
  document.querySelector('#proximaPagina').disabled = paginaAtual >= totalPaginas;
}

async function mudarPagina(direcao) {
  paginaAtual = Math.min(totalPaginas, Math.max(1, paginaAtual + direcao));
  await carregarMarcas();
}
