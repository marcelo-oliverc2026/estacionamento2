import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { aviso, confirmar, erro, sucesso } from '../ui/alerts.js';

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  document.querySelector('#formEntrada').addEventListener('submit', registrarEntrada);
  document.querySelector('#formSaida').addEventListener('submit', registrarSaida);
}

async function registrarEntrada(event) {
  event.preventDefault();
  const placa = normalizarPlaca(document.querySelector('#placaEntrada').value);

  if (!placa) {
    await aviso('Informe a placa do veículo');
    return;
  }

  try {
    const veiculo = await buscarVeiculoAtivo(placa);
    const aberta = await buscarMovimentacaoAberta(veiculo.id);

    if (aberta) {
      await aviso('Entrada já registrada', 'Este veículo já possui uma movimentação aberta.');
      return;
    }

    const confirmado = await confirmar('Confirmar entrada?', `Registrar entrada para a placa ${placa}?`, 'Registrar');
    if (!confirmado) return;

    const { error } = await supabase.from('movimentacoes').insert({
      veiculo_id: veiculo.id,
      data_hora_entrada: new Date().toISOString(),
      status: 'aberta'
    });

    if (error) throw error;
    document.querySelector('#formEntrada').reset();
    await sucesso('Entrada registrada');
  } catch (error) {
    await erro('Erro ao registrar entrada', error.message);
  }
}

async function registrarSaida(event) {
  event.preventDefault();
  const placa = normalizarPlaca(document.querySelector('#placaSaida').value);
  const valorCobrado = Number(document.querySelector('#valorCobrado').value);

  if (!placa) {
    await aviso('Informe a placa do veículo');
    return;
  }

  if (Number.isNaN(valorCobrado) || valorCobrado < 0) {
    await aviso('Informe um valor cobrado válido');
    return;
  }

  try {
    const veiculo = await buscarVeiculoAtivo(placa);
    const aberta = await buscarMovimentacaoAberta(veiculo.id);

    if (!aberta) {
      await aviso('Não há entrada aberta', 'A saída somente pode ocorrer quando existe uma movimentação aberta.');
      return;
    }

    const confirmado = await confirmar('Confirmar saída?', `Encerrar movimentação da placa ${placa}?`, 'Encerrar');
    if (!confirmado) return;

    const { error } = await supabase
      .from('movimentacoes')
      .update({
        data_hora_saida: new Date().toISOString(),
        valor_cobrado: valorCobrado,
        status: 'encerrada'
      })
      .eq('id', aberta.id);

    if (error) throw error;
    document.querySelector('#formSaida').reset();
    await sucesso('Saída registrada');
  } catch (error) {
    await erro('Erro ao registrar saída', error.message);
  }
}

async function buscarVeiculoAtivo(placa) {
  const { data, error } = await supabase
    .from('veiculos')
    .select('id, placa, ativo')
    .eq('placa', placa)
    .eq('ativo', true)
    .single();

  if (error) throw error;
  return data;
}

async function buscarMovimentacaoAberta(veiculoId) {
  const { data, error } = await supabase
    .from('movimentacoes')
    .select('id')
    .eq('veiculo_id', veiculoId)
    .eq('status', 'aberta')
    .maybeSingle();

  if (error) throw error;
  return data;
}

function normalizarPlaca(placa) {
  return placa.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}
