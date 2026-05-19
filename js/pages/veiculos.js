import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { aviso, confirmar, erro, sucesso } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';

const tamanhoPagina = 10;
let paginaAtual = 1;
let totalPaginas = 1;
let veiculos = [];
let clientes = [];
let marcas = [];
let modelos = [];

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  await carregarOpcoes();
  await carregarVeiculos();

  document.querySelector('#formVeiculo').addEventListener('submit', salvarVeiculo);
  document.querySelector('#formBusca').addEventListener('submit', async (event) => {
    event.preventDefault();
    paginaAtual = 1;
    await carregarVeiculos();
  });
  document.querySelector('#marcaId').addEventListener('change', () => renderizarModelos());
  document.querySelector('#tipoCliente').addEventListener('change', ajustarClientePorTipo);
  document.querySelector('#cancelarEdicao').addEventListener('click', limparFormulario);
  document.querySelector('#paginaAnterior').addEventListener('click', () => mudarPagina(-1));
  document.querySelector('#proximaPagina').addEventListener('click', () => mudarPagina(1));
}

async function carregarOpcoes() {
  try {
    const [resClientes, resMarcas, resModelos] = await Promise.all([
      supabase.from('clientes').select('id, nome').eq('ativo', true).order('nome'),
      supabase.from('marcas').select('id, nome').eq('ativo', true).order('nome'),
      supabase.from('modelos').select('id, marca_id, nome').eq('ativo', true).order('nome')
    ]);

    if (resClientes.error) throw resClientes.error;
    if (resMarcas.error) throw resMarcas.error;
    if (resModelos.error) throw resModelos.error;

    clientes = resClientes.data || [];
    marcas = resMarcas.data || [];
    modelos = resModelos.data || [];
    renderizarClientesSelect();
    renderizarMarcasSelect();
    renderizarModelos();
  } catch (error) {
    await erro('Erro ao carregar opções do cadastro', error.message);
  }
}

async function carregarVeiculos() {
  try {
    const inicio = (paginaAtual - 1) * tamanhoPagina;
    const fim = inicio + tamanhoPagina - 1;
    const busca = normalizarPlaca(document.querySelector('#busca').value);

    let consulta = supabase
      .from('veiculos')
      .select('id, cliente_id, marca_id, modelo_id, placa, cor, tipo_cliente, ativo, clientes(nome), marcas(nome), modelos(nome)', { count: 'exact' })
      .order('placa', { ascending: true });

    if (busca) consulta = consulta.ilike('placa', `%${busca}%`);

    const { data, error, count } = await consulta.range(inicio, fim);
    if (error) throw error;

    veiculos = data || [];
    totalPaginas = Math.max(1, Math.ceil((count || 0) / tamanhoPagina));
    renderizarVeiculos();
    atualizarPaginacao();
  } catch (error) {
    await erro('Erro ao carregar veículos', error.message);
  }
}

async function salvarVeiculo(event) {
  event.preventDefault();
  const id = document.querySelector('#veiculoId').value;
  const placa = normalizarPlaca(document.querySelector('#placa').value);
  const cor = document.querySelector('#cor').value.trim();
  const tipoCliente = document.querySelector('#tipoCliente').value;
  const clienteId = document.querySelector('#clienteId').value || null;
  const marcaId = document.querySelector('#marcaId').value;
  const modeloId = document.querySelector('#modeloId').value;

  if (!placa || !marcaId || !modeloId || !tipoCliente) {
    await aviso('Preencha placa, marca, modelo e tipo');
    return;
  }

  if (tipoCliente === 'mensalista' && !clienteId) {
    await aviso('Selecione o cliente mensalista');
    return;
  }

  try {
    const dados = {
      placa,
      cor: cor || null,
      tipo_cliente: tipoCliente,
      cliente_id: tipoCliente === 'mensalista' ? clienteId : null,
      marca_id: marcaId,
      modelo_id: modeloId
    };

    const resposta = id
      ? await supabase.from('veiculos').update(dados).eq('id', id)
      : await supabase.from('veiculos').insert({ ...dados, ativo: true });

    if (resposta.error) throw resposta.error;

    limparFormulario();
    await carregarVeiculos();
    await sucesso(id ? 'Veículo atualizado' : 'Veículo cadastrado');
  } catch (error) {
    await erro('Erro ao salvar veículo', error.message);
  }
}

function renderizarVeiculos() {
  const tbody = document.querySelector('#tabelaVeiculos');
  if (!veiculos.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">Não há veículos para os filtros atuais.</td></tr>';
    return;
  }

  tbody.innerHTML = veiculos.map((veiculo) => `
    <tr>
      <td class="font-semibold">${veiculo.placa}</td>
      <td>${veiculo.clientes?.nome || 'Avulso'}</td>
      <td>${veiculo.marcas?.nome || '-'}</td>
      <td>${veiculo.modelos?.nome || '-'}</td>
      <td>${veiculo.tipo_cliente}</td>
      <td>${veiculo.ativo ? 'Ativo' : 'Inativo'}</td>
      <td>
        <div class="flex flex-wrap gap-2">
          <button class="btn-secondary px-3 py-1.5" type="button" data-editar="${veiculo.id}" title="Editar">${heroicon('pencil-square')}</button>
          <button class="${veiculo.ativo ? 'btn-danger' : 'btn-success'} px-3 py-1.5" type="button" data-alternar="${veiculo.id}" title="${veiculo.ativo ? 'Inativar' : 'Reativar'}">
            ${heroicon(veiculo.ativo ? 'x-circle' : 'arrow-path')}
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
  const veiculo = veiculos.find((item) => item.id === id);
  if (!veiculo) return;

  document.querySelector('#tituloFormulario').textContent = 'Editar veículo';
  document.querySelector('#veiculoId').value = veiculo.id;
  document.querySelector('#placa').value = veiculo.placa;
  document.querySelector('#cor').value = veiculo.cor || '';
  document.querySelector('#tipoCliente').value = veiculo.tipo_cliente;
  document.querySelector('#clienteId').value = veiculo.cliente_id || '';
  document.querySelector('#marcaId').value = veiculo.marca_id;
  renderizarModelos(veiculo.modelo_id);
  ajustarClientePorTipo();
}

async function alternarSituacao(id) {
  const veiculo = veiculos.find((item) => item.id === id);
  if (!veiculo) return;

  const acao = veiculo.ativo ? 'inativar' : 'reativar';
  const confirmado = await confirmar(`${acao === 'inativar' ? 'Inativar' : 'Reativar'} veículo?`, `Deseja ${acao} a placa ${veiculo.placa}?`, acao === 'inativar' ? 'Inativar' : 'Reativar');
  if (!confirmado) return;

  try {
    const { error } = await supabase.from('veiculos').update({ ativo: !veiculo.ativo }).eq('id', id);
    if (error) throw error;

    await carregarVeiculos();
    await sucesso(veiculo.ativo ? 'Veículo inativado' : 'Veículo reativado');
  } catch (error) {
    await erro('Erro ao alterar veículo', error.message);
  }
}

function renderizarClientesSelect() {
  document.querySelector('#clienteId').innerHTML = `
    <option value="">Avulso ou sem vínculo</option>
    ${clientes.map((cliente) => `<option value="${cliente.id}">${cliente.nome}</option>`).join('')}
  `;
}

function renderizarMarcasSelect() {
  document.querySelector('#marcaId').innerHTML = `
    <option value="">Selecione</option>
    ${marcas.map((marca) => `<option value="${marca.id}">${marca.nome}</option>`).join('')}
  `;
}

function renderizarModelos(modeloSelecionado = '') {
  const marcaId = document.querySelector('#marcaId').value;
  const modelosFiltrados = modelos.filter((modelo) => modelo.marca_id === marcaId);
  document.querySelector('#modeloId').innerHTML = `
    <option value="">Selecione</option>
    ${modelosFiltrados.map((modelo) => `<option value="${modelo.id}">${modelo.nome}</option>`).join('')}
  `;
  document.querySelector('#modeloId').value = modeloSelecionado;
}

function ajustarClientePorTipo() {
  const clienteSelect = document.querySelector('#clienteId');
  const mensalista = document.querySelector('#tipoCliente').value === 'mensalista';
  clienteSelect.disabled = !mensalista;
  if (!mensalista) clienteSelect.value = '';
}

function limparFormulario() {
  document.querySelector('#tituloFormulario').textContent = 'Novo veículo';
  document.querySelector('#formVeiculo').reset();
  document.querySelector('#veiculoId').value = '';
  renderizarModelos();
  ajustarClientePorTipo();
}

function atualizarPaginacao() {
  document.querySelector('#infoPagina').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.querySelector('#paginaAnterior').disabled = paginaAtual <= 1;
  document.querySelector('#proximaPagina').disabled = paginaAtual >= totalPaginas;
}

async function mudarPagina(direcao) {
  paginaAtual = Math.min(totalPaginas, Math.max(1, paginaAtual + direcao));
  await carregarVeiculos();
}

function normalizarPlaca(placa) {
  return placa.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}
