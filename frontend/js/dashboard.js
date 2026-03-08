const API_URL = "http://localhost:3000";
const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

if (!token) {
  window.location.href = "login.html";
}

if (role === "admin") {
  document.getElementById("adminSection").style.display = "block";
}

function goRegisterAdmin() {
  window.location.href = "register-admin.html";
}

function goLife() {
  const serial = document.getElementById("serialSearch").value;
  window.location.href = `life.html?serial=${serial}`;
}

function toggleForm() {
  const form = document.getElementById("formContainer");
  form.style.display = form.style.display === "none" ? "block" : "none";
}

async function createEquipment() {
  const serial = document.getElementById("serial").value;
  const brand = document.getElementById("brand").value;
  const model = document.getElementById("model").value;
  const images = document.getElementById("images")?.files;
  const forRent = document.getElementById("forRent").checked;
  const rentStatus = document.getElementById("rentStatus").value;
  const message = document.getElementById("message");

  const formData = new FormData();
  formData.append("serial", serial);
  formData.append("brand", brand);
  formData.append("model", model);
  formData.append("forRent", forRent);
  formData.append("rentStatus", rentStatus);

  if (images) {
    for (let i = 0; i < images.length; i++) {
      formData.append("images", images[i]);
    }
  }

  try {
    const response = await fetch(`${API_URL}/api/equipments`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`
      },
      body: formData
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    message.style.color = "green";
    message.textContent = "Equipo creado correctamente";

    document.getElementById("serial").value = "";
    document.getElementById("brand").value = "";
    document.getElementById("model").value = "";
    document.getElementById("images").value = "";

  } catch (error) {
    message.style.color = "red";
    message.textContent = error.message;
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.href = "login.html";
}
async function loadRentalEquipments() {

  const container = document.getElementById("rentalList");

  try {

    const response = await fetch(`${API_URL}/api/equipments/rentals`, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    const equipments = await response.json();

    container.innerHTML = "";

    equipments.forEach(eq => {

      const status = eq.rentStatus === "available"
        ? "<span style='color:green'>Disponible</span>"
        : "<span style='color:red'>Ocupado</span>";

      const image = eq.images.length > 0
        ? `<img src="${API_URL}${eq.images[0]}" width="120">`
        : "Sin imagen";

container.innerHTML += `
  <div style="border:1px solid #ccc; padding:10px; margin-bottom:10px">
    <strong>${eq.serial}</strong><br>
    Marca: ${eq.brand}<br>
    Modelo: ${eq.model}<br>
    Estado: ${status}<br>
    ${image}
    <br><br>

    <button onclick="rentEquipment('${eq.serial}')">
      Alquilar
    </button>

    <button onclick="freeEquipment('${eq.serial}')">
      Liberar
    </button>

  </div>
`;
    });

  } catch (error) {

    container.innerHTML = "Error cargando equipos";

  }

}
async function rentEquipment(serial) {

  try {

    const response = await fetch(`${API_URL}/api/equipments/rent/${serial}`, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    const data = await response.json();

    alert(data.message);

    loadRentalEquipments();

  } catch (error) {

    alert("Error al alquilar equipo");

  }

}


async function freeEquipment(serial) {

  try {

    const response = await fetch(`${API_URL}/api/equipments/free/${serial}`, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    const data = await response.json();

    alert(data.message);

    loadRentalEquipments();

  } catch (error) {

    alert("Error al liberar equipo");

  }

}

/* =========================
CARGAR SOLICITUDES
========================= */
async function loadRentalRequests() {

  const res = await fetch(`${API_URL}/api/rental-requests`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const requests = await res.json();

  const container = document.getElementById("rentalRequests");

  container.innerHTML = "";

  requests.forEach(r => {

    const status =
      r.status === "pending"
        ? "Pendiente"
        : r.status === "approved"
        ? "Aprobado"
        : "Rechazado";

    container.innerHTML += `
    
    <div style="border:1px solid #ccc;padding:10px;margin-bottom:10px">

    <strong>Cliente:</strong> ${r.client.user.name}<br>
    <strong>Empresa:</strong> ${r.client.companyName}<br>
    <strong>Equipo:</strong> ${r.equipment.serial}<br>
    <strong>Estado:</strong> ${status}<br><br>

    ${
      r.status === "pending"
        ? `
        <button onclick="approveRequest('${r._id}')">Aprobar</button>
        <button onclick="rejectRequest('${r._id}')">Rechazar</button>
        `
        : ""
    }

    </div>
    
    `;

  });

}
async function approveRequest(id) {

  const res = await fetch(`${API_URL}/api/rental-requests/approve/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await res.json();

  alert(data.message);

  loadRentalRequests();
  loadRentalEquipments();
  loadEquipments();

}
async function rejectRequest(id) {

  const res = await fetch(`${API_URL}/api/rental-requests/reject/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await res.json();

  alert(data.message);

  loadRentalRequests();

}

function showRentalEquipments() {

  document.getElementById("rentalPanel").style.display = "block";
  document.getElementById("requestsPanel").style.display = "none";

  loadRentalEquipments();

}

function showRentalRequests() {

  document.getElementById("requestsPanel").style.display = "block";
  document.getElementById("rentalPanel").style.display = "none";

  loadRentalRequests();

}