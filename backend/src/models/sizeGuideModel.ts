import db from "../config/db";

export interface SizeGuideSection {
  number: number;
  title: string;
  description: string;
}

export interface SizeGuideMeasurement {
  audience: "women" | "kids";
  bodyPart: string;
  howToMeasure: string;
}

export interface SizeGuideContent {
  title: string;
  description: string;
  womenImageUrl: string;
  kidsImageUrl: string;
  sections: SizeGuideSection[];
  measurements: SizeGuideMeasurement[];
}

export async function getSizeGuideContent(): Promise<SizeGuideContent> {
  const [contentRows] = await db.query(
    `SELECT title, description, women_image_url AS womenImageUrl,
            kids_image_url AS kidsImageUrl
     FROM size_guide_content WHERE id = 1`,
  );
  const [sectionRows] = await db.query(
    "SELECT section_number AS number, title, description FROM size_guide_sections ORDER BY section_number",
  );
  const [measurementRows] = await db.query(
    `SELECT audience, body_part AS bodyPart, how_to_measure AS howToMeasure
     FROM size_guide_measurement_points
     ORDER BY FIELD(audience, 'women', 'kids'), sort_order`,
  );
  const content = (
    contentRows as Omit<SizeGuideContent, "sections" | "measurements">[]
  )[0];

  if (!content) {
    throw new Error("Size Guide content has not been configured.");
  }

  return {
    ...content,
    sections: sectionRows as SizeGuideSection[],
    measurements: measurementRows as SizeGuideMeasurement[],
  };
}

export async function updateSizeGuideContent(
  content: Omit<SizeGuideContent, "measurements">,
): Promise<SizeGuideContent> {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();
    await connection.query(
      `UPDATE size_guide_content
       SET title = ?, description = ?, women_image_url = ?, kids_image_url = ?
       WHERE id = 1`,
      [
        content.title,
        content.description,
        content.womenImageUrl,
        content.kidsImageUrl,
      ],
    );

    for (const section of content.sections) {
      await connection.query(
        "UPDATE size_guide_sections SET title = ?, description = ? WHERE section_number = ?",
        [section.title, section.description, section.number],
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return getSizeGuideContent();
}
