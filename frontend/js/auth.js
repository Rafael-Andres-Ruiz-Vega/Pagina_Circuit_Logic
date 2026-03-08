/* =========================
   LOGIN
========================= */
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok) {
    document.getElementById("error").innerText = data.message;
    return;
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("role", data.role);
  localStorage.setItem("name", data.name);

  if (data.role === "admin") {
    window.location.href = "dashboard.html";
  } else {
    window.location.href = "client.html";
  }
}

/* =========================
   REGISTER CLIENT
========================= */
async function register() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const phone = document.getElementById("phone").value;
  const companyName = document.getElementById("companyName").value;
  const address = document.getElementById("address").value;

  if (!name || !email || !password || !phone || !companyName ) {
    document.getElementById("error").innerText =
      "Completa todos los campos obligatorios";
    return;
  }

  const res = await fetch("http://localhost:3000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      password,
      phone,
      companyName,
      address
    })
  });

  const data = await res.json();

  if (!res.ok) {
    document.getElementById("error").innerText = data.message;
    return;
  }

  alert("Cliente registrado correctamente ✅");

  window.location.href = "login.html";
}

/* =========================
   NAVIGATION
========================= */
function goToRegister() {
  window.location.href = "register.html";
}

function goToLogin() {
  window.location.href = "login.html";
}