"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";

export default function EditHowItWorksPage() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    async function loadContent() {
      try {
        const response = await api.get("/how-it-works");
        const data = response.data?.data;
        if (!data || !Array.isArray(data.steps) || data.steps.length !== 5) {
          throw new Error("Unexpected How It Works content response.");
        }
        setContent(data);
      } catch (loadError) {
        console.error("Unable to load How It Works for editing:", loadError);
        setError(loadError.response?.data?.message || loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadContent();
  }, []);

  function updateStep(index, field, value) {
    setContent((current) => ({
      ...current,
      steps: current.steps.map((step, stepIndex) =>
        stepIndex === index ? { ...step, [field]: value } : step,
      ),
    }));
  }

  async function saveContent(event) {
    event.preventDefault();
    const token = sessionStorage.getItem("authToken");
    if (!token) {
      setError("Sign in with an admin or manager account to save changes.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await api.put("/how-it-works/admin", content, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setContent(response.data.data);
      setNotice("How It Works content updated successfully.");
    } catch (saveError) {
      console.error("Unable to save How It Works content:", saveError);
      setError(
        saveError.response?.data?.message ||
          "Could not save How It Works content.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-plum sm:px-6">
      <h1 className="font-serif text-4xl">Edit How It Works</h1>
      <p className="mt-2 text-sm text-plum/65">
        Changes are shown on the public guide and homepage.
      </p>

      {error && (
        <p className="mt-5 border border-rose-200 bg-rose-50 p-4 text-sm text-burgundy" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="mt-5 border border-green-200 bg-green-50 p-4 text-sm text-green-800" role="status">
          {notice}
        </p>
      )}

      {loading ? (
        <p className="mt-8">Loading content…</p>
      ) : content ? (
        <form className="mt-8 space-y-6" onSubmit={saveContent}>
          <label className="block text-sm font-semibold">
            Page title
            <input
              className="mt-2 w-full border border-plum/20 bg-white px-4 py-3 font-normal outline-none focus:border-burgundy"
              maxLength={200}
              onChange={(event) =>
                setContent({ ...content, title: event.target.value })
              }
              required
              value={content.title}
            />
          </label>

          <label className="block text-sm font-semibold">
            Introductory text
            <textarea
              className="mt-2 min-h-24 w-full border border-plum/20 bg-white px-4 py-3 font-normal outline-none focus:border-burgundy"
              maxLength={1000}
              onChange={(event) =>
                setContent({ ...content, description: event.target.value })
              }
              required
              value={content.description}
            />
          </label>

          {content.steps.map((step, index) => (
            <fieldset
              className="grid gap-4 border border-plum/15 bg-white p-5 sm:grid-cols-2"
              key={step.number}
            >
              <legend className="px-2 font-serif text-xl">
                Step {step.number}
              </legend>
              <label className="text-sm font-semibold">
                Step title
                <input
                  className="mt-2 w-full border border-plum/20 px-3 py-2 font-normal outline-none focus:border-burgundy"
                  maxLength={200}
                  onChange={(event) =>
                    updateStep(index, "title", event.target.value)
                  }
                  required
                  value={step.title}
                />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Step description
                <textarea
                  className="mt-2 min-h-20 w-full border border-plum/20 px-3 py-2 font-normal outline-none focus:border-burgundy"
                  maxLength={1000}
                  onChange={(event) =>
                    updateStep(index, "description", event.target.value)
                  }
                  required
                  value={step.description}
                />
              </label>
            </fieldset>
          ))}

          <button
            className="bg-burgundy px-6 py-3 text-sm font-bold text-cream disabled:opacity-50"
            disabled={saving}
            type="submit"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      ) : null}
    </main>
  );
}
