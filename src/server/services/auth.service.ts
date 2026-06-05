import bcrypt from "bcryptjs";
import * as clientsRepo from "../repositories/clients.repository";
import { AuthError, ConflictError, ValidationError } from "../domain/errors";
import type { Client } from "../domain/types";

export async function register(input: {
  nombre: string;
  email: string;
  password: string;
  telefono?: string | null;
  direccion?: string | null;
}): Promise<Client> {
  if (input.password.length < 6) {
    throw new ValidationError("La contraseña debe tener al menos 6 caracteres");
  }
  const exists = await clientsRepo.existsByEmail(input.email);
  if (exists) throw new ConflictError("Ya existe una cuenta con ese correo");
  const passwordHash = await bcrypt.hash(input.password, 10);
  return clientsRepo.create({
    nombre: input.nombre,
    email: input.email,
    passwordHash,
    telefono: input.telefono ?? null,
    direccion: input.direccion ?? null,
  });
}

export async function login(email: string, password: string): Promise<Client> {
  const user = await clientsRepo.findByEmailWithPassword(email);
  if (!user || !user.passwordHash) throw new AuthError("Credenciales inválidas");
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new AuthError("Credenciales inválidas");
  const { passwordHash: _ph, ...rest } = user;
  return rest;
}

export async function me(clientId: number): Promise<Client | null> {
  return clientsRepo.findById(clientId);
}
