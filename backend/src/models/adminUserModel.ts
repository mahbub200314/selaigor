import db from "../config/db";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

export type ManagedRole = "customer" | "manager";

export type AdminUser = RowDataPacket & {
  id: number;
  name: string;
  phone: string;
  email: string;
  profile_image: string | null;
  role: "customer" | "manager" | "admin";
  created_at: Date;
  updated_at: Date;
  order_count: number;
  total_spent: string | number;
};

export async function getUsersForAdmin(): Promise<AdminUser[]> {
  const [rows] = await db.query<AdminUser[]>(
    `SELECT u.id, u.name, u.phone, u.email, u.profile_image, u.role,
            u.created_at, u.updated_at,
            COUNT(o.id) AS order_count,
            COALESCE(SUM(CASE WHEN o.status = 'accepted' THEN o.total_amount ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
  );
  return rows;
}

export async function changeUserRole(
  userId: number,
  role: ManagedRole,
): Promise<boolean> {
  const [result] = await db.execute<ResultSetHeader>(
    "UPDATE users SET role = ? WHERE id = ? AND role <> 'admin'",
    [role, userId],
  );
  return result.affectedRows === 1;
}

export async function deleteUserByAdmin(userId: number): Promise<boolean> {
  // Orders are retained; deleting an account that owns orders would break their audit trail.
  const [result] = await db.execute<ResultSetHeader>(
    "DELETE FROM users WHERE id = ? AND role <> 'admin'",
    [userId],
  );
  return result.affectedRows === 1;
}
