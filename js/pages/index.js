import '../../css/styles.css';
import { supabase } from '../config/supabase.js';

iniciar();

async function iniciar() {
  const { data } = await supabase.auth.getSession();
  window.location.href = data.session ? 'pages/dashboard.html' : 'login.html';
}
