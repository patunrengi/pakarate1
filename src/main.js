import { MENUS, store } from './core/store.js';
import { closeModal, refreshIcons, renderDashboardShell, showToast } from './core/ui.js';
import { copyToClipboard } from './core/utils.js';
import { renderPublicHomepage, syncCountdownDom } from './modules/public.js';
import {
  handleTournamentAction,
  handleTournamentSubmit,
  renderClasses,
  renderRingkasan,
  renderTournaments,
} from './modules/tournaments.js';
import {
  handleKontingenAction,
  handleKontingenSubmit,
  renderKontingen,
  renderPayment,
  renderProfile,
} from './modules/kontingen.js';
import {
  handleAthleteAction,
  handleAthleteSubmit,
  renderAthletes,
  renderKataTeam,
  renderRegisterAthlete,
  renderVerifyDocs,
} from './modules/athletes.js';
import {
  handleBracketAction,
  handleBracketSubmit,
  renderBracket,
  renderResults,
  renderStandings,
} from './modules/brackets.js';
import {
  handleAdminAction,
  handleAdminSubmit,
  renderAdmins,
  renderLogs,
  renderSettings,
} from './modules/admins.js';

let prevShellKey = '';

const renderPageContent = (state) => {
  switch (state.page) {
    case 'ringkasan':
      return renderRingkasan(state);
    case 'tournaments':
      return renderTournaments(state);
    case 'classes':
      return renderClasses(state);
    case 'kontingen':
      return renderKontingen(state);
    case 'athletes':
      return renderAthletes(state);
    case 'register-athlete':
      return renderRegisterAthlete(state);
    case 'kata-team':
      return renderKataTeam(state);
    case 'verify-docs':
      return renderVerifyDocs(state);
    case 'verify-pay':
    case 'payment':
      return renderPayment(state);
    case 'bracket':
      return renderBracket(state);
    case 'results':
      return renderResults(state);
    case 'standings':
      return renderStandings(state);
    case 'admins':
      return renderAdmins(state);
    case 'settings':
      return renderSettings(state);
    case 'logs':
      return renderLogs(state);
    case 'profile':
      return renderProfile(state);
    default:
      return renderRingkasan(state);
  }
};

const renderApp = (state = store.getState()) => {
  const app = document.getElementById('app');
  if (!app) return;

  if (state.role === 'public') {
    app.innerHTML = renderPublicHomepage(state);
    prevShellKey = 'public';
    refreshIcons();
    syncCountdownDom(state);
    return;
  }

  const shellKey = `${state.role}:${state.page}:${state.mobileMenuOpen}`;
  const mainHtml = renderPageContent(state);

  if (shellKey !== prevShellKey || !document.getElementById('main-content')) {
    app.innerHTML = renderDashboardShell(state, mainHtml);
    prevShellKey = shellKey;
  } else {
    document.getElementById('main-content').innerHTML = mainHtml;
  }

  refreshIcons();
};

const switchRole = (role) => {
  const allowedRoles = ['public', 'super_admin', 'admin', 'kontingen'];
  if (!allowedRoles.includes(role)) return;

  store.update((state) => {
    state.role = role;
    state.mobileMenuOpen = false;
    state.page = role === 'public' ? 'home' : 'ringkasan';
  });

  showToast(`Beralih ke tampilan: ${role.replace('_', ' ').toUpperCase()}`, 'info');
};

const navigate = (page) => {
  store.update((state) => {
    const allowed = (MENUS[state.role] || []).some((m) => m.id === page);
    state.page = allowed ? page : 'ringkasan';
    state.mobileMenuOpen = false;
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

document.addEventListener('click', async (event) => {
  const modalRoot = document.getElementById('modal-root');
  if (event.target === modalRoot) {
    closeModal();
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;

  const action = actionEl.dataset.action;

  if (action === 'close-modal') {
    closeModal();
    return;
  }
  if (action === 'toggle-mobile-menu') {
    store.update((state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    });
    return;
  }
  if (action === 'switch-role') {
    switchRole(actionEl.dataset.role);
    return;
  }
  if (action === 'navigate') {
    navigate(actionEl.dataset.page);
    return;
  }
  if (action === 'go-register-athlete') {
    store.update((state) => {
      state.role = 'kontingen';
      state.page = 'register-athlete';
      state.mobileMenuOpen = false;
    });
    return;
  }
  if (action === 'scroll-standings') {
    document.getElementById('klasemen-public')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (action === 'toast-info') {
    showToast(actionEl.dataset.msg || 'Informasi', 'info');
    return;
  }
  if (action === 'copy') {
    const ok = await copyToClipboard(actionEl.dataset.copy || '');
    showToast(ok ? 'Berhasil disalin ke clipboard!' : 'Gagal menyalin teks.', ok ? 'success' : 'error');
    return;
  }
  if (action === 'copy-from-input') {
    const input = document.getElementById(actionEl.dataset.target);
    const ok = await copyToClipboard(input ? input.value : '');
    showToast(ok ? 'Berhasil disalin ke clipboard!' : 'Gagal menyalin teks.', ok ? 'success' : 'error');
    return;
  }

  if (handleTournamentAction(action, actionEl)) return;
  if (handleKontingenAction(action, actionEl)) return;
  if (handleAthleteAction(action, actionEl)) return;
  if (handleBracketAction(action, actionEl)) return;
  if (handleAdminAction(action, actionEl)) return;
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();

  const formName = form.dataset.form;
  if (handleTournamentSubmit(formName, form)) return;
  if (handleKontingenSubmit(formName, form)) return;
  if (handleAthleteSubmit(formName, form)) return;
  if (handleBracketSubmit(formName, form)) return;
  if (handleAdminSubmit(formName, form)) return;
});

document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.matches('[data-digits-only]')) {
    el.value = el.value.replace(/\D/g, '');
  }
});

document.addEventListener('change', (event) => {
  const input = event.target.closest('[data-upload-input]');
  if (!input) return;
  const label = input.closest('div')?.querySelector('[data-upload-label]');
  const fileName = input.files?.[0]?.name;
  if (label && fileName) label.textContent = `Dipilih: ${fileName}`;
  if (fileName) showToast(`Dokumen dipilih: ${fileName}`, 'info');
});

store.subscribe((state) => renderApp(state));

window.addEventListener('DOMContentLoaded', () => {
  renderApp();
  setInterval(() => {
    if (store.getState().role === 'public') {
      syncCountdownDom(store.getState());
    }
  }, 1000);
});