import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { aviso, confirmar, erro, sucesso } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';

const tamanhoPagina = 10;
let paginaAtual = 1;
let totalPaginas = 1;
let clientes = [];

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  await carregarClientes();

  document.querySelector('#formCliente').addEventListener('submit', salvarCliente);
  document.querySelector('#formBusca').addEventListener('submit', async (event) => {
    event.preventDefault();
    paginaAtual = 1;
    await carregarClientes();
  });
  document.querySelector('#cancelarEdicao').addEventListener('click', limparFormulario);
  document.querySelector('#paginaAnterior').addEventListener('click', () => mudarPagina(-1));
  document.querySelector('#proximaPagina').addEventListener('click', () => mudarPagina(1));
}

async function carregarClientes() {
  try {
    const inicio = (paginaAtual - 1) * tamanhoPagina;
    const fim = inicio + tamanhoPagina - 1;
    const busca = document.querySelector('#busca').value.trim();

    let consulta = supabase
      .from('clientes')
      .select('id, nome, telefone, email, ativo', { count: 'exact' })
      .order('nome', { ascending: true });

    if (busca) {
      consulta = consulta.or(`nome.ilike.%${busca}%,telefone.ilike.%${busca}%,email.ilike.%${busca}%`);
    }

    const { data, error, count } = await consulta.range(inicio, fim);
    if (error) throw error;

    clientes = data || [];
    totalPaginas = Math.max(1, Math.ceil((count || 0) / tamanhoPagina));
    renderizarClientes();
    atualizarPaginacao();
  } catch (error) {
    await erro('Erro ao carregar clientes', error.message);
  }
}

async function salvarCliente(event) {
  event.preventDefault();
  const id = document.querySelector('#clienteId').value;
  const nome = document.querySelector('#nome').value.trim();
  const telefone = document.querySelector('#telefone').value.trim();
  const email = document.querySelector('#email').value.trim();

  if (!nome) {
    await aviso('Informe o nome do cliente');
    return;
  }

  try {
    const dados = {
      nome,
      telefone: telefone || null,
      email: email || null
    };

    const resposta = id
      ? await supabase.from('clientes').update(dados).eq('id', id)
      : await supabase.from('clientes').insert({ ...dados, ativo: true });

    if (resposta.error) throw resposta.error;

    limparFormulario();
    await carregarClientes();
    await sucesso(id ? 'Cliente atualizado' : 'Cliente cadastrado');
  } catch (error) {
    await erro('Erro ao salvar cliente', error.message);
  }
}

function renderizarClientes() {
  const tbody = document.querySelector('#tabelaClientes');
  if (!clientes.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center">Não há clientes para os filtros atuais.</td></tr>';
    return;
  }

  tbody.innerHTML = clientes.map((cliente) => `
    <tr>
      <td class="font-semibold">${cliente.nome}</td>
      <td>${cliente.telefone || '-'}</td>
      <td>${cliente.email || '-'}</td>
      <td>${cliente.ativo ? 'Ativo' : 'Inativo'}</td>
      <td>
        <div class="flex flex-wrap gap-2">
          <button class="btn-secondary px-3 py-1.5" type="button" data-editar="${cliente.id}" title="Editar">${heroicon('pencil-square')}</button>
          <button class="${cliente.ativo ? 'btn-danger' : 'btn-success'} px-3 py-1.5" type="button" data-alternar="${cliente.id}" title="${cliente.ativo ? 'Inativar' : 'Reativar'}">
            ${heroicon(cliente.ativo ? 'x-circle' : 'arrow-path')}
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
  const cliente = clientes.find((item) => item.id === id);
  if (!cliente) return;

  document.querySelector('#tituloFormulario').textContent = 'Editar cliente';
  document.querySelector('#clienteId').value = cliente.id;
  document.querySelector('#nome').value = cliente.nome;
  document.querySelector('#telefone').value = cliente.telefone || '';
  document.querySelector('#email').value = cliente.email || '';
}

async function alternarSituacao(id) {
  const cliente = clientes.find((item) => item.id === id);
  if (!cliente) return;

  const acao = cliente.ativo ? 'inativar' : 'reativar';
  const confirmado = await confirmar(`${acao === 'inativar' ? 'Inativar' : 'Reativar'} cliente?`, `Deseja ${acao} ${cliente.nome}?`, acao === 'inativar' ? 'Inativar' : 'Reativar');
  if (!confirmado) return;

  try {
    const { error } = await supabase.from('clientes').update({ ativo: !cliente.ativo }).eq('id', id);
    if (error) throw error;

    await carregarClientes();
    await sucesso(cliente.ativo ? 'Cliente inativado' : 'Cliente reativado');
  } catch (error) {
    await erro('Erro ao alterar cliente', error.message);
  }
}

function limparFormulario() {
  document.querySelector('#tituloFormulario').textContent = 'Novo cliente';
  document.querySelector('#formCliente').reset();
  document.querySelector('#clienteId').value = '';
}

function atualizarPaginacao() {
  document.querySelector('#infoPagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.querySelector('#paginaAnterior').disabled = paginaAtual <= 1;
  document.querySelector('#proximaPagina').disabled = paginaAtual >= totalPaginas;
}

async function mudarPagina(direcao) {
  paginaAtual = Math.min(totalPaginas, Math.max(1, paginaAtual + direcao));
  await carregarClientes();
}
