import { api } from "./client";

export interface UserDTO {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  direccion: string | null;
  fechaRegistro: string;
}

export const authApi = {
  me: () => api<{ user: UserDTO | null }>("/api/auth/me"),
  login: (email: string, password: string) =>
    api<{ user: UserDTO }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (input: {
    nombre: string;
    email: string;
    password: string;
    telefono?: string;
    direccion?: string;
  }) =>
    api<{ user: UserDTO }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  logout: () => api<{ ok: true }>("/api/auth/logout", { method: "POST" }),
};
