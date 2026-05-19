import { logout, getPerfilAtual, verificarAutenticacao, getBasePath } from '../services/auth.js';
import { erro } from './alerts.js';
import { heroicon, renderHeroicons } from './icons.js';

const linksProprietario = [
  ['Dashboard', 'pages/dashboard.html', 'home'],
  ['Marcas', 'pages/marcas.html', 'tag'],
  ['Modelos', 'pages/modelos.html', 'document-text'],
  ['Clientes', 'pages/clientes.html', 'user-group'],
  ['Veículos', 'pages/veiculos.html', 'tag'],
  ['Movimentações', 'pages/movimentacoes.html', 'truck'],
  ['Pátio', 'pages/patio.html', 'clock'],
  ['Histórico', 'pages/historico.html', 'document-text']
];

export async function montarLayout() {
  try {
    await verificarAutenticacao();
    const perfil = await getPerfilAtual();
    const base = getBasePath();
    const conteudo = document.querySelector('[data-page-content]');
    const titulo = document.body.dataset.title || 'Estacionamentos';

    document.body.innerHTML = `
      <div class="min-h-screen lg:flex">
        <aside id="sidebar" class="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:block">
          <a href="${base}pages/dashboard.html" class="flex items-center gap-3 rounded-lg px-2 py-2">
            <img src="${base}assets/logo.png" alt="Logotipo Estacionamentos" class="h-10 w-10 rounded-lg object-contain">
            <span class="text-base font-bold text-slate-900 dark:text-white">Estacionamentos</span>
          </a>
          <nav class="mt-8 space-y-1">
            ${linksProprietario.map(([label, href, icon]) => `
              <a class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" href="${base}${href}">
                ${heroicon(icon)}
                ${label}
              </a>
            `).join('')}
          </nav>
        </aside>
        <div class="min-w-0 flex-1 lg:pl-64">
          <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
            <div class="flex h-16 items-center justify-between px-4 sm:px-6">
              <div class="flex items-center gap-3">
                <button id="menuMobile" class="btn-secondary px-3 lg:hidden" type="button" aria-label="Abrir menu">${heroicon('bars-3')}</button>
                <div>
                  <h1 class="text-lg font-bold text-slate-900 dark:text-white">${titulo}</h1>
                  <p class="text-xs text-slate-500 dark:text-slate-400">${perfil?.tipo_usuario === 'cliente' ? 'Cliente mensalista' : 'Proprietário'}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="hidden text-sm font-medium text-slate-700 dark:text-slate-200 sm:inline">${perfil?.nome || 'Usuário'}</span>
                <button id="themeToggle" class="btn-secondary px-3" type="button" aria-label="Alternar tema">${heroicon(document.documentElement.classList.contains('dark') ? 'sun' : 'moon')}</button>
                <button id="logoutButton" class="btn-danger px-3" type="button">${heroicon('power')}<span class="hidden sm:inline">Sair</span></button>
              </div>
            </div>
          </header>
          <main class="p-4 sm:p-6">${conteudo?.innerHTML || ''}</main>
        </div>
      </div>
    `;

    document.querySelector('#logoutButton').addEventListener('click', () => logout().catch((error) => erro('Erro ao sair', error.message)));
    document.querySelector('#themeToggle').addEventListener('click', alternarTema);
    document.querySelector('#menuMobile').addEventListener('click', alternarMenuMobile);
    renderHeroicons();
  } catch (error) {
    await erro('Erro de autenticação', error.message);
    window.location.href = getBasePath() + 'login.html';
  }
}

function alternarTema() {
  document.documentElement.classList.toggle('dark');
  localStorage.setItem('tema', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
}

function alternarMenuMobile() {
  const sidebar = document.querySelector('#sidebar');
  sidebar.classList.toggle('hidden');
  sidebar.classList.toggle('block');
}

export function aplicarTemaSalvo() {
  if (localStorage.getItem('tema') === 'dark') {
    document.documentElement.classList.add('dark');
  }
}
