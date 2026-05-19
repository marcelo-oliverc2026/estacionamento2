import '../../css/styles.css';
import { supabase } from '../config/supabase.js';
import { getPerfilAtual } from '../services/auth.js';
import { montarLayout, aplicarTemaSalvo } from '../ui/layout.js';
import { erro } from '../ui/alerts.js';

aplicarTemaSalvo();
iniciar();

async function iniciar() {
  await montarLayout();
  await carregarVeiculos();
}

async function carregarVeiculos() {
  try {
    const perfil = await getPerfilAtual();
    const { data: cliente, error: clienteError } = await supabase
      .from('clientes')
      .select('id')
      .eq('user_id', perfil.user_id)
      .single();

    if (clienteError) throw clienteError;

    const { data, error } = await supabase
      .from('veiculos')
      .select('placa, ativo, marcas(nome), modelos(nome)')
      .eq('cliente_id', cliente.id)
      .order('placa');

    if (error) throw error;
    renderizar(data || []);
  } catch (error) {
    await erro('Erro ao carregar seus veículos', error.message);
  }
}

function renderizar(registros) {
  const tbody = document.querySelector('#meusVeiculos');
  if (!registros.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center">Você ainda não possui veículos cadastrados.</td></tr>';
    return;
  }

  tbody.innerHTML = registros.map((veiculo) => `
    <tr>
      <td class="font-semibold">${veiculo.placa}</td>
      <td>${veiculo.marcas?.nome || '-'}</td>
      <td>${veiculo.modelos?.nome || '-'}</td>
      <td>${veiculo.ativo ? 'Ativo' : 'Inativo'}</td>
    </tr>
  `).join('');
}
