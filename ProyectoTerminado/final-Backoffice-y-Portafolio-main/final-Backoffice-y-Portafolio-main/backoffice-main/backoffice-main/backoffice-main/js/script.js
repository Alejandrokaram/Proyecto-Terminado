// Control de vistas y sesión (simulado con localStorage)
const logoutBtn = document.getElementById("logoutBtn");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// Si estamos en home.html, bloquear acceso si no hay loggedIn
if (location.pathname.endsWith("home.html")) {
  const loggedIn = localStorage.getItem("loggedIn");
  if (!loggedIn) {
    alert("Acceso denegado. Inicia sesión primero.");
    window.location.href = "login.html";
  }
}

// Registro
if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("newUsername").value;
    const pass = document.getElementById("newPassword").value;
    localStorage.setItem("user", user);
    localStorage.setItem("pass", pass);
    alert("Usuario registrado correctamente");
    window.location.href = "login.html";
  });
}

// Login
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;
    const savedUser = localStorage.getItem("user");
    const savedPass = localStorage.getItem("pass");
    if (user === savedUser && pass === savedPass) {
      localStorage.setItem("loggedIn", "true");
      window.location.href = "home.html";
    } else {
      alert("Usuario o contraseña incorrectos");
    }
  });
}

// Logout
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("loggedIn");
    window.location.href = "login.html";
  });
}
