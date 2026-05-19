import Swal from 'sweetalert2';

export function sucesso(titulo, texto = '') {
  return Swal.fire({ icon: 'success', title: titulo, text: texto, confirmButtonColor: '#a855f7' });
}

export function erro(titulo, detalhe = '') {
  return Swal.fire({ icon: 'error', title: titulo, text: detalhe || 'Tente novamente.', confirmButtonColor: '#a855f7' });
}

export function aviso(titulo, texto = '') {
  return Swal.fire({ icon: 'warning', title: titulo, text: texto, confirmButtonColor: '#a855f7' });
}

export async function confirmar(titulo, texto, confirmButtonText = 'Confirmar') {
  const resultado = await Swal.fire({
    icon: 'question',
    title: titulo,
    text: texto,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#a855f7',
    cancelButtonColor: '#64748B'
  });

  return resultado.isConfirmed;
}
