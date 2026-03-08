const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

// 🔒 Proteger página
if (!token) {
  window.location.href = "login.html";
}

// 🔹 Redirigir clientes a input de serial solamente
if (role !== "client") {
  // Si no es cliente, puede ir al dashboard normal
  window.location.href = "dashboard.html";
}

// Función para buscar equipo por serial
function searchEquipment() {
  const serialInput = document.getElementById("serialSearch").value.trim();

  if (!serialInput) {
    alert("Ingresa un serial válido");
    return;
  }

  // 🔹 Redirigir a life.html con el serial
  window.location.href = `life.html?serial=${encodeURIComponent(serialInput)}`;
}

// Cerrar sesión
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.href = "login.html";
}

const API_URL = "http://localhost:3000";

async function loadAvailableEquipments() {

  const res = await fetch(`${API_URL}/api/equipments/rentals`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const equipments = await res.json();

  const container = document.getElementById("availableEquipments");

  container.innerHTML = "";

  equipments.forEach(eq => {

    if (eq.rentStatus === "available") {

      const image = eq.images?.length
        ? `<img src="${API_URL}${eq.images[0]}" width="120">`
        : "";

      container.innerHTML += `
      <div style="border:1px solid #ccc;padding:10px;width:200px">
      
      ${image}
      
      <strong>${eq.serial}</strong><br>
      ${eq.brand} ${eq.model}<br><br>

      <button onclick="requestRental('${eq._id}')">
      Solicitar alquiler
      </button>

      </div>
      `;
    }

  });

}

async function requestRental(equipmentId) {

  const res = await fetch(`${API_URL}/api/rental-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ equipmentId })
  });

  const data = await res.json();

  alert(data.message);

}

loadAvailableEquipments();