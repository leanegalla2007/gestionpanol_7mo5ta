const PLAN_MATERIAS = [
  "Matemática", "Física", "Química", "Lengua y Literatura", "Historia", "Geografía", "Inglés Técnico",
  "Sistemas Operativos", "Programación", "Redes Locales", "Hardware / Taller", "Base de Datos",
  "Electrotecnia", "Máquinas Eléctricas", "Instalaciones Eléctricas", "Seguridad Industrial",
  "Termodinámica", "Energías Renovables", "Diseño Asistido (CAD)"
];

const studentForm = document.getElementById('studentForm');
const coursesContainer = document.getElementById('coursesContainer');
const graduatesContainer = document.getElementById('graduatesContainer');
const emptyState = document.getElementById('emptyState');
const emptyGraduates = document.getElementById('emptyGraduates');
const searchInput = document.getElementById('searchInput');
const cursoInput = document.getElementById('curso');
const preceptorInput = document.getElementById('preceptor');
const turnoSelect = document.getElementById('turno');
const especialidadSelect = document.getElementById('especialidad');
const formTitle = document.getElementById('formTitle');
const btnSubmit = document.getElementById('btnSubmit');
const btnCancelEdit = document.getElementById('btnCancelEdit');

const itemsPendientes = document.getElementById('itemsPendientes');
const historyModal = document.getElementById('historyModal');
const historyForm = document.getElementById('historyForm');
const historyFormTitle = document.getElementById('historyFormTitle');
const btnHistorySubmit = document.getElementById('btnHistorySubmit');
const btnHistoryCancel = document.getElementById('btnHistoryCancel');
const editHistoryIndexInput = document.getElementById('editHistoryIndex');

const teachersModal = document.getElementById('teachersModal');
const modalCourseTitle = document.getElementById('modalCourseTitle');
const teacherForm = document.getElementById('teacherForm');
const teachersTableBody = document.getElementById('teachersTableBody');

const pendientesModal = document.getElementById('pendientesModal');

function safeGetStorage(key) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : [];
  } catch (e) {
    console.error(`Error leyendo ${key} de localStorage:`, e);
    return [];
  }
}

function safeSetStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error guardando ${key} en localStorage:`, e);
  }
}

let students = safeGetStorage('preceptoria_alumnos');
let editingIndex = null;
let currentActiveCourseForTeachers = null;
let currentStudentIndexForHistory = null;
let currentStudentIndexForPendientes = null;

function togglePendientesDropdown() {
  const content = document.getElementById('dropdownContent');
  const arrow = document.getElementById('dropdownArrow');
  if (!content || !arrow) return;
  if (content.style.display === 'none') {
    content.style.display = 'block';
    arrow.classList.replace('fa-chevron-down', 'fa-chevron-up');
  } else {
    content.style.display = 'none';
    arrow.classList.replace('fa-chevron-up', 'fa-chevron-down');
  }
}

function updateSelectedPendientesText() {
  if (!itemsPendientes) return;
  const checkedItems = itemsPendientes.querySelectorAll('.materia-row');
  let count = 0;
  checkedItems.forEach(row => {
    const cb = row.querySelector('input[type="checkbox"]');
    if (cb && cb.checked) count++;
  });

  const textSpan = document.getElementById('dropdownSelectedText');
  if (!textSpan) return;
  if (count === 0) {
    textSpan.innerText = "Seleccionar materias...";
    textSpan.style.color = "#64748b";
  } else if (count === 1) {
    textSpan.innerText = "1 materia seleccionada";
    textSpan.style.color = "var(--primary-color)";
  } else {
    textSpan.innerText = `${count} materias seleccionadas`;
    textSpan.style.color = "var(--primary-color)";
  }
}

if (itemsPendientes) {
  PLAN_MATERIAS.forEach(mat => {
    const row = document.createElement('div');
    row.className = 'materia-row';
    row.style.cssText = "display: flex; align-items: center; justify-content: space-between; background: white; padding: 6px 10px; border-radius: 6px; border: 1px solid #e2e8f0; margin-bottom: 5px;";

    const leftDiv = document.createElement('div');
    leftDiv.style.cssText = "display: flex; align-items: center; gap: 8px; cursor: pointer; flex: 1;";

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = mat;
    checkbox.style.cssText = "width: 16px; height: 16px; accent-color: var(--primary-color); cursor: pointer;";
    checkbox.onchange = () => updateSelectedPendientesText();

    const span = document.createElement('span');
    span.innerText = mat;
    span.style.fontSize = "0.88rem";

    leftDiv.onclick = (e) => {
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT') {
        checkbox.checked = !checkbox.checked;
        updateSelectedPendientesText();
      }
    };

    leftDiv.appendChild(checkbox);
    leftDiv.appendChild(span);

    const selectAno = document.createElement('select');
    selectAno.className = 'materia-ano-select';
    selectAno.style.cssText = "width: 110px; padding: 4px 6px; font-size: 0.8rem; border-radius: 4px; border: 1px solid var(--border-color); background: #f8fafc;";

    for (let i = 1; i <= 6; i++) {
      const opt = document.createElement('option');
      opt.value = `${i}° Año`;
      opt.innerText = `${i}° Año`;
      selectAno.appendChild(opt);
    }

    row.appendChild(leftDiv);
    row.appendChild(selectAno);
    itemsPendientes.appendChild(row);
  });
}

function setEspecialidadSafe(esp) {
  if (!esp || !especialidadSelect) return;
  const normalized = esp.trim().toLowerCase();
  for (let opt of especialidadSelect.options) {
    if (opt.value.toLowerCase() === normalized || opt.text.toLowerCase().includes(normalized)) {
      especialidadSelect.value = opt.value;
      return;
    }
  }
}

if (cursoInput) {
  cursoInput.addEventListener('input', () => {
    const val = cursoInput.value.trim().toUpperCase();
    if (!val) {
      if (preceptorInput) preceptorInput.value = "";
      return;
    }

    let preceptores = safeGetStorage('preceptoria_planta_preceptores');
    let preceptorEncontrado = "Preceptor General";
    let especialidadPreceptor = null;
    let turnoPreceptor = null;

    for (let prec of preceptores) {
      if (prec.cursos) {
        const cursoMatch = prec.cursos.find(c => {
          const cursoStr = typeof c === 'string' ? c : (c.curso || '');
          return cursoStr.trim().toUpperCase() === val;
        });
        if (cursoMatch) {
          preceptorEncontrado = prec.nombre;
          if (typeof cursoMatch === 'object') {
            especialidadPreceptor = cursoMatch.especialidad || null;
            turnoPreceptor = cursoMatch.turno || null;
          }
          break;
        }
      }
    }

    if (preceptorInput) preceptorInput.value = preceptorEncontrado;

    const match = val.match(/\d+/);
    const ano = match ? parseInt(match[0], 10) : null;

    if (turnoSelect) {
      if (turnoPreceptor) {
        turnoSelect.value = turnoPreceptor;
      } else if (ano !== null) {
        if (ano === 7) turnoSelect.value = "Vespertino/Noche";
        else if (ano >= 4) turnoSelect.value = "Tarde";
        else turnoSelect.value = "Mañana";
      }
    }

    if (especialidadSelect) {
      if (especialidadPreceptor) {
        setEspecialidadSafe(especialidadPreceptor);
      } else if (ano !== null) {
        if (ano <= 3) {
          especialidadSelect.value = "Ciclo Básico";
        } else {
          if (val.includes("INF") || val.includes("5°") || val.includes("6°")) especialidadSelect.value = "Informática";
          else if (val.includes("ELE")) especialidadSelect.value = "Electromecánica";
          else if (val.includes("REN") || val.includes("ENR")) especialidadSelect.value = "Energías Renovables";
          else especialidadSelect.value = "Informática";
        }
      }
    }
  });
}

function openPendientesModal(index) {
  currentStudentIndexForPendientes = index;
  const s = students[index];
  const titleEl = document.getElementById('modalPendientesTitle');
  if (titleEl && s) titleEl.innerHTML = `<i class="fa-solid fa-folder-open" style="color: #d97706;"></i> Pendientes de: ${s.nombre}`;

  const container = document.getElementById('modalPendientesListContainer');
  if (!container) return;
  container.innerHTML = '';

  const savedPendientes = s ? (s.pendientes || []) : [];

  if (savedPendientes.length === 0) {
    container.innerHTML = `<p style="text-align: center; color: #94a3b8; font-size: 0.9rem; padding: 15px;">Este alumno no tiene materias pendientes registradas.</p>`;
  } else {
    savedPendientes.forEach(item => {
      const materiaNombre = typeof item === 'string' ? item : item.materia;
      const materiaAno = typeof item === 'string' ? '1° Año' : item.ano;

      const itemDiv = document.createElement('div');
      itemDiv.style.cssText = "display: flex; align-items: center; justify-content: space-between; background: white; padding: 8px 12px; border-radius: 6px; border: 1px solid #e2e8f0; font-size: 0.9rem; font-weight: 600; color: #991b1b;";
      itemDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
          <i class="fa-solid fa-table-cells" style="color: #ef4444;"></i>
          <span>${materiaNombre}</span>
        </div>
        <span style="background: #fef2f2; color: #b91c1c; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; border: 1px solid #fecaca;">${materiaAno}</span>
      `;
      container.appendChild(itemDiv);
    });
  }

  if (pendientesModal) pendientesModal.style.display = 'flex';
}

function closePendientesModal() {
  if (pendientesModal) pendientesModal.style.display = 'none';
  currentStudentIndexForPendientes = null;
}

function renderStudents(filter = '') {
  if (!coursesContainer || !graduatesContainer) return;
  coursesContainer.innerHTML = '';
  graduatesContainer.innerHTML = '';
  const filteredStudents = students.filter(student =>
    (student.nombre || '').toLowerCase().includes(filter.toLowerCase()) ||
    (student.dni || '').includes(filter) ||
    (student.telefono || '').includes(filter) ||
    (student.curso || '').toLowerCase().includes(filter.toLowerCase()) ||
    (student.especialidad || '').toLowerCase().includes(filter.toLowerCase()) ||
    (student.preceptor || '').toLowerCase().includes(filter.toLowerCase()) ||
    (student.pendientes && student.pendientes.some(p => {
      const name = typeof p === 'string' ? p : p.materia;
      return (name || '').toLowerCase().includes(filter.toLowerCase());
    }))
  );
  const activeStudents = filteredStudents.filter(s => !s.egresado);
  const graduateStudents = filteredStudents.filter(s => s.egresado);

  if (activeStudents.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
  } else {
    if (emptyState) emptyState.style.display = 'none';
    const groupedByCourse = {};
    activeStudents.forEach((student) => {
      const originalIndex = students.indexOf(student);
      const cursoKey = (student.curso || '').toUpperCase();
      if (!groupedByCourse[cursoKey]) {
        groupedByCourse[cursoKey] = { preceptor: student.preceptor, especialidad: student.especialidad, students: [] };
      }
      groupedByCourse[cursoKey].students.push({ ...student, originalIndex });
    });
    let docentes = safeGetStorage('preceptoria_planta_docente');

    for (const curso in groupedByCourse) {
      const courseData = groupedByCourse[curso];
      const courseSection = document.createElement('div');
      courseSection.className = 'course-section';
      let rowsHTML = '';
      courseData.students.forEach((student) => {
        let badgeClass = 'badge-manana';
        if (student.turno === 'Tarde') badgeClass = 'badge-tarde';
        if (student.turno === 'Vespertino/Noche') badgeClass = 'badge-noche';
        const lockedClass = student.bloqueado ? 'locked-student' : '';
        const lockIcon = student.bloqueado ? 'fa-lock' : 'fa-lock-open';
        const lockTitle = student.bloqueado ? 'Alumno repetidor (Bloqueado)' : 'Marcar repitencia';

        let pendientesCount = (student.pendientes || []).length;
        const folderHTML = `
          <button class="btn-folder" onclick="openPendientesModal(${student.originalIndex})" title="Ver materias pendientes">
            <i class="fa-solid fa-folder"></i> (${pendientesCount})
          </button>
        `;

        const histCount = (student.historial || []).length;
        rowsHTML += `
          <tr class="${lockedClass}">
            <td><strong>${student.nombre}</strong> ${student.bloqueado ? '<span style="font-size:0.7rem; background:#fef3c7; color:#b45309; padding:2px 5px; border-radius:4px; margin-left:5px;"><i class="fa-solid fa-lock"></i> Repite</span>' : ''}</td>
            <td>${student.dni}</td>
            <td><i class="fa-solid fa-phone" style="font-size:0.75rem; color:#64748b;"></i> ${student.telefono}</td>
            <td><span class="badge ${badgeClass}">${student.turno}</span></td>
            <td>${folderHTML}</td>
            <td><button class="btn-action btn-history" onclick="openHistoryModal(${student.originalIndex})"><i class="fa-solid fa-folder-open"></i> (${histCount})</button></td>
            <td>
              <div class="action-buttons">
                <button class="btn-action btn-edit" onclick="startEdit(${student.originalIndex})"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="btn-action btn-lock ${student.bloqueado ? 'locked' : ''}" onclick="toggleLock(${student.originalIndex})" title="${lockTitle}"><i class="fa-solid ${lockIcon}"></i></button>
                <button class="btn-action btn-graduate" onclick="graduateStudent(${student.originalIndex})"><i class="fa-solid fa-user-graduate"></i></button>
                <button class="btn-action btn-delete" onclick="deleteStudent(${student.originalIndex})"><i class="fa-solid fa-trash-can"></i></button>
              </div>
            </td>
          </tr>
        `;
      });

      const specialtyBadge = courseData.especialidad !== 'Ciclo Básico'
        ? `<span class="specialty-tag"><i class="fa-solid fa-gear"></i> ${courseData.especialidad}</span>`
        : `<span class="specialty-tag" style="background:#e2e8f0; color:#475569;">Ciclo Básico</span>`;
      let teachersBannerHTML = '';
      let profesoresDelCurso = [];
      docentes.forEach(doc => {
        if (doc.asignaciones) {
          doc.asignaciones.forEach(asig => {
            if (asig.curso && asig.curso.toUpperCase() === curso.toUpperCase()) {
              profesoresDelCurso.push(`<span><strong>${asig.materia}:</strong> ${doc.nombre}</span>`);
            }
          });
        }
      });
      if (profesoresDelCurso.length > 0) {
        teachersBannerHTML = `<div class="teachers-banner"><i class="fa-solid fa-chalkboard-user"></i> <strong>Equipo Docente:</strong> ${profesoresDelCurso.join(' ')}</div>`;
      }
      courseSection.innerHTML = `
        <div class="course-header">
          <div><strong><i class="fa-solid fa-chalkboard"></i> Curso: ${curso}</strong> ${specialtyBadge} <span style="margin-left: 15px; font-weight: normal; color: #475569;"><i class="fa-solid fa-user-tie"></i> Preceptor/a: <strong>${courseData.preceptor}</strong></span></div>
          <div class="course-actions">
            <button class="btn-teachers" onclick="openTeachersModal('${curso}')"><i class="fa-solid fa-user-gear"></i> Profesores</button>
            <button class="btn-promote" onclick="promoteCourse('${curso}')"><i class="fa-solid fa-arrow-right-arrow-left"></i> Pasar de Curso</button>
          </div>
        </div>
        ${teachersBannerHTML}
        <div class="table-responsive"><table><thead><tr><th>Alumno</th><th>DNI</th><th>Teléfono</th><th>Turno</th><th>Materias Pendientes</th><th>Historial</th><th>Acciones</th></tr></thead><tbody>${rowsHTML}</tbody></table></div>
      `;
      coursesContainer.appendChild(courseSection);
    }
  }

  if (graduateStudents.length === 0) {
    if (emptyGraduates) emptyGraduates.style.display = 'block';
  } else {
    if (emptyGraduates) emptyGraduates.style.display = 'none';
    const groupedByYear = {};
    graduateStudents.forEach((student) => {
      const originalIndex = students.indexOf(student);
      const yearKey = student.anoEgreso || 'Sin año';
      if (!groupedByYear[yearKey]) groupedByYear[yearKey] = [];
      groupedByYear[yearKey].push({ ...student, originalIndex });
    });
    for (const year in groupedByYear) {
      const yearSection = document.createElement('div');
      yearSection.className = 'course-section';
      let gradRows = '';
      groupedByYear[year].forEach((student) => {
        let pendientesCount = (student.pendientes || []).length;
        const folderHTML = `
          <button class="btn-folder" onclick="openPendientesModal(${student.originalIndex})" title="Ver materias pendientes">
            <i class="fa-solid fa-folder"></i> (${pendientesCount})
          </button>
        `;

        gradRows += `
          <tr>
            <td><strong>${student.nombre}</strong></td>
            <td>${student.dni}</td>
            <td>${student.telefono}</td>
            <td>${student.especialidad}</td>
            <td>${folderHTML}</td>
            <td>
              <div class="action-buttons">
                <button class="btn-action btn-edit" onclick="unGraduate(${student.originalIndex})" title="Regresar a activos"><i class="fa-solid fa-rotate-left"></i></button>
                <button class="btn-action btn-delete" onclick="deleteStudent(${student.originalIndex})" title="Eliminar"><i class="fa-solid fa-trash-can"></i></button>
              </div>
            </td>
          </tr>
        `;
      });
      yearSection.innerHTML = `
        <div class="course-header" style="background-color: #f0fdf4; color: #166534;">
          <strong><i class="fa-solid fa-graduation-cap"></i> Promoción Año: ${year}</strong>
          <span style="font-size: 0.8rem; background: #dcfce7; color: #166534; padding: 3px 8px; border-radius: 12px; font-weight: 600;">${groupedByYear[year].length} egresados</span>
        </div>
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Alumno</th>
                <th>DNI</th>
                <th>Teléfono</th>
                <th>Especialidad</th>
                <th>Materias Pendientes</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>${gradRows}</tbody>
          </table>
        </div>
      `;
      graduatesContainer.appendChild(yearSection);
    }
  }
}
if (studentForm) {
  studentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const pendientesSel = [];
    if (itemsPendientes) {
      const rows = itemsPendientes.querySelectorAll('.materia-row');
      rows.forEach(row => {
        const cb = row.querySelector('input[type="checkbox"]');
        const select = row.querySelector('select');
        if (cb && cb.checked) {
          pendientesSel.push({ materia: cb.value, ano: select.value });
        }
      });
    }

    const studentData = {
      curso: cursoInput ? cursoInput.value.trim().toUpperCase() : '',
      preceptor: preceptorInput ? preceptorInput.value : '',
      nombre: document.getElementById('nombre') ? document.getElementById('nombre').value.trim() : '',
      dni: document.getElementById('dni') ? document.getElementById('dni').value.trim() : '',
      telefono: document.getElementById('telefono') ? document.getElementById('telefono').value.trim() : '',
      calle: document.getElementById('calle') ? document.getElementById('calle').value.trim() : '',
      casa: document.getElementById('casa') ? document.getElementById('casa').value.trim() : '',
      turno: turnoSelect ? turnoSelect.value : '',
      especialidad: especialidadSelect ? especialidadSelect.value : '',
      pendientes: pendientesSel,
      historial: editingIndex !== null ? students[editingIndex].historial || [] : [],
      bloqueado: editingIndex !== null ? students[editingIndex].bloqueado : false,
      egresado: editingIndex !== null ? students[editingIndex].egresado : false,
      anoEgreso: editingIndex !== null ? students[editingIndex].anoEgreso : null
    };

    if (editingIndex !== null) {
      students[editingIndex] = studentData;
      editingIndex = null;
      if (formTitle) formTitle.innerHTML = `<i class="fa-solid fa-user-plus"></i> Registrar Alumno`;
      if (btnSubmit) btnSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Guardar Registro`;
      if (btnCancelEdit) btnCancelEdit.style.display = 'none';
    } else {
      students.push(studentData);
    }

    safeSetStorage('preceptoria_alumnos', students);
    studentForm.reset();
    if (itemsPendientes) {
      itemsPendientes.querySelectorAll('.materia-row').forEach(row => {
        row.querySelector('input[type="checkbox"]').checked = false;
        row.querySelector('select').value = "1° Año";
      });
    }
    updateSelectedPendientesText();
    renderStudents();
  });
}

function openHistoryModal(index) {
  currentStudentIndexForHistory = index;
  const s = students[index];
  const nameEl = document.getElementById('modalStudentName');
  if (nameEl && s) nameEl.innerHTML = `<i class="fa-solid fa-folder-open"></i> Historial de: ${s.nombre}`;
  cancelHistoryEdit();
  renderHistoryTables();
  if (historyModal) historyModal.style.display = 'flex';
}

function closeHistoryModal() {
  if (historyModal) historyModal.style.display = 'none';
  currentStudentIndexForHistory = null;
}

if (historyForm) {
  historyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (currentStudentIndexForHistory === null) return;
    const tipo = document.getElementById('histTipo') ? document.getElementById('histTipo').value : '';
    const fecha = document.getElementById('histFecha') ? document.getElementById('histFecha').value : '';
    const detalle = document.getElementById('histDetalle') ? document.getElementById('histDetalle').value.trim() : '';
    const editIdx = editHistoryIndexInput ? editHistoryIndexInput.value : '';
    if (!students[currentStudentIndexForHistory].historial) students[currentStudentIndexForHistory].historial = [];
    if (editIdx !== "") students[currentStudentIndexForHistory].historial[parseInt(editIdx)] = { tipo, fecha, detalle };
    else students[currentStudentIndexForHistory].historial.push({ tipo, fecha, detalle });
    safeSetStorage('preceptoria_alumnos', students);
    cancelHistoryEdit();
    renderHistoryTables();
    renderStudents();
  });
}

function renderHistoryTables() {
  const faltasTbody = document.getElementById('faltasTableBody');
  const actasTbody = document.getElementById('actasTableBody');
  const repeticionTbody = document.getElementById('repeticionTableBody');
  if (!faltasTbody || !actasTbody || !repeticionTbody) return;
  faltasTbody.innerHTML = ''; actasTbody.innerHTML = ''; repeticionTbody.innerHTML = '';
  const list = (currentStudentIndexForHistory !== null && students[currentStudentIndexForHistory]) ? (students[currentStudentIndexForHistory].historial || []) : [];
  let f = 0, a = 0, r = 0;
  list.forEach((item, originalIdx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td style="font-size:0.78rem;">${item.fecha || ''}</td><td style="font-size:0.8rem;">${item.detalle || ''}</td><td><div style="display:flex; gap:2px;"><button class="btn-action btn-edit" onclick="startHistoryEdit(${originalIdx})"><i class="fa-solid fa-pen"></i></button><button class="btn-action btn-delete" onclick="deleteHistoryItem(${originalIdx})"><i class="fa-solid fa-xmark"></i></button></div></td>`;
    if (item.tipo === 'Faltas') { faltasTbody.appendChild(tr); f++; }
    else if (item.tipo === 'Actas') { actasTbody.appendChild(tr); a++; }
    else if (item.tipo === 'Repetición') { repeticionTbody.appendChild(tr); r++; }
  });
  if (f === 0) faltasTbody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#94a3b8; font-size:0.75rem;">Sin registros.</td></tr>`;
  if (a === 0) actasTbody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#94a3b8; font-size:0.75rem;">Sin registros.</td></tr>`;
  if (r === 0) repeticionTbody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#94a3b8; font-size:0.75rem;">Sin registros.</td></tr>`;
}

function startHistoryEdit(historyIdx) {
  if (currentStudentIndexForHistory === null) return;
  const item = students[currentStudentIndexForHistory].historial[historyIdx];
  if (!item) return;
  document.getElementById('histTipo').value = item.tipo;
  document.getElementById('histFecha').value = item.fecha;
  document.getElementById('histDetalle').value = item.detalle;
  editHistoryIndexInput.value = historyIdx;
  if (historyFormTitle) historyFormTitle.innerText = "Editando Registro";
  if (btnHistorySubmit) btnHistorySubmit.innerHTML = `<i class="fa-solid fa-check"></i> Actualizar`;
  if (btnHistoryCancel) btnHistoryCancel.style.display = 'block';
}

function cancelHistoryEdit() {
  if (historyForm) historyForm.reset();
  if (editHistoryIndexInput) editHistoryIndexInput.value = "";
  if (historyFormTitle) historyFormTitle.innerText = "Cargar Nuevo Registro al Historial";
  if (btnHistorySubmit) btnHistorySubmit.innerHTML = `<i class="fa-solid fa-plus"></i> Añadir al Historial`;
  if (btnHistoryCancel) btnHistoryCancel.style.display = 'none';
}

function deleteHistoryItem(historyIdx) {
  if (currentStudentIndexForHistory === null) return;
  if (confirm('¿Desea eliminar este registro?')) {
    students[currentStudentIndexForHistory].historial.splice(historyIdx, 1);
    safeSetStorage('preceptoria_alumnos', students);
    cancelHistoryEdit();
    renderHistoryTables();
    renderStudents();
  }
}
function openTeachersModal(curso) {
  if (!curso) return;
  currentActiveCourseForTeachers = curso.toUpperCase();
  if (modalCourseTitle) modalCourseTitle.innerHTML = `Profesores del Curso: ${currentActiveCourseForTeachers}`;
  cargarDocentesDesdeBD(currentActiveCourseForTeachers);
  renderTeachersTable();
  if (teachersModal) teachersModal.style.display = 'flex';  

}
async function cargarDocentesDesdeBD(cursoActual = '') {
const select = document.getElementById('profesorNombre');
if (!select) return;

const mostrarTodos = document.getElementById('mostrarTodosDocentes')?.checked ?? false;
const matchAnio = String(cursoActual).match(/\d+/);
const anioCurso = matchAnio ? matchAnio[0] : null;

select.innerHTML = `<option value="">Cargando docentes...</option>`;

try {
  const resp = await fetch('/api/docentes');
  if (!resp.ok) throw new Error('No se pudieron obtener los docentes');

  let docentesBD = await resp.json();

  if (!mostrarTodos && anioCurso) {
    docentesBD = docentesBD.filter((doc) => {
      const aniosStr = String(doc.anio_curso ?? '');
      const tokens = aniosStr.split(',').map((t) => t.replace(/\D/g, ''));
      return tokens.includes(anioCurso);
    });
  }

  select.innerHTML = `<option value="">Seleccioná un docente...</option>`;

  docentesBD.forEach((doc) => {
    const nombreCompleto = `${doc.nombre ?? ''} ${doc.apellido ?? ''}`.trim();
    if (!nombreCompleto) return;

    const etiquetaAnio = doc.anio_curso ? ` (${doc.anio_curso})` : '';
    const option = document.createElement('option');
    option.value = nombreCompleto;
    option.textContent = doc.apellido
      ? `${doc.nombre} ${doc.apellido} - Años: ${etiquetaAnio}`
      : `${nombreCompleto}${etiquetaAnio}`;
    option.dataset.id = doc.id ?? '';
    select.appendChild(option);
  });

  if (docentesBD.length === 0) {
    select.innerHTML = `<option value="">No hay docentes registrados para este año</option>`;
  }
} catch (error) {
  console.error('Error al cargar docentes desde la BD:', error);
  select.innerHTML = `<option value="">Error al cargar docentes</option>`;
}
}
function closeTeachersModal() {
  if (teachersModal) teachersModal.style.display = 'none';
  currentActiveCourseForTeachers = null;
}

if (teacherForm) {
  teacherForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentActiveCourseForTeachers) return;
    const materia = document.getElementById('materiaNombre') ? document.getElementById('materiaNombre').value.trim() : '';
    const profesorNombre = document.getElementById('profesorNombre') ? document.getElementById('profesorNombre').value.trim() : '';
    if (!materia || !profesorNombre) return;
    let docentes = safeGetStorage('preceptoria_planta_docente');
    let docenteExistente = docentes.find(d => d.nombre && d.nombre.toLowerCase() === profesorNombre.toLowerCase());
    if (docenteExistente) {
      if (!docenteExistente.asignaciones) docenteExistente.asignaciones = [];
      docenteExistente.asignaciones.push({ materia, curso: currentActiveCourseForTeachers });
    } else {
      docentes.push({ nombre: profesorNombre, dni: '', telefono: '', edad: '', ingreso: '2020', asignaciones: [{ materia, curso: currentActiveCourseForTeachers }], novedades: [] });
    }
    safeSetStorage('preceptoria_planta_docente', docentes);
    document.getElementById('materiaNombre').value = '';
    document.getElementById('profesorNombre').value = '';
    renderTeachersTable();
    renderStudents(searchInput ? searchInput.value : '');
  });
}

function renderTeachersTable() {
  if (!teachersTableBody || !currentActiveCourseForTeachers) return;
  teachersTableBody.innerHTML = '';
  let docentes = safeGetStorage('preceptoria_planta_docente');
  let asignacionesDelCurso = [];
  docentes.forEach((doc, docIndex) => {
    if (doc.asignaciones) {
      doc.asignaciones.forEach((asig, asigIndex) => {
        if (asig.curso && asig.curso.toUpperCase() === currentActiveCourseForTeachers) {
          asignacionesDelCurso.push({ docenteIndex: docIndex, asigIndex: asigIndex, profesor: doc.nombre, materia: asig.materia });
        }
      });
    }
  });
  if (asignacionesDelCurso.length === 0) {
    teachersTableBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#94a3b8;">No hay profesores asignados.</td></tr>`;
    return;
  }
  asignacionesDelCurso.forEach((item) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><strong>${item.materia}</strong></td><td>${item.profesor}</td><td><button class="btn-action btn-delete" onclick="deleteCourseTeacher(${item.docenteIndex}, ${item.asigIndex})"><i class="fa-solid fa-trash-can"></i></button></td>`;
    teachersTableBody.appendChild(tr);
  });
}

function deleteCourseTeacher(docIndex, asigIndex) {
  let docentes = safeGetStorage('preceptoria_planta_docente');
  if (docentes[docIndex] && docentes[docIndex].asignaciones) {
    docentes[docIndex].asignaciones.splice(asigIndex, 1);
    safeSetStorage('preceptoria_planta_docente', docentes);
    renderTeachersTable();
    renderStudents(searchInput ? searchInput.value : '');
  }
}

function promoteCourse(currentCourse) {
  if (!currentCourse) return;
  const targetCourse = prompt(`Ingrese el curso destino para ${currentCourse} (ej: 7° 5°):`, "");
  if (!targetCourse || targetCourse.trim() === "") return;
  const cleanCurrent = currentCourse.trim().toUpperCase();
  const cleanTarget = targetCourse.trim().toUpperCase();
  students.forEach(student => {
    if (!student.egresado && student.curso && student.curso.toUpperCase() === cleanCurrent && !student.bloqueado) student.curso = cleanTarget;
  });
  safeSetStorage('preceptoria_alumnos', students);
  renderStudents();
}

function graduateAllSeventh() {
  const yearInput = prompt("Ingrese el año de egreso:", new Date().getFullYear());
  if (!yearInput) return;
  students.forEach(student => {
    if (!student.egresado && student.curso && student.curso.match(/7[°ºo]?/i) && !student.bloqueado) {
      student.egresado = true;
      student.anoEgreso = yearInput.trim();
    }
  });
  safeSetStorage('preceptoria_alumnos', students);
  renderStudents();
}

function startEdit(index) {
  const student = students[index];
  if (!student) return;
  if (cursoInput) {
    cursoInput.value = student.curso;
    cursoInput.dispatchEvent(new Event('input'));
  }
  if (preceptorInput) preceptorInput.value = student.preceptor;
  if (document.getElementById('nombre')) document.getElementById('nombre').value = student.nombre;
  if (document.getElementById('dni')) document.getElementById('dni').value = student.dni;
  if (document.getElementById('telefono')) document.getElementById('telefono').value = student.telefono;
  if (document.getElementById('calle')) document.getElementById('calle').value = student.calle;
  if (document.getElementById('casa')) document.getElementById('casa').value = student.casa;
  if (turnoSelect) turnoSelect.value = student.turno;
  if (especialidadSelect) especialidadSelect.value = student.especialidad;

  const savedPendientes = student.pendientes || [];
  if (itemsPendientes) {
    itemsPendientes.querySelectorAll('.materia-row').forEach(row => {
      const cb = row.querySelector('input[type="checkbox"]');
      const select = row.querySelector('select');
      const found = savedPendientes.find(p => (typeof p === 'string' ? p : p.materia) === cb.value);

      if (found) {
        cb.checked = true;
        if (typeof found === 'object' && found.ano) {
          select.value = found.ano;
        }
      } else {
        cb.checked = false;
        select.value = "1° Año";
      }
    });
  }

  updateSelectedPendientesText();
  editingIndex = index;
  if (formTitle) formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Editando Alumno`;
  if (btnSubmit) btnSubmit.innerHTML = `<i class="fa-solid fa-check"></i> Actualizar Alumno`;
  if (btnCancelEdit) btnCancelEdit.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEdit() {
  editingIndex = null;
  if (studentForm) studentForm.reset();
  if (itemsPendientes) {
    itemsPendientes.querySelectorAll('.materia-row').forEach(row => {
      row.querySelector('input[type="checkbox"]').checked = false;
      row.querySelector('select').value = "1° Año";
    });
  }
  updateSelectedPendientesText();
  if (formTitle) formTitle.innerHTML = `<i class="fa-solid fa-user-plus"></i> Registrar Alumno`;
  if (btnSubmit) btnSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Guardar Registro`;
  if (btnCancelEdit) btnCancelEdit.style.display = 'none';
}

function graduateStudent(index) {
  const yearInput = prompt("Ingrese el año de egreso:", new Date().getFullYear());
  if (yearInput && students[index]) {
    students[index].egresado = true;
    students[index].anoEgreso = yearInput.trim();
    safeSetStorage('preceptoria_alumnos', students);
    renderStudents(searchInput ? searchInput.value : '');
  }
}

function unGraduate(index) {
  if (students[index]) {
    students[index].egresado = false;
    students[index].anoEgreso = null;
    safeSetStorage('preceptoria_alumnos', students);
    renderStudents(searchInput ? searchInput.value : '');
  }
}

function toggleLock(index) {
  if (students[index]) {
    students[index].bloqueado = !students[index].bloqueado;
    safeSetStorage('preceptoria_alumnos', students);
    renderStudents(searchInput ? searchInput.value : '');
  }
}

function deleteStudent(index) {
  if (students[index] && confirm('¿Desea eliminar el registro?')) {
    students.splice(index, 1);
    if (editingIndex === index) cancelEdit();
    safeSetStorage('preceptoria_alumnos', students);
    renderStudents(searchInput ? searchInput.value : '');
  }
}

window.addEventListener('storage', (e) => {
  if (e.key === 'preceptoria_planta_preceptores' || e.key === 'preceptoria_alumnos') {
    students = safeGetStorage('preceptoria_alumnos');
    renderStudents(searchInput ? searchInput.value : '');
    if (cursoInput && cursoInput.value.trim()) {
      cursoInput.dispatchEvent(new Event('input'));
    }
  }
});

if (searchInput) {
  searchInput.addEventListener('input', (e) => renderStudents(e.target.value));
}

renderStudents();
