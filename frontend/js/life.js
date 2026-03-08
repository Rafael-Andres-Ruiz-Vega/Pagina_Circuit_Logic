const params = new URLSearchParams(window.location.search);
const serial = params.get("serial");
const token = localStorage.getItem("token");
const role = localStorage.getItem("role");
const API_URL = "http://localhost:3000";

// 🔒 Proteger página
if (!token) {
  window.location.href = "login.html";
}

// Elementos del DOM
const serialEl = document.getElementById("serial");
const brandEl = document.getElementById("brand");
const modelEl = document.getElementById("model");
const equipmentImagesEl = document.getElementById("equipmentImages");
const maintenanceListEl = document.getElementById("maintenanceList");
const clientNameEl = document.getElementById("clientName");
const newMaintenanceFormEl = document.getElementById("newMaintenanceForm");

function showLoading() {
  if (serialEl) serialEl.textContent = "Cargando...";
  if (brandEl) brandEl.textContent = "Cargando...";
  if (modelEl) modelEl.textContent = "Cargando...";
  if (clientNameEl) clientNameEl.textContent = "Cargando...";
  if (maintenanceListEl) maintenanceListEl.innerHTML = "<li>Cargando...</li>";
  if (equipmentImagesEl) equipmentImagesEl.style.display = "none";
}

// ==============================
// Cargar hoja de vida
// ==============================
async function loadLife() {
  showLoading();

  try {
    const endpoint =
      role === "admin"
        ? `${API_URL}/api/life/${serial}`
        : `${API_URL}/api/public/life/${serial}`;

    const res = await fetch(endpoint, {
      headers: role === "admin" ? { Authorization: `Bearer ${token}` } : {},
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Error al cargar la hoja de vida");

    // Datos del equipo
    if (serialEl) serialEl.textContent = data.equipment.serial || "No registrado";
    if (brandEl) brandEl.textContent = data.equipment.brand || "No registrado";
    if (modelEl) modelEl.textContent = data.equipment.model || "No registrado";

    // Mostrar todas las imágenes
    if (equipmentImagesEl) equipmentImagesEl.innerHTML = "";
    if (data.equipment.images && data.equipment.images.length > 0) {
      data.equipment.images.forEach((img) => {
        const imgEl = document.createElement("img");
        imgEl.src = `${API_URL}${img}`;
        imgEl.alt = "Imagen del equipo";
        imgEl.style.maxWidth = "200px";
        imgEl.style.borderRadius = "8px";
        equipmentImagesEl.appendChild(imgEl);
      });
      equipmentImagesEl.style.display = "flex";
    } else if (equipmentImagesEl) {
      equipmentImagesEl.style.display = "none";
    }

    // Cliente


    // Mantenimientos
    if (!data.maintenances || data.maintenances.length === 0) {
      if (maintenanceListEl)
        maintenanceListEl.innerHTML = "<li>No hay mantenimientos registrados</li>";
    } else if (maintenanceListEl) {
      maintenanceListEl.innerHTML = "";
      data.maintenances.forEach((m) => {
        const li = document.createElement("li");
        li.innerHTML = `
          <p><b>Fecha ingreso:</b> ${new Date(m.dateIn).toLocaleDateString()}</p>
          <p><b>Falla:</b> ${m.failure}</p>
          <p><b>Diagnóstico:</b> ${m.diagnosis}</p>
          <p><b>Trabajo realizado:</b> ${m.workDone}</p>
          <p><b>Técnico:</b> ${m.technician}</p>
          <hr/>
        `;
        maintenanceListEl.appendChild(li);
      });
    }

    // Mostrar formulario de mantenimiento solo para admin
    if (role === "admin" && newMaintenanceFormEl) {
      newMaintenanceFormEl.style.display = "block";
    } else if (newMaintenanceFormEl) {
      newMaintenanceFormEl.style.display = "none";
    }

  } catch (error) {
    if (maintenanceListEl)
      maintenanceListEl.innerHTML = `<li style="color:red;">${error.message}</li>`;
  }
}

// ==============================
// Crear mantenimiento (solo admin)
// ==============================
async function createMaintenance() {
  const failure = document.getElementById("failure")?.value;
  const diagnosis = document.getElementById("diagnosis")?.value;
  const workDone = document.getElementById("workDone")?.value;
  const technician = document.getElementById("technician")?.value;
  const messageEl = document.getElementById("maintenanceMessage");

  if (!failure || !workDone) {
    if (messageEl) {
      messageEl.style.color = "red";
      messageEl.textContent = "Falla y trabajo realizado son obligatorios";
    }
    return;
  }

  try {
    const response = await fetch(`${API_URL}/api/maintenance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        serial,
        failure,
        diagnosis,
        workDone,
        technician,
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    if (messageEl) {
      messageEl.style.color = "green";
      messageEl.textContent = "Mantenimiento agregado correctamente";
    }

    ["failure", "diagnosis", "workDone", "technician"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });

    loadLife();
  } catch (error) {
    if (messageEl) {
      messageEl.style.color = "red";
      messageEl.textContent = error.message;
    }
  }
}

// ==============================
// Botón volver atrás
// ==============================
function goBack() {
  if (document.referrer) {
    window.history.back();
  } else {
    window.location.href = role === "admin" ? "dashboard.html" : "client.html";
  }
}

// ==============================
// Cerrar sesión
// ==============================
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.href = "login.html";
}

// ==============================
// Descargar PDF
// ==============================
async function downloadPDF() {
  try {
    const endpoint =
      role === "admin"
        ? `${API_URL}/api/life/${serial}/pdf`
        : `${API_URL}/api/life/${serial}/pdf`;

    const res = await fetch(endpoint, {
      headers: role === "admin" ? { Authorization: `Bearer ${token}` } : { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error("Error al generar el PDF");

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HojaVida-${serial}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    alert(error.message);
  }
}

// ==============================
// Inicializar
// ==============================
loadLife();

// Botón de volver al dashboard
const backButton = document.getElementById("backButton");
if (backButton) backButton.addEventListener("click", goBack);

// Botón de descargar PDF
const pdfButton = document.getElementById("downloadPDF");
if (pdfButton) pdfButton.addEventListener("click", downloadPDF);