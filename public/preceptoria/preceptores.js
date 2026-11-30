const preceptorForm = document.getElementById('preceptorForm');
const precTableBody = document.getElementById('precTableBody');
const searchPrecInput = document.getElementById('searchPrecInput');
const emptyPrecState = document.getElementById('emptyPrecState');
const precFormTitle = document.getElementById('precFormTitle');
const btnPrecSubmit = document.getElementById('btnPrecSubmit');
const btnPrecCancel = document.getElementById('btnPrecCancel');
const tempCursoPrec = document.getElementById('tempCursoPrec');
const tempTurnoPrec = document.getElementById('tempTurnoPrec');
const tempCursosList = document.getElementById('tempCursosList');
const novedadesPrecModal = document.getElementById('novedadesPrecModal');
const modalPrecNovTitle = document.getElementById('modalPrecNovTitle');
const novedadPrecForm = document.getElementById('novedadPrecForm');
const novedadesPrecTableBody = document.getElementById('novedadesPrecTableBody');

let preceptores = JSON.parse(localStorage.getItem('preceptoria_planta_preceptores')) || [];
let editingPrecIndex = null;
let currentActivePrecIndexForNov = null;
let currentCursosCargo = []; 

function addTempCursoPrec() {
  const curso = tempCursoPrec.value.trim().toUpperCase();
  const turno = tempTurnoPrec.value;
  if (!curso) { alert("Por favor ingrese un curso."); return; }
  currentCursosCargo.push({ curso, turno });
  tempCursoPrec.value = ''; tempCursoPrec.focus();
  renderTempCursos();
}

function renderTempCursos() {
  tempCursosList.innerHTML = '';
  if (currentCursosCargo.length === 0) { tempCursosList.innerHTML = `<span style="font-size:0.8rem; color:#94a3b8;">Sin cursos asignados.</span>`; return; }
  currentCursosCargo.forEach((item, index) => {
    const div = document.createElement('div');
    div.className = 'asignacion-item';
    div.innerHTML = `<span><span class="badge-asignacion">${item.curso}</span> (${item.turno})</span><button type="button" class="btn-action btn-delete" onclick="removeTempCurso(${index})"><i class="fa-solid fa-xmark"></i></button>`;
    tempCursosList.appendChild(div);
  });
}

function removeTempCurso(index) { currentCursosCargo.splice(index, 1); renderTempCursos(); }

function renderPreceptores(filter = '') {
  precTableBody.innerHTML = '';
  const filtered = preceptores.filter(doc => doc.nombre.toLowerCase().includes(filter.toLowerCase()));
  if (filtered.length === 0) { emptyPrecState.style.display = 'block'; return; }
  else { emptyPrecState.style.display = 'none'; }
  const currentYear = new Date().getFullYear();
  filtered.forEach((doc) => {
    const originalIndex = preceptores.indexOf(doc);
    const tr = document.createElement('tr');
    const aniosEscuela = currentYear - parseInt(doc.ingreso || currentYear);
    const edad = parseInt(doc.edad || 0);
    const anosFaltantes = 65 - edad;
    let jubilacionTexto = anosFaltantes <= 0 ? `<span style="color:#b91c1c; font-weight:600;">Jubilatorio</span>` : `<span style="color:#16a34a;">~${anosFaltantes} años</span>`;
    let cursosHTML = '';
    if (doc.cursos && doc.cursos.length > 0) {
      doc.cursos.forEach(c => {
        const cursoNombre = typeof c === 'string' ? c : c.curso;
        const cursoTurno = typeof c === 'string' ? 'Mañana' : c.turno;
        cursosHTML += `<div style="margin-bottom:3px;"><span class="badge-asignacion">${cursoNombre}</span> <small style="color:#64748b;">(${cursoTurno})</small></div>`;
      });
    } else { cursosHTML = `<span style="color:#94a3b8; font-size:0.8rem;">Sin cursos</span>`; }
    const novedadesList = doc.novedades || [];
    let novBadgeHTML = novedadesList.length > 0 ? `<span style="background:#fef3c7; color:#b45309; padding:2px 6px; border-radius:4px; font-size:0.75rem; font-weight:600;">${novedadesList.length}</span>` : `<span style="color:#94a3b8; font-size:0.8rem;">0</span>`;
    tr.innerHTML = `
      <td><strong>${doc.nombre}</strong></td>
      <td>${cursosHTML}</td>
      <td>Antigüedad: ${aniosEscuela}a<br>Jubilación: ${jubilacionTexto}</td>
      <td>${novBadgeHTML}<br><button class="btn-promote" style="background-color: #d97706; margin-top:5px; padding:4px 8px; font-size:0.75rem;" onclick="openPrecNovedadesModal(${originalIndex})">Novedades</button></td>
      <td><div class="action-buttons"><button class="btn-action btn-edit" onclick="startPrecEdit(${originalIndex})"><i class="fa-solid fa-pen-to-square"></i></button><button class="btn-action btn-delete" onclick="deletePreceptor(${originalIndex})"><i class="fa-solid fa-trash-can"></i></button></div></td>
    `;
    precTableBody.appendChild(tr);
  });
}

preceptorForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (currentCursosCargo.length === 0) { alert("Cargue al menos un curso a cargo."); return; }
  const preceptorNombre = document.getElementById('precNombre').value.trim();
  const preceptorData = {
    nombre: preceptorNombre,
    dni: document.getElementById('precDni').value.trim(),
    telefono: document.getElementById('precTelefono').value.trim(),
    edad: document.getElementById('precEdad').value.trim(),
    ingreso: document.getElementById('precIngreso').value.trim(),
    cursos: [...currentCursosCargo],
    novedades: editingPrecIndex !== null ? preceptores[editingPrecIndex].novedades || [] : []
  };
  if (editingPrecIndex !== null) {
    preceptores[editingPrecIndex] = preceptorData;
    editingPrecIndex = null;
    precFormTitle.innerHTML = `<i class="fa-solid fa-user-plus"></i> Registrar Preceptor/a`;
    btnPrecSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Guardar Preceptor`;
    btnPrecCancel.style.display = 'none';
  } else { preceptores.push(preceptorData); }
  localStorage.setItem('preceptoria_planta_preceptores', JSON.stringify(preceptores));
  let students = JSON.parse(localStorage.getItem('preceptoria_alumnos')) || [];
  let actualizado = false;
  students.forEach(student => {
    if (preceptorData.cursos.some(c => { const cName = typeof c === 'string' ? c : c.curso; return cName.trim().toUpperCase() === student.curso.trim().toUpperCase(); })) {
      student.preceptor = preceptorNombre;
      actualizado = true;
    }
  });
  if (actualizado) localStorage.setItem('preceptoria_alumnos', JSON.stringify(students));
  preceptorForm.reset();
  currentCursosCargo = [];
  renderTempCursos();
  renderPreceptores();
});

function startPrecEdit(index) {
  const doc = preceptores[index];
  document.getElementById('precNombre').value = doc.nombre;
  document.getElementById('precDni').value = doc.dni || '';
  document.getElementById('precTelefono').value = doc.telefono || '';
  document.getElementById('precEdad').value = doc.edad || '';
  document.getElementById('precIngreso').value = doc.ingreso || '';
  currentCursosCargo = doc.cursos ? doc.cursos.map(c => typeof c === 'string' ? { curso: c, turno: 'Mañana' } : c) : [];
  renderTempCursos();
  editingPrecIndex = index;
  precFormTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Editando Preceptor/a`;
  btnPrecSubmit.innerHTML = `<i class="fa-solid fa-check"></i> Actualizar Preceptor`;
  btnPrecCancel.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelPrecEdit() {
  editingPrecIndex = null;
  preceptorForm.reset();
  currentCursosCargo = [];
  renderTempCursos();
  precFormTitle.innerHTML = `<i class="fa-solid fa-user-plus"></i> Registrar Preceptor/a`;
  btnPrecSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Guardar Preceptor`;
  btnPrecCancel.style.display = 'none';
}

function openPrecNovedadesModal(index) { currentActivePrecIndexForNov = index; modalPrecNovTitle.innerHTML = `Novedades`; renderPrecNovedadesTable(); novedadesPrecModal.style.display = 'flex'; }
function closePrecNovedadesModal() { novedadesPrecModal.style.display = 'none'; currentActivePrecIndexForNov = null; }

novedadPrecForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const tipo = document.getElementById('novPrecTipo').value;
  const fecha = document.getElementById('novPrecFecha').value;
  const detalle = document.getElementById('novPrecDetalle').value.trim();
  if (!preceptores[currentActivePrecIndexForNov].novedades) preceptores[currentActivePrecIndexForNov].novedades = [];
  preceptores[currentActivePrecIndexForNov].novedades.push({ tipo, fecha, detalle });
  localStorage.setItem('preceptoria_planta_preceptores', JSON.stringify(preceptores));
  document.getElementById('novPrecDetalle').value = '';
  renderPrecNovedadesTable();
  renderPreceptores(searchPrecInput.value);
});

function renderPrecNovedadesTable() {
  novedadesPrecTableBody.innerHTML = '';
  const doc = preceptores[currentActivePrecIndexForNov];
  const list = doc.novedades || [];
  if (list.length === 0) { novedadesPrecTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#94a3b8;">Sin novedades.</td></tr>`; return; }
  list.forEach((nov, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${nov.tipo}</td><td>${nov.fecha}</td><td>${nov.detalle}</td><td><button class="btn-action btn-delete" onclick="deletePrecNovedad(${index})"><i class="fa-solid fa-trash-can"></i></button></td>`;
    novedadesPrecTableBody.appendChild(tr);
  });
}

function deletePrecNovedad(novIndex) {
  preceptores[currentActivePrecIndexForNov].novedades.splice(novIndex, 1);
  localStorage.setItem('preceptoria_planta_preceptores', JSON.stringify(preceptores));
  renderPrecNovedadesTable();
  renderPreceptores(searchPrecInput.value);
}

function deletePreceptor(index) {
  if (confirm('¿Desea eliminar este preceptor?')) {
    preceptores.splice(index, 1);
    if (editingPrecIndex === index) cancelPrecEdit();
    localStorage.setItem('preceptoria_planta_preceptores', JSON.stringify(preceptores));
    renderPreceptores(searchPrecInput.value);
  }
}

searchPrecInput.addEventListener('input', (e) => renderPreceptores(e.target.value));
renderTempCursos();
renderPreceptores();