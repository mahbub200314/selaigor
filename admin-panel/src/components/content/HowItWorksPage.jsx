import { useState } from "react";

export default function HowItWorksPage({ content, saveContent }) {
  const [editedContent, setEditedContent] = useState(null);
  const form = editedContent || content;
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateStep(index, field, value) {
    setEditedContent((current) => {
      const source = current || content;
      return {
        ...source,
        steps: source.steps.map((step, stepIndex) =>
          stepIndex === index ? { ...step, [field]: value } : step
        ),
      };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const savedContent = await saveContent(form);
      setEditedContent(savedContent || form);
    } catch (saveError) {
      setError(saveError?.message || "Failed to save How Selaigor Works content.");
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return (
      <section className="rounded-2xl border border-slate-100 bg-white p-6 text-sm text-slate-500">
        Loading How Selaigor Works content…
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-6">
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">How Selaigor Works</h2>
        <p className="mt-1 text-xs text-slate-500">
          Edit the heading and all five steps shown on the homepage and guide page.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="label">
          Section title
          <input
            maxLength="200"
            onChange={(event) => setEditedContent({ ...form, title: event.target.value })}
            required
            value={form.title}
          />
        </label>

        <label className="label">
          Introductory text
          <textarea
            maxLength="1000"
            onChange={(event) => setEditedContent({ ...form, description: event.target.value })}
            required
            rows="3"
            value={form.description}
          />
        </label>

        {form.steps.map((step, index) => (
          <fieldset
            className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2"
            key={step.number}
          >
            <legend className="px-2 text-sm font-bold text-indigo-700">Step {step.number}</legend>
            <label className="label sm:col-span-2">
              Step title
              <input
                maxLength="200"
                onChange={(event) => updateStep(index, "title", event.target.value)}
                required
                value={step.title}
              />
            </label>
            <label className="label sm:col-span-2">
              Step description
              <textarea
                maxLength="1000"
                onChange={(event) => updateStep(index, "description", event.target.value)}
                required
                rows="3"
                value={step.description}
              />
            </label>
          </fieldset>
        ))}

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
            {error}
          </p>
        )}

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button className="btn-primary" disabled={saving} type="submit">
            {saving ? "Saving…" : "Save How Selaigor Works"}
          </button>
        </div>
      </form>
    </section>
  );
}
