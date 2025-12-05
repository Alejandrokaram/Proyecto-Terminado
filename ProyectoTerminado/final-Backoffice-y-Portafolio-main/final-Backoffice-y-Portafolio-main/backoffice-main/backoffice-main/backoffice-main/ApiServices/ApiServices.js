const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";

export default class WebApiServices {

    // MÉTODO GENERAL PARA PETICIONES
    async request(method, endpoint, data = null, token = null) {
        const headers = {
            ...(data ? { "Content-Type": "application/json" } : {}),
            ...(token ? { "auth-token": token } : {})  // Header correcto
        };

        const options = {
            method,
            headers,
            ...(data ? { body: JSON.stringify(data) } : {})
        };

        try {
            const res = await fetch(API_BASE + endpoint, options);
            const json = await res.json();

            if (!res.ok) {
                console.error(`API ERROR [${res.status}]:`, json);
                return { success: false, message: json.message || "Error desconocido" };
            }

            return json;

        } catch (error) {
            console.error("API ERROR CATCH:", error);
            return { success: false, message: error.message };
        }
    }

    // ===================
    // AUTENTICACIÓN
    // ===================
    async register(data) {
        return await this.request("POST", "/auth/register", {
            name: data.name,
            email: data.email,
            password: data.password,
            itsonId: data.itsonId,
        });
    }

    async login(email, password) {
        return await this.request("POST", "/auth/login", { email, password });
    }

    // ===================
    // PROYECTOS
    // ===================
    async getProjects(token) {
        return await this.request("GET", "/projects", null, token);
    }

    async createProject(token, title, description) {
        return await this.request("POST", "/projects", { title, description }, token);
    }

    async updateProject(token, id, title, description) {
        return await this.request("PUT", `/projects/${id}`, { title, description }, token);
    }

    async deleteProject(token, id) {
        // 🔹 Asegúrate de usar el _id exacto del proyecto
        if (!id) return { success: false, message: "ID del proyecto no proporcionado" };
        return await this.request("DELETE", `/projects/${id}`, null, token);
    }

}


