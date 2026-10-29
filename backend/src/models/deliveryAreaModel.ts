import db from "../config/db";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

type DeliveryAreaRow = RowDataPacket & {
  id: number;
  division: string;
  district: string;
  delivery_charge: string | number | null;
  is_available: number;
};

function presentDeliveryArea(row: DeliveryAreaRow) {
  return {
    id: row.id,
    division: row.division,
    district: row.district,
    deliveryCharge: row.delivery_charge === null ? null : Number(row.delivery_charge),
    isAvailable: Boolean(row.is_available),
  };
}

export async function getDeliveryAreas() {
  const [rows] = await db.query<DeliveryAreaRow[]>(
    `SELECT id, division, district, delivery_charge, is_available
     FROM delivery_areas
     ORDER BY division, district`,
  );
  return rows.map(presentDeliveryArea);
}

export async function updateDeliveryArea(
  id: number,
  deliveryCharge: number | null,
  isAvailable: boolean,
): Promise<boolean> {
  const [result] = await db.execute<ResultSetHeader>(
    `UPDATE delivery_areas
     SET delivery_charge = ?, is_available = ?
     WHERE id = ?`,
    [deliveryCharge, isAvailable, id],
  );
  if (result.affectedRows === 1) return true;

  const [rows] = await db.execute<Array<RowDataPacket & { id: number }>>(
    "SELECT id FROM delivery_areas WHERE id = ? LIMIT 1",
    [id],
  );
  return rows.length > 0;
}
