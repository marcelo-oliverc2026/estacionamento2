import '../../css/styles.css';
import { login, redirecionarPorPerfil } from '../services/auth.js';
import { aplicarTemaSalvo } from '../ui/layout.js';
import { erro, aviso } from '../ui/alerts.js';
import { renderHeroicons } from '../ui/icons.js';

aplicarTemaSalvo();
renderHeroicons();

document.querySelector('#formLogin').addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.querySelector('#email').value.trim();
  const senha = document.querySelector('#senha').value;

  if (!email || !senha) {
    await aviso('Preencha e-mail e senha');
    return;
  }

  try {
    await login(email, senha);
    await redirecionarPorPerfil();
  } catch (error) {
    await erro('Erro ao entrar', error.message);
  }
});
