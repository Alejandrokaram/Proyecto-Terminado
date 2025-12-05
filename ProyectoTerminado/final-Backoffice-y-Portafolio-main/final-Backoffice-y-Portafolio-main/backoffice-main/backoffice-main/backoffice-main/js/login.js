import WebApiServices from "../ApiServices/ApiServices.js";

const api = new WebApiServices();

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email.includes("@")) {
    alert("Ingresa un correo válido");
    return;
  }

  if (password.length < 6) {
    alert("La contraseña debe tener mínimo 6 caracteres");
    return;
  }

  const result = await api.login(email, password);

  console.log("Respuesta del login:", result);

  // ==============================
  // ✔ VALIDACIÓN CORRECTA SEGÚN TU API
  // ==============================
  if (result.token) {

    // Guardar token
    localStorage.setItem("token", result.token);

    alert("Inicio de sesión exitoso");
    window.location.href = "./home.html";

  } else {
    alert("Credenciales incorrectas");
  }
});
