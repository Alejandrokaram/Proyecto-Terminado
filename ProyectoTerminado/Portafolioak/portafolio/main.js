
const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";

const ITSON_ID = "252605";

const contenedor = document.getElementById("proyectos-container");

async function cargarProyectos() {
  try {
    const respuesta = await fetch(`${API_BASE}/publicProjects/${ITSON_ID}`);

    if (!respuesta.ok) {
      throw new Error("Error al cargar proyectos");
    }

    const data = await respuesta.json();
    console.log("Respuesta de la API:", data);

    let proyectos = [];

    if (Array.isArray(data)) {
      proyectos = data;
    } else if (Array.isArray(data.projects)) {
      proyectos = data.projects;
    } else if (Array.isArray(data.data)) {
      proyectos = data.data;
    } else {
      proyectos = data.projects || data.data || [];
    }

    pintarProyectos(proyectos);

  } catch (error) {
    console.error("ERROR:", error);
    contenedor.innerHTML = "<p>No se pudieron cargar los proyectos.</p>";
  }
}

function pintarProyectos(lista) {
  contenedor.innerHTML = "";

  if (!lista || lista.length === 0) {
    contenedor.innerHTML = "<p>No hay proyectos públicos para este ID.</p>";
    return;
  }

  lista.forEach(function (p) {
    const card = document.createElement("div");
    card.classList.add("card");

    const imageUrl =
      (Array.isArray(p.images) && p.images.length > 0 && p.images[0]) ||
      "https://via.placeholder.com/300";

    const techText = Array.isArray(p.technologies)
      ? p.technologies.join(", ")
      : (p.technologies || "No especificadas");

    card.innerHTML = `
      <img src="${imageUrl}" alt="Imagen del proyecto" />
      <h3>${p.title || "Proyecto sin título"}</h3>
      <p>${p.description || "Este proyecto no tiene descripción."}</p>

      <p><strong>Tecnologías:</strong> ${techText}</p>

      ${
        p.repository
          ? `<a href="${p.repository}" target="_blank" rel="noopener noreferrer">
               Ver repositorio
             </a>`
          : ""
      }
    `;

    contenedor.appendChild(card);
  });
}

cargarProyectos();

