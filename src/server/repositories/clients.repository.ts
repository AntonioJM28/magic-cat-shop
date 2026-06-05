import { query } from "../db/pool.server";
import type { Client, ClientWithPassword } from "../domain/types";
import { mapClient, mapClientWithPassword } from "./mappers";

export async function findById(id: number): Promise<Client | null> {
  const res = await query(
    `SELECT id_cliente, nombre, email, telefono, direccion, fecha_registro
     FROM clientes WHERE id_cliente = $1`,
    [id],
  );
  return res.rows.length ? mapClient(res.rows[0]) : null;
}

export async function findByEmailWithPassword(
  email: string,
): Promise<ClientWithPassword | null> {
  const res = await query(
    `SELECT id_cliente, nombre, email, telefono, direccion, fecha_registro, password_hash
     FROM clientes WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [email],
  );
  return res.rows.length ? mapClientWithPassword(res.rows[0]) : null;
}

export async function existsByEmail(email: string): Promise<boolean> {
  const res = await query(
    `SELECT 1 FROM clientes WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [email],
  );
  return res.rows.length > 0;
}

export async function create(input: {
  nombre: string;
  email: string;
  passwordHash: string;
  telefono?: string | null;
  direccion?: string | null;
}): Promise<Client> {
  const res = await query(
    `INSERT INTO clientes (nombre, email, telefono, direccion, password_hash, fecha_registro)
     VALUES ($1, $2, $3, $4, $5, NOW())
     RETURNING id_cliente, nombre, email, telefono, direccion, fecha_registro`,
    [
      input.nombre,
      input.email,
      input.telefono ?? null,
      input.direccion ?? null,
      input.passwordHash,
    ],
  );
  return mapClient(res.rows[0]);
}

export async function updateContact(
  id: number,
  input: { telefono?: string | null; direccion?: string | null },
): Promise<void> {
  await query(
    `UPDATE clientes SET telefono = COALESCE($2, telefono), direccion = COALESCE($3, direccion) WHERE id_cliente = $1`,
    [id, input.telefono ?? null, input.direccion ?? null],
  );
}
