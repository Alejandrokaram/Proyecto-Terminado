import WebApiServices from "../ApiServices/ApiServices.js";

const api = new WebApiServices();

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("newName").value.trim();
  const email = document.getElementById("newEmail").value.trim();
  const password = document.getElementById("newPassword").value.trim();
  const itsonId = document.getElementById("newItsonId").value.trim();

  // VALIDACIONES
  if (name.length < 6) return alert("El nombre debe tener al menos 6 caracteres.");
  if (!email.includes("@")) return alert("Correo inválido.");
  if (password.length < 6) return alert("La contraseña debe tener mínimo 6 caracteres.");
  if (!/^[0-9]{6}$/.test(itsonId)) return alert("El ID ITSON debe tener exactamente 6 números.");

  // LLAMADA A LA API
  const result = await api.register({ name, email, password, itsonId });
console.log("REGISTER RESPONSE:", result);

if (
  result &&
  result !== null &&
  !result.error && 
  !String(result.message).toLowerCase().includes("error")
) {
  alert("Registro exitoso. Ahora inicia sesión.");
  window.location.href = "login.html";
} else {
  alert(result?.message || "Error al registrarse.");
}

});
