import { pool } from "../../config/db";
import { UserRole } from "../../types/express";

export interface UserRow {
    id: number;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    created_at: Date;
    updated_at: Date;
}

export interface SafeUserRow {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    created_at: Date;
    updated_at: Date;
}

const findByEmail = async (email: string): Promise<UserRow | null> => {
    const result = await pool.query<UserRow>(
        `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
        [email]
    );
    return result.rows[0] || null;
};

const createUser = async (
    name: string,
    email: string,
    hashedPassword: string,
    role: UserRole
): Promise<SafeUserRow> => {
    const result = await pool.query<SafeUserRow>(
        `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
        [name, email, hashedPassword, role]
    );
    return result.rows[0];
};

export const authRepository = {
    findByEmail,
    createUser,
};