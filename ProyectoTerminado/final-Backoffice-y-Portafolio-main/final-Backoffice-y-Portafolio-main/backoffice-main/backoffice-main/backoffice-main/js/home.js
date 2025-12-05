import WebApiServices from "../ApiServices/ApiServices.js";
const api = new WebApiServices();

document.addEventListener("DOMContentLoaded", () => {

 
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Inicia sesión primero");
    window.location.href = "login.html";
    return;
  }

  const contenedorProyectos = document.getElementById("contenedorProyectos");

  const modal = document.getElementById("modalProyecto");
  const modalTitulo = document.getElementById("modalTitulo");

  const btnNuevoProyecto = document.getElementById("btnNuevoProyecto");
  const btnCancelar = document.getElementById("btnCancelar");
  const btnCerrarSesion = document.getElementById("btnCerrarSesion");

  const formProyecto = document.getElementById("formProyecto");
  const inputTitle = document.getElementById("nombreProyecto");
  const inputDesc = document.getElementById("descripcionProyecto");
  const inputTech = document.getElementById("tecnologiasProyecto");
  const inputImages = document.getElementById("imagenesProyecto");
  const inputRepo = document.getElementById("repoProyecto");

  let editId = null;

  function extractList(resp) {
    if (!resp) return null;
    if (Array.isArray(resp)) return resp;
    if (resp.projects && Array.isArray(resp.projects)) return resp.projects;
    if (resp.data && Array.isArray(resp.data)) return resp.data;
    // Si la API devuelve { success: true, data: { projects: [...] } } u otros anidados:
    if (resp.data && resp.data.projects && Array.isArray(resp.data.projects)) return resp.data.projects;
    return null;
  }

  async function cargarProyectos() {
    contenedorProyectos.innerHTML = "<p>Cargando...</p>";

    const resp = await api.getProjects(token);
    const lista = extractList(resp);

    if (!lista) {
      console.log("Respuesta desconocida de /projects:", resp);
      contenedorProyectos.innerHTML = "<p>Error al cargar proyectos</p>";
      return;
    }

    if (lista.length === 0) {
      contenedorProyectos.innerHTML = "<p>No hay proyectos aún</p>";
      return;
    }

    contenedorProyectos.innerHTML = "";

    lista.forEach(p => {
      // tech puede venir como array o string
      const techArray = Array.isArray(p.tech) ? p.tech : (typeof p.tech === "string" && p.tech.length ? p.tech.split(",").map(t => t.trim()) : []);
      const techText = techArray.length ? techArray.join(", ") : "No especificadas";

      // imágenes puede venir como array, string (coma-sep) o undefined
      let imagesArray = [];
      if (Array.isArray(p.images)) imagesArray = p.images;
      else if (typeof p.images === "string" && p.images.trim()) {
        imagesArray = p.images.split(",").map(i => i.trim()).filter(Boolean);
      }

      const imagesHTML = imagesArray.length
        ? imagesArray.map(src => `<img src="${src}" alt="Imagen proyecto" class="card-image">`).join("")
        : `<p style="opacity:.6;">Sin imágenes</p>`;

      // repo
      const repoLink = p.repo ? `<a href="${p.repo}" target="_blank" class="btn-primary" style="display:inline-block;margin-top:8px;">Repositorio</a>` : "";

      contenedorProyectos.innerHTML += `
        <div class="card">
          <h3>${escapeHtml(p.title || "")}</h3>
          <p class="card-desc">${escapeHtml(p.description || "")}</p>

          <p><strong>Tecnologías:</strong> ${escapeHtml(techText)}</p>

          <div class="card-images">${imagesHTML}</div>

          <div class="card-buttons" style="margin-top:10px;">
            ${repoLink}
            <button class="btn-primary btnEditar" data-id="${p._id}">Editar</button>
            <button class="btn-danger btnEliminar" data-id="${p._id}">Eliminar</button>
          </div>
        </div>
      `;
    });
  }

  // pequeño escape para evitar inyecciones al insertar texto
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  btnNuevoProyecto.addEventListener("click", () => {
    editId = null;

    modalTitulo.textContent = "Nuevo Proyecto";
    formProyecto.reset();
    modal.classList.remove("hidden");
  });

  btnCancelar.addEventListener("click", () => {
    modal.classList.add("hidden");
  });


  contenedorProyectos.addEventListener("click", async (e) => {
    const target = e.target;
    const id = target.dataset.id;

    // ------ ELIMINAR ------
    if (target.classList.contains("btnEliminar")) {
      if (!confirm("¿Eliminar este proyecto?")) return;

      const resp = await api.deleteProject(token, id);

      // Muchas APIs devuelven { message: "..."} o { success: true }
      if (resp && (resp.message || resp.success || resp.deletedCount || resp.status === "ok")) {
        alert("Proyecto eliminado");
        cargarProyectos(); // refrescar
      } else {
        alert(resp.message || "Error al eliminar");
      }
      return;
    }

    // ------ EDITAR ------
    if (target.classList.contains("btnEditar")) {
      editId = id;

      
      const card = target.closest(".card");
      const titleText = card.querySelector("h3")?.textContent || "";
      const descText = card.querySelector(".card-desc")?.textContent || "";

      inputTitle.value = titleText;
      inputDesc.value = descText;

      
      try {
        
        const resp = await api.getProjects(token);
        const lista = extractList(resp);
        const proyecto = Array.isArray(lista) ? lista.find(x => String(x._id) === String(id)) : null;

        if (proyecto) {
          // tech
          if (proyecto.tech) {
            inputTech.value = Array.isArray(proyecto.tech) ? proyecto.tech.join(", ") : proyecto.tech;
          } else {
            inputTech.value = "";
          }

          // images
          if (proyecto.images) {
            inputImages.value = Array.isArray(proyecto.images) ? proyecto.images.join(", ") : proyecto.images;
          } else {
            inputImages.value = "";
          }

          // repo
          inputRepo.value = proyecto.repo || "";
        } else {
          // Si no encontramos el proyecto en la lista, vaciamos campos (no es crítico)
          inputTech.value = "";
          inputImages.value = "";
          inputRepo.value = "";
        }
      } catch (err) {
        // Si algo falla, no bloqueamos la edición
        inputTech.value = "";
        inputImages.value = "";
        inputRepo.value = "";
      }

      modalTitulo.textContent = "Editar Proyecto";
      modal.classList.remove("hidden");
      return;
    }
  });

  formProyecto.addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = inputTitle.value.trim();
    const description = inputDesc.value.trim();
    const techRaw = inputTech.value.trim();
    const imagesRaw = inputImages.value.trim();
    const repo = inputRepo.value.trim();

    const tech = techRaw ? techRaw.split(",").map(t => t.trim()).filter(Boolean) : [];
    const images = imagesRaw ? imagesRaw.split(",").map(i => i.trim()).filter(Boolean) : [];

    if (!title || !description) {
      alert("Completa los campos obligatorios");
      return;
    }

   
    if (editId) {
     
      const resp = await api.updateProject(token, editId, title, description);

      if (resp && (resp.message || resp.success || resp.project)) {
      
        alert("Proyecto actualizado");
        modal.classList.add("hidden");
        cargarProyectos();
      } else {
        alert(resp.message || "Error al actualizar");
      }
      return;
    }

    
    const resp = await api.createProject(token, title, description);

    if (resp && (resp.message || resp.project)) {
      alert("Proyecto creado");
      modal.classList.add("hidden");
      cargarProyectos();
    } else {
      alert(resp.message || "Error al crear");
    }
  });

 
  btnCerrarSesion.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
  });

  
  cargarProyectos();

});
