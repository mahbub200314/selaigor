import db from "../config/db";

export interface HowItWorksStep {
  number: number;
  title: string;
  description: string;
}

export interface HowItWorksContent {
  title: string;
  description: string;
  steps: HowItWorksStep[];
}

export async function getHowItWorksContent(): Promise<HowItWorksContent> {
  const [contentRows] = await db.query(
    "SELECT title, description FROM how_it_works_content WHERE id = 1",
  );
  const [stepRows] = await db.query(
    "SELECT step_number AS number, title, description FROM how_it_works_steps ORDER BY step_number",
  );
  const content = (contentRows as Omit<HowItWorksContent, "steps">[])[0];

  if (!content) {
    throw new Error("How It Works content has not been configured.");
  }

  return {
    ...content,
    steps: stepRows as HowItWorksStep[],
  };
}

export async function updateHowItWorksContent(
  content: HowItWorksContent,
): Promise<HowItWorksContent> {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();
    await connection.query(
      "UPDATE how_it_works_content SET title = ?, description = ? WHERE id = 1",
      [content.title, content.description],
    );

    for (const step of content.steps) {
      await connection.query(
        "UPDATE how_it_works_steps SET title = ?, description = ? WHERE step_number = ?",
        [step.title, step.description, step.number],
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return getHowItWorksContent();
}
