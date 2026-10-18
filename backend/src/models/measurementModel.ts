import db from "../config/db";

export type MeasurementSubmissionInput = {
  productId: number;
  customerReference?: string;
  selectionType: "standard" | "custom";
  standardSize?: string;
  unit?: "in" | "cm";
  measurements?: Record<string, number>;
  referencePhotoUrl?: string;
};

export async function createMeasurementSubmission(input: MeasurementSubmissionInput) {
  const [productRows] = await db.query(
    "SELECT id, supports_custom_measurement, measurement_profile_id FROM products WHERE id = ?",
    [input.productId],
  );
  const product = (productRows as any[])[0];
  if (!product) return { error: "PRODUCT_NOT_FOUND" as const };

  if (input.selectionType === "standard") {
    if (!input.standardSize) return { error: "STANDARD_SIZE_REQUIRED" as const };
    const [sizes] = await db.query(
      "SELECT id FROM product_sizes WHERE product_id = ? AND size_label = ?",
      [input.productId, input.standardSize],
    );
    if ((sizes as any[]).length === 0) return { error: "INVALID_STANDARD_SIZE" as const };
  }

  if (input.selectionType === "custom") {
    if (!product.supports_custom_measurement || !product.measurement_profile_id) {
      return { error: "CUSTOM_MEASUREMENT_NOT_AVAILABLE" as const };
    }
    const [fields] = await db.query(
      "SELECT field_key FROM measurement_profile_fields WHERE profile_id = ? AND is_required = 1",
      [product.measurement_profile_id],
    );
    const measurements = input.measurements ?? {};
    const missing = (fields as any[])
      .map((field) => field.field_key)
      .filter((key) => !Number.isFinite(Number(measurements[key])) || Number(measurements[key]) <= 0);
    if (missing.length) return { error: "MISSING_MEASUREMENTS" as const, fields: missing };
  }

  const [result] = await db.query(
    `INSERT INTO measurement_submissions
      (product_id, customer_reference, selection_type, standard_size, unit, measurements, reference_photo_url, confirmed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
    [
      input.productId,
      input.customerReference ?? null,
      input.selectionType,
      input.selectionType === "standard" ? input.standardSize : null,
      input.unit ?? "in",
      input.selectionType === "custom" ? JSON.stringify(input.measurements ?? {}) : null,
      input.referencePhotoUrl ?? null,
    ],
  );
  return { id: (result as any).insertId };
}
