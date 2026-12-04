/* ---------- DATOS ---------- */
const USERS = {
  agricultor: {email: 'agricultor@arva.ag', pass: 'arva123', name: 'Carlos Mendoza'},
  contador:   {email: 'contador@arva.ag',   pass: 'arva123', name: 'Laura Gómez'}
};
const LABEL = {agricultor: 'Agricultor', contador: 'Contador'};
const $ = id => document.getElementById(id);

/* ---------- NAVEGACIÓN ENTRE PANTALLAS ---------- */
function go(vista) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  $(vista).classList.add('on');
  window.scrollTo(0, 0);
}

/* ---------- MENÚ SUPERIOR ---------- */
const nav = $('nav');
function navState() {
  const enLanding = $('landing').classList.contains('on');
  nav.className = (window.scrollY > 40 || !enLanding) ? 'solid' : 'over';
}
addEventListener('scroll', navState);
navState();
$('menuBtn').onclick = () => $('links').classList.toggle('open');
document.querySelectorAll('#links a').forEach(a => a.onclick = () => $('links').classList.remove('open'));

/* ---------- FORMULARIO DE CONTACTO ---------- */
$('cm').oninput = e => $('cc').textContent = e.target.value.length + '/500';
$('contactForm').onsubmit = e => {
  e.preventDefault();
  alert('¡Gracias! Te responderemos en menos de 24 horas.');
  e.target.reset();
  $('cc').textContent = '0/500';
};

/* ---------- INICIO DE SESIÓN ---------- */
let role = 'agricultor';
const showErr = texto => $('err').textContent = texto;
const showOk = texto => { $('okMsg').textContent = texto; $('okMsg').style.display = 'block'; };

function showDemo() {
  const u = USERS[role];
  $('demo').innerHTML = u ? `Demo: <b>${u.email}</b> / <b>${u.pass}</b>` : 'Selecciona tu rol para ver los datos de prueba.';
  showErr('');
}
$('roleSel').onchange = e => { role = e.target.value; showDemo(); };
showDemo();

$('loginForm').onsubmit = e => {
  e.preventDefault();
  const email = $('em').value.trim().toLowerCase();
  const pass = $('pw').value;
  if (!email || !pass) return showErr('Completa el correo y la contraseña.');

  const demo = USERS[role];
  const registrados = JSON.parse(localStorage.getItem('arva_users') || '[]');
  const user = (email === demo.email && pass === demo.pass)
    ? demo
    : registrados.find(x => x.role === role && x.email === email && x.pass === pass);
  if (!user) return showErr('Correo o contraseña incorrectos para el rol ' + LABEL[role] + '.');

  sessionStorage.setItem('arva', JSON.stringify({role, name: user.name, email: user.email}));
  route();
};

/* ---------- REGISTRO ---------- */
$('regForm').onsubmit = e => {
  e.preventDefault();
  const f = e.target, er = $('regErr');
  const name = f.rn.value.trim(), email = f.re.value.trim().toLowerCase();
  const r = f.rr.value, pass = f.rp.value;

  if (!name || !email || !pass) return er.textContent = 'Completa todos los campos.';
  if (pass.length < 6) return er.textContent = 'La contraseña debe tener al menos 6 caracteres.';
  if (pass !== f.rp2.value) return er.textContent = 'Las contraseñas no coinciden.';

  const registrados = JSON.parse(localStorage.getItem('arva_users') || '[]');
  const existe = registrados.some(x => x.email === email) || Object.values(USERS).some(x => x.email === email);
  if (existe) return er.textContent = 'Ese correo ya está registrado.';

  registrados.push({name, email, pass, role: r});
  localStorage.setItem('arva_users', JSON.stringify(registrados));
  f.reset();
  er.textContent = '';
  role = r;
  $('roleSel').value = r;
  showDemo();
  $('em').value = email;
  go('login');
  showOk('Cuenta creada. Ya puedes iniciar sesión.');
};

/* ---------- RECUPERAR CONTRASEÑA ---------- */
$('recForm').onsubmit = e => {
  e.preventDefault();
  if (!e.target.rc.value.trim()) return;
  $('recMsg').style.display = 'block';
  e.target.reset();
};

/* ---------- CERRAR SESIÓN ---------- */
function logout() {
  sessionStorage.removeItem('arva');
  $('loginForm').reset();
  go('landing');
}

/* =========================================================
   DASHBOARD DEL CONTADOR (sin datos por ahora)
   ========================================================= */
const C_MENU = ['Resumen', 'Ingresos', 'Gastos', 'Nómina', 'Costos por lote', 'Facturas', 'Reportes'];

function openContador(s) {
  $('dUser').textContent = s.name;
  $('side').innerHTML = '<div class="logo">ARVA</div>'
    + C_MENU.map((m, i) => `<button class="${i ? '' : 'on'}" data-i="${i}">${m}</button>`).join('')
    + '<button class="out" id="out">Cerrar sesión</button>';
  $('side').onclick = ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.id === 'out') return logout();
    document.querySelectorAll('#side button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    paintContador(s, +b.dataset.i);
  };
  paintContador(s, 0);
  go('dash');
}

function paintContador(s, i) {
  $('dTitle').textContent = C_MENU[i];
  $('dSub').textContent = i ? '' : 'Bienvenida, ' + s.name.split(' ')[0];
  $('dBody').innerHTML = `<div class="panel empty"><h3>${C_MENU[i]}</h3><p>Aún no hay información para mostrar.</p></div>`;
}

/* =========================================================
   DASHBOARD DEL AGRICULTOR
   ========================================================= */
const F_MENU = [['▦', 'Dashboard'], ['▤', 'Insumos'], ['⬡', 'Inventario'], ['🌱', 'Cultivos'], ['▥', 'Contadores'],
                ['👥', 'Trabajadores'], ['☁', 'Clima IA'], ['▮', 'Reportes'], ['📈', 'Predicciones'], ['📅', 'Recordatorios'], ['♕', 'Planes']];
const F_STATS = [['▤', 'Insumos', '47'], ['🌱', 'Cultivos', '8'], ['👥', 'Trabajadores', '12'],
                 ['☁', 'Alertas Clima', '3'], ['⌖', 'Hectáreas', '156'], ['▮', 'Rendimiento', '7.2 t/ha']];
const F_ACT = [
  ['▤', 'Fertilizante NPK agotado en bodega A', 'Hace 2 horas', 'r'],
  ['☁', 'Alerta de lluvias intensas para mañana', 'Hace 5 horas', 'y'],
  ['🌱', 'Lote 3 listo para cosecha estimada', 'Hace 1 día', 'g'],
  ['📅', 'Riego programado: Lote 5 a las 6:00 AM', 'Hace 1 día', 'b']
];
const F_MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
const F_PROD = [42, 48, 55, 38, 62, 58];
const F_OBJ = [45, 50, 52, 48, 55, 60];

/* Medidas de la gráfica (SVG) */
const CW = 760, CH = 340, CL = 44, CR = 16, CT = 14, CB = 32;
const cx = i => CL + i * (CW - CL - CR) / 5;
const cy = v => CT + (80 - v) / 80 * (CH - CT - CB);

/* Convierte una lista de puntos en una curva suave */
function curve(p) {
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`;
  }
  return d;
}

function farmerChart() {
  const prod = F_PROD.map((v, i) => [cx(i), cy(v)]);
  const obj = F_OBJ.map((v, i) => [cx(i), cy(v)]);
  let grid = '';
  for (let v = 0; v <= 80; v += 20) {
    grid += `<line x1="${CL}" x2="${CW - CR}" y1="${cy(v)}" y2="${cy(v)}" stroke="#e5e7eb" stroke-dasharray="4 4"/>
             <text x="${CL - 8}" y="${cy(v) + 4}" text-anchor="end" font-size="12" fill="#9ca3af">${v}</text>`;
  }
  grid += F_MESES.map((m, i) => `<text x="${cx(i)}" y="${CH - 10}" text-anchor="middle" font-size="12" fill="#9ca3af">${m}</text>`).join('');
  const area = curve(prod) + ` L${cx(5)},${cy(0)} L${cx(0)},${cy(0)} Z`;
  const zonas = F_MESES.map((m, i) => `<rect data-i="${i}" x="${cx(i) - 30}" y="${CT}" width="60" height="${CH - CT - CB}" fill="transparent"/>`).join('');
  return `<div class="f-chart"><svg viewBox="0 0 ${CW} ${CH}" width="100%" id="fSvg">
    <path d="${area}" fill="rgba(34,197,94,.1)"/>${grid}
    <path d="${curve(obj)}" fill="none" stroke="#9ca3af" stroke-width="2" stroke-dasharray="5 4"/>
    <path d="${curve(prod)}" fill="none" stroke="#22c55e" stroke-width="2.5"/>${zonas}
    </svg><div class="f-tip" id="fTip"></div></div>`;
}

function farmerTip(i) {
  const tip = $('fTip');
  if (!tip) return;
  tip.style.left = (cx(i) / CW * 100) + '%';
  tip.style.transform = `translateX(${i >= 4 ? -105 : -10}%)`;
  tip.innerHTML = `<b>${F_MESES[i]}</b><span>Objetivo : ${F_OBJ[i]}</span><span class="g">Producción : ${F_PROD[i]}</span>`;
}

function farmerRender(i) {
  document.querySelectorAll('#fMenu button').forEach((b, k) => b.classList.toggle('on', k === i));
  $('fTitle').textContent = F_MENU[i][1];
  if (i) {
    $('fBody').innerHTML = `<div class="f-card f-empty"><h3>${F_MENU[i][1]}</h3><p>Este módulo está en construcción.</p></div>`;
    return;
  }
  $('fBody').innerHTML =
    `<div class="f-stats">${F_STATS.map(s => `<div class="f-stat"><div><i>${s[0]}</i>${s[1]}</div><b>${s[2]}</b></div>`).join('')}</div>
     <div class="f-grid">
       <div class="f-card"><h3>Producción vs Objetivo (toneladas)</h3>${farmerChart()}</div>
       <div class="f-card"><h3>Actividad Reciente</h3>
         ${F_ACT.map(a => `<div class="f-act"><i class="${a[3]}">${a[0]}</i><div><p>${a[1]}</p><small>${a[2]}</small></div></div>`).join('')}
         <div class="f-prem"><b>Plan Premium Activo</b>Tienes acceso completo a todas las funcionalidades de ARVA.</div>
       </div>
     </div>`;
  farmerTip(5);
  $('fSvg').onmouseover = e => { const r = e.target.closest('rect'); if (r) farmerTip(+r.dataset.i); };
}

function openFarmer(s) {
  $('fName').textContent = s.name;
  $('fName2').textContent = s.name;
  $('fMail').textContent = s.email || '';
  $('fMenu').innerHTML = F_MENU.map((m, i) => `<button data-i="${i}"><span>${m[0]}</span>${m[1]}</button>`).join('');
  farmerRender(0);
  go('farmer');
}
$('fMenu').onclick = e => { const b = e.target.closest('button'); if (b) farmerRender(+b.dataset.i); };
$('fOut').onclick = logout;

/* ---------- ENRUTADOR: cada rol va a su dashboard ---------- */
function route() {
  const s = JSON.parse(sessionStorage.getItem('arva') || 'null');
  if (!s) return go('login');
  s.role === 'agricultor' ? openFarmer(s) : openContador(s);
}
if (sessionStorage.getItem('arva')) route();