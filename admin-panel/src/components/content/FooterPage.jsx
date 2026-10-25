import { useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";

export default function FooterPage({ content, saveContent }) {
  const [editedContent, setEditedContent] = useState(null);
  const form = editedContent || content;
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const savedContent = await saveContent(form);
      setEditedContent(savedContent || form);
    } catch (saveError) {
      setError(saveError?.message || "Failed to save footer content.");
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return (
      <section className="rounded-2xl border border-slate-100 bg-white p-6 text-sm text-slate-500">
        Loading footer settings…
      </section>
    );
  }

  function updateSocialLink(index, field, value) {
    setEditedContent({
      ...form,
      socialLinks: form.socialLinks.map((link, linkIndex) =>
        linkIndex === index ? { ...link, [field]: value } : link
      ),
    });
  }

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-6">
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">Footer Settings</h2>
        <p className="mt-1 text-xs text-slate-500">
          Update social links and the copyright text shown on the website.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="label">
          Copyright text
          <input
            maxLength="255"
            onChange={(event) =>
              setEditedContent({ ...form, copyrightText: event.target.value })
            }
            required
            value={form.copyrightText}
          />
        </label>

        <fieldset className="space-y-3 rounded-2xl border border-slate-200 p-4">
          <legend className="px-2 text-sm font-bold text-slate-800">Social links</legend>
          {form.socialLinks.map((link, index) => (
            <div className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]" key={`social-${index}`}>
              <label className="label">
                Name
                <input
                  maxLength="100"
                  onChange={(event) => updateSocialLink(index, "label", event.target.value)}
                  required
                  value={link.label}
                />
              </label>
              <label className="label">
                URL
                <input
                  maxLength="500"
                  onChange={(event) => updateSocialLink(index, "href", event.target.value)}
                  placeholder="facebook.com/mahbub"
                  required
                  value={link.href}
                />
              </label>
              <button
                aria-label={`Remove ${link.label || "social link"}`}
                className="mt-6 inline-flex size-10 items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50"
                onClick={() =>
                  setEditedContent({
                    ...form,
                    socialLinks: form.socialLinks.filter((_, linkIndex) => linkIndex !== index),
                  })
                }
                type="button"
              >
                <FiTrash2 className="size-4" />
              </button>
            </div>
          ))}
          <button
            className="btn-secondary inline-flex items-center gap-2 !py-2 text-xs"
            onClick={() =>
              setEditedContent({
                ...form,
                socialLinks: [...form.socialLinks, { label: "", href: "" }],
              })
            }
            type="button"
          >
            <FiPlus className="size-3.5" />
            Add social link
          </button>
          <p className="text-xs text-slate-500">
            Paste a full URL or a domain such as facebook.com/mahbub; HTTPS is added automatically.
          </p>
        </fieldset>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
            {error}
          </p>
        )}

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button className="btn-primary" disabled={saving} type="submit">
            {saving ? "Saving…" : "Save Footer"}
          </button>
        </div>
      </form>
    </section>
  );
}
