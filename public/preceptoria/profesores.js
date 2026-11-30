const profesorForm = document.getElementById('profesorForm');
const profTableBody = document.getElementById('profTableBody');
const searchProfInput = document.getElementById('searchProfInput');
const emptyProfState = document.getElementById('emptyProfState');
const profFormTitle = document.getElementById('profFormTitle');
const btnProfSubmit = document.getElementById('btnProfSubmit');
const btnProfCancel = document.getElementById('btnProfCancel');
const tempMateria = document.getElementById('tempMateria');
const tempCurso = document.getElementById('tempCurso');
const tempAsignacionesList = document.getElementById('tempAsignacionesList');
const novedadesModal = document.getElementById('novedadesModal');
const modalNovTitle = document.getElementById('modalNovTitle');
const novedadForm = document.getElementById('novedadForm');
const novedadesTableBody = document.getElementById('novedadesTableBody');

let docentes = JSON.parse(localStorage.getItem('preceptoria_planta_docente')) || [];
let editingProfIndex = null;
let currentActiveProfIndexForNov = null;
let currentAsignaciones = []; 

function addTempAsignacion() {
  const materia = tempMateria.value.trim();
  const curso = tempCurso.value.trim().toUpperCase();
  if (!materia || !curso) { alert("Complete materia y curso."); return; }
  currentAsignaciones.push({ materia, curso });
  tempMateria.value = ''; tempCurso.value = ''; tempMateria.focus();
  renderTempAsignaciones();
}

function renderTempAsignaciones() {
  tempAsignacionesList.innerHTML = '';
  if (currentAsignaciones.length === 0) { tempAsignacionesList.innerHTML = `<span style="font-size:0.8rem; color:#94a3b8;">Sin cursos asignados.</span>`; return; }
  currentAsignaciones.forEach((item, index) => {
    const div = document.createElement('div');
    div.className = 'asignacion-item';
    div.innerHTML = `<span><strong>${item.materia}</strong> en <span class="badge-asignacion">${item.curso}</span></span><button type="button" class="btn-action btn-delete" onclick="removeTempAsignacion(${index})"><i class="fa-solid fa-xmark"></i></button>`;
    tempAsignacionesList.appendChild(div);
  });
}

function removeTempAsignacion(index) { currentAsignaciones.splice(index, 1); renderTempAsignaciones(); }

function renderProfesores(filter = '') {
  profTableBody.innerHTML = '';
  const filteredDocentes = docentes.filter(doc => doc.nombre.toLowerCase().includes(filter.toLowerCase()));
  if (filteredDocentes.length === 0) { emptyProfState.style.display = 'block'; return; }
  else { emptyProfState.style.display = 'none'; }
  const currentYear = new Date().getFullYear();
  filteredDocentes.forEach((doc) => {
    const originalIndex = docentes.indexOf(doc);
    const tr = document.createElement('tr');
    const aniosEscuela = currentYear - parseInt(doc.ingreso || currentYear);
    const edad = parseInt(doc.edad || 0);
    const anosFaltantes = 65 - edad;
    let jubilacionTexto = anosFaltantes <= 0 ? `<span style="color:#b91c1c; font-weight:600;">Jubilatorio</span>` : `<span style="color:#16a34a;">~${anosFaltantes} años</span>`;
    let asignacionesHTML = '';
    if (doc.asignaciones && doc.asignaciones.length > 0) {
      doc.asignaciones.forEach(asig => { asignacionesHTML += `<div style="margin-bottom:4px;"><span class="badge-asignacion">${asig.curso}</span> <strong>${asig.materia}</strong></div>`; });
    } else { asignacionesHTML = `<span style="color:#94a3b8; font-size:0.8rem;">Sin cursos</span>`; }
    const novedadesList = doc.novedades || [];
    let novBadgeHTML = novedadesList.length > 0 ? `<span style="background:#fef3c7; color:#b45309; padding:2px 6px; border-radius:4px; font-size:0.75rem; font-weight:600;">${novedadesList.length}</span>` : `<span style="color:#94a3b8; font-size:0.8rem;">0</span>`;
    tr.innerHTML = `
      <td><strong>${doc.nombre}</strong></td>
      <td>${asignacionesHTML}</td>
      <td>Antigüedad: ${aniosEscuela}a<br>Jubilación: ${jubilacionTexto}</td>
      <td>${novBadgeHTML}<br><button class="btn-promote" style="background-color: #d97706; margin-top:5px; padding:4px 8px; font-size:0.75rem;" onclick="openNovedadesModal(${originalIndex})">Novedades</button></td>
      <td><div class="action-buttons"><button class="btn-action btn-edit" onclick="startProfEdit(${originalIndex})"><i class="fa-solid fa-pen-to-square"></i></button><button class="btn-action btn-delete" onclick="deleteProfesor(${originalIndex})"><i class="fa-solid fa-trash-can"></i></button></div></td>
    `;
    profTableBody.appendChild(tr);
  });
}

profesorForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (currentAsignaciones.length === 0) { alert("Cargue al menos un curso y materia."); return; }
  const docenteData = {
    nombre: document.getElementById('profNombre').value.trim(),
    dni: document.getElementById('profDni').value.trim(),
    telefono: document.getElementById('profTelefono').value.trim(),
    edad: document.getElementById('profEdad').value.trim(),
    ingreso: document.getElementById('profIngreso').value.trim(),
    asignaciones: [...currentAsignaciones],
    novedades: editingProfIndex !== null ? docentes[editingProfIndex].novedades || [] : []
  };
  if (editingProfIndex !== null) {
    docentes[editingProfIndex] = docenteData;
    editingProfIndex = null;
    profFormTitle.innerHTML = `<i class="fa-solid fa-user-plus"></i> Registrar Profesor`;
    btnProfSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Guardar Profesor`;
    btnProfCancel.style.display = 'none';
  } else { docentes.push(docenteData); }
  localStorage.setItem('preceptoria_planta_docente', JSON.stringify(docentes));
  profesorForm.reset();
  currentAsignaciones = [];
  renderTempAsignaciones();
  renderProfesores();
});

function startProfEdit(index) {
  const doc = docentes[index];
  document.getElementById('profNombre').value = doc.nombre;
  document.getElementById('profDni').value = doc.dni || '';
  document.getElementById('profTelefono').value = doc.telefono || '';
  document.getElementById('profEdad').value = doc.edad || '';
  document.getElementById('profIngreso').value = doc.ingreso || '';
  currentAsignaciones = doc.asignaciones ? [...doc.asignaciones] : [];
  renderTempAsignaciones();
  editingProfIndex = index;
  profFormTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Editando Docente`;
  btnProfSubmit.innerHTML = `<i class="fa-solid fa-check"></i> Actualizar Docente`;
  btnProfCancel.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelProfEdit() {
  editingProfIndex = null;
  profesorForm.reset();
  currentAsignaciones = [];
  renderTempAsignaciones();
  profFormTitle.innerHTML = `<i class="fa-solid fa-user-plus"></i> Registrar Profesor`;
  btnProfSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Guardar Profesor`;
  btnProfCancel.style.display = 'none';
}

function openNovedadesModal(index) { currentActiveProfIndexForNov = index; modalNovTitle.innerHTML = `Novedades`; renderNovedadesTable(); novedadesModal.style.display = 'flex'; }
function closeNovedadesModal() { novedadesModal.style.display = 'none'; currentActiveProfIndexForNov = null; }

novedadForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const tipo = document.getElementById('novTipo').value;
  const fecha = document.getElementById('novFecha').value;
  const detalle = document.getElementById('novDetalle').value.trim();
  if (!docentes[currentActiveProfIndexForNov].novedades) docentes[currentActiveProfIndexForNov].novedades = [];
  docentes[currentActiveProfIndexForNov].novedades.push({ tipo, fecha, detalle });
  localStorage.setItem('preceptoria_planta_docente', JSON.stringify(docentes));
  document.getElementById('novDetalle').value = '';
  renderNovedadesTable();
  renderProfesores(searchProfInput.value);
});

function renderNovedadesTable() {
  novedadesTableBody.innerHTML = '';
  const doc = docentes[currentActiveProfIndexForNov];
  const list = doc.novedades || [];
  if (list.length === 0) { novedadesTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#94a3b8;">Sin novedades.</td></tr>`; return; }
  list.forEach((nov, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${nov.tipo}</td><td>${nov.fecha}</td><td>${nov.detalle}</td><td><button class="btn-action btn-delete" onclick="deleteNovedad(${index})"><i class="fa-solid fa-trash-can"></i></button></td>`;
    novedadesTableBody.appendChild(tr);
  });
}

function deleteNovedad(novIndex) {
  docentes[currentActiveProfIndexForNov].novedades.splice(novIndex, 1);
  localStorage.setItem('preceptoria_planta_docente', JSON.stringify(docentes));
  renderNovedadesTable();
  renderProfesores(searchProfInput.value);
}

function deleteProfesor(index) {
  if (confirm('¿Desea eliminar el profesor?')) {
    docentes.splice(index, 1);
    if (editingProfIndex === index) cancelProfEdit();
    localStorage.setItem('preceptoria_planta_docente', JSON.stringify(docentes));
    renderProfesores(searchProfInput.value);
  }
}

searchProfInput.addEventListener('input', (e) => renderProfesores(e.target.value));
renderTempAsignaciones();
renderProfesores();