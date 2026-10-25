import { useRef, useState } from "react";
import {
  FiEdit2,
  FiImage,
  FiPlus,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";
import { getApiAssetUrl } from "../../api/adminApi";
import Modal from "../common/Modal";

const emptySlide = {
  category: "",
  title: "",
  description: "",
  image_url: "",
  button_text: "",
  button_link: "",
  sort_order: 1,
  is_active: true,
};

function HeroSlideForm({ slide, onClose, onSave, uploadImages }) {
  const [form, setForm] = useState(slide || emptySlide);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef(null);

  const setField = (key) => (event) =>
    setForm((current) => ({
      ...current,
      [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value,
    }));

  async function handleImageSelect(event) {
    const [file] = Array.from(event.target.files || []);
    event.target.value = "";
    setError("");
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("The hero image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const [imageUrl] = await uploadImages([file]);
      setForm((current) => ({ ...current, image_url: imageUrl }));
    } catch (uploadError) {
      setError(uploadError?.message || "Failed to upload hero image.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave(
        {
          ...form,
          sort_order: Number(form.sort_order),
          is_active: Boolean(form.is_active),
        },
        slide?.id
      );
      onClose();
    } catch (saveError) {
      setError(saveError?.message || "Failed to save hero slide.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={slide ? `Edit Hero Slide #${slide.id}` : "Add Hero Slide"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <label className="label">
          Category / eyebrow
          <input
            maxLength="100"
            onChange={setField("category")}
            required
            value={form.category}
            placeholder="e.g. New collection"
          />
        </label>

        <label className="label">
          Display order
          <input
            type="number"
            min="0"
            max="9999"
            onChange={setField("sort_order")}
            required
            value={form.sort_order}
          />
        </label>

        <label className="label sm:col-span-2">
          Headline
          <input
            maxLength="255"
            onChange={setField("title")}
            required
            value={form.title}
            placeholder="Your hero headline"
          />
        </label>

        <label className="label sm:col-span-2">
          Description
          <textarea
            rows="3"
            onChange={setField("description")}
            value={form.description}
            placeholder="A short introduction for this collection"
          />
        </label>

        <div className="sm:col-span-2">
          <label className="label">
            Hero image URL
            <input
              maxLength="255"
              onChange={setField("image_url")}
              required
              value={form.image_url}
              placeholder="Paste a URL or upload an image"
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              className="btn-secondary inline-flex items-center gap-2"
              disabled={uploading}
              onClick={() => fileInput.current?.click()}
              type="button"
            >
              <FiUploadCloud className="size-4" />
              {uploading ? "Uploading…" : "Upload image"}
            </button>
            <input
              ref={fileInput}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleImageSelect}
              type="file"
            />
            <span className="text-xs text-slate-500">JPG, PNG or WebP · max 5 MB</span>
          </div>
          {form.image_url && (
            <img
              alt="Hero slide preview"
              className="mt-3 h-40 w-full rounded-xl border border-slate-200 bg-slate-100 object-cover"
              src={getApiAssetUrl(form.image_url)}
            />
          )}
        </div>

        <label className="label">
          Button label
          <input
            maxLength="100"
            onChange={setField("button_text")}
            required
            value={form.button_text}
            placeholder="Shop now"
          />
        </label>

        <label className="label">
          Button link
          <input
            maxLength="255"
            onChange={setField("button_link")}
            required
            value={form.button_link}
            placeholder="/shop"
          />
        </label>

        <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 sm:col-span-2">
          <input
            checked={Boolean(form.is_active)}
            className="size-4 !mt-0"
            onChange={setField("is_active")}
            type="checkbox"
          />
          Show this slide on the website
        </label>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 sm:col-span-2" role="alert">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 sm:col-span-2">
          <button className="btn-secondary" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="btn-primary" disabled={saving || uploading} type="submit">
            {saving ? "Saving…" : "Save slide"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function HeroPage({ slides, saveSlide, deleteSlide, uploadImages }) {
  const [editingSlide, setEditingSlide] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const activeSlides = slides.filter((slide) => Boolean(slide.is_active)).slice(0, 3);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">Homepage Hero Section</h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage the images, text, links and display order of up to 3 homepage slides.
            <span className="ml-1 font-semibold text-indigo-600">{activeSlides.length}/3 active</span>
          </p>
        </div>
        <button
          className="btn-primary inline-flex items-center justify-center gap-2"
          disabled={slides.length >= 3}
          onClick={() => {
            setEditingSlide(null);
            setShowForm(true);
          }}
          type="button"
        >
          <FiPlus className="size-4" />
          Add slide
        </button>
      </div>

      {slides.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
          <FiImage className="mx-auto size-8 text-slate-400" />
          <p className="mt-3 font-semibold text-slate-700">No hero slides yet</p>
          <p className="mt-1 text-sm text-slate-500">Add a slide to feature it on the homepage.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {slides.map((slide) => (
            <article
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              key={slide.id}
            >
              <div className="relative h-44 bg-slate-100">
                <img
                  alt=""
                  className="size-full object-cover"
                  src={getApiAssetUrl(slide.image_url)}
                />
                <span
                  className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold ${
                    slide.is_active
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {slide.is_active ? "Active" : "Hidden"}
                </span>
                <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-xs font-bold text-white">
                  Order {slide.sort_order}
                </span>
              </div>
              <div className="p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">{slide.category}</p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{slide.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{slide.description}</p>
                <p className="mt-3 text-xs text-slate-500">
                  Button: <span className="font-semibold text-slate-700">{slide.button_text}</span>
                  <span className="mx-1">·</span>
                  {slide.button_link}
                </p>
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    className="btn-secondary inline-flex items-center gap-1.5 !px-3 !py-2 text-xs"
                    onClick={() => {
                      setEditingSlide(slide);
                      setShowForm(true);
                    }}
                    type="button"
                  >
                    <FiEdit2 className="size-3.5" />
                    Edit
                  </button>
                  <button
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                    onClick={() => deleteSlide(slide.id)}
                    type="button"
                  >
                    <FiTrash2 className="size-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs text-slate-500">
        The website displays up to 3 active slides in display-order sequence. At least one active slide is recommended.
      </p>

      {showForm && (
        <HeroSlideForm
          key={editingSlide?.id || "new"}
          onClose={() => setShowForm(false)}
          onSave={saveSlide}
          slide={editingSlide}
          uploadImages={uploadImages}
        />
      )}
    </section>
  );
}
