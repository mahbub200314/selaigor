import { useMemo, useRef, useState } from "react";
import Modal from "../common/Modal";
import { getApiAssetUrl } from "../../api/adminApi";
import { taka } from "../../lib/format";

function ProductForm({ product, categories, profiles, onClose, onSave, uploadImages }) {
  const [form, setForm] = useState({
    categoryId: product?.category_id || "",
    title: product?.title || "",
    slug: product?.slug || "",
    description: product?.description || "",
    price: product?.price || "",
    stock: product?.stock || "",
    colors: (product?.colors || []).map((color) => `${color.name}|${color.code}`).join("\n"),
    standardSizes: (product?.standardSizes || []).map((size) => typeof size === "string" ? size : size.label).join("\n"),
    supportsCustomMeasurement: Boolean(product?.supportsCustomMeasurement),
    measurementProfileId: product?.measurementProfileId || "",
  });
  const [images, setImages] = useState(product?.images || []);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef(null);
  const set = (key) => (event) => setForm((current) => ({
    ...current,
    [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value,
  }));

  async function selectImages(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    setError("");

    if (images.length + files.length > 10) {
      setError("A product can have up to 10 images.");
      return;
    }

    const oversizedFile = files.find((file) => file.size > 5 * 1024 * 1024);
    if (oversizedFile) {
      setError("Each image must be 5 MB or smaller.");
      return;
    }

    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadedImages = await uploadImages(files);
      setImages((current) => [...current, ...uploadedImages]);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await onSave({
        ...form,
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        stock: Number(form.stock),
        images,
        colors: form.colors.split("\n").map((value) => value.split("|"))
          .filter(([name, code]) => name?.trim() && code?.trim())
          .map(([name, code]) => ({ name: name.trim(), code: code.trim() })),
        standardSizes: form.standardSizes.split("\n").map((value) => value.trim()).filter(Boolean),
        measurementProfileId: form.supportsCustomMeasurement ? Number(form.measurementProfileId) : null,
      }, product?.id);
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  return (
    <Modal title={product ? "Edit product" : "Add product"} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="label">Category
          <select value={form.categoryId} onChange={set("categoryId")} required>
            <option value="">Select category</option>
            {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="label">Product name<input value={form.title} onChange={set("title")} required /></label>
        <label className="label">Slug (optional)<input value={form.slug} onChange={set("slug")} placeholder="Generated from title" /></label>
        <label className="label">Price<input type="number" min="0" step="0.01" value={form.price} onChange={set("price")} required /></label>
        <label className="label">Stock<input type="number" min="0" value={form.stock} onChange={set("stock")} required /></label>
        <label className="label sm:col-span-2">Description<textarea rows="3" value={form.description} onChange={set("description")} /></label>

        <fieldset className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 sm:col-span-2">
          <legend className="px-1 text-sm font-bold text-indigo-800">Size availability</legend>
          <label className="label">Standard sizes — one size per line
            <textarea rows="3" value={form.standardSizes} onChange={set("standardSizes")} placeholder={"XS\nS\nM\nL\nXL or 1-2 Years"} />
          </label>
          <p className="mt-2 text-xs text-slate-500">Only these sizes will appear to customers.</p>
        </fieldset>

        <fieldset className="rounded-xl border border-fuchsia-100 bg-fuchsia-50/40 p-4 sm:col-span-2">
          <legend className="px-1 text-sm font-bold text-fuchsia-800">Custom measurement</legend>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input className="size-4" type="checkbox" checked={form.supportsCustomMeasurement} onChange={set("supportsCustomMeasurement")} />
            Allow custom measurements
          </label>
          {form.supportsCustomMeasurement && (
            <label className="label mt-4">Measurement profile
              <select value={form.measurementProfileId} onChange={set("measurementProfileId")} required>
                <option value="">Select profile</option>
                {profiles.map((profile) => <option value={profile.id} key={profile.id}>{profile.name} ({profile.audience})</option>)}
              </select>
            </label>
          )}
        </fieldset>

        <div className="sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-700">Product images</h3>
              <p className="text-xs text-slate-500">Select up to 10 JPG, PNG, or WebP images (5 MB max each).</p>
            </div>
            <button type="button" className="btn-secondary" disabled={uploading || images.length >= 10} onClick={() => fileInput.current?.click()}>
              {uploading ? "Uploading..." : "Choose images"}
            </button>
            <input
              ref={fileInput}
              className="hidden"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={selectImages}
            />
          </div>
          {images.length > 0 && (
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((image, index) => (
                <li className="relative" key={`${image}-${index}`}>
                  <img className="aspect-square w-full rounded-lg object-cover" src={getApiAssetUrl(image)} alt={`Product image ${index + 1}`} />
                  <button
                    type="button"
                    className="absolute right-1 top-1 rounded-full bg-slate-950/75 px-2 py-1 text-sm font-bold text-white hover:bg-rose-700"
                    aria-label={`Remove image ${index + 1}`}
                    onClick={() => setImages((current) => current.filter((_, imageIndex) => imageIndex !== index))}
                  >×</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <label className="label sm:col-span-2">Colors — Name|Hex, one per line
          <textarea rows="3" value={form.colors} onChange={set("colors")} placeholder="Navy|#172554" />
        </label>
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 sm:col-span-2">{error}</p>}
        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={uploading}>Save product</button>
        </div>
      </form>
    </Modal>
  );
}

export default function ProductsPage({ products, categories, profiles, saveProduct, deleteProduct, uploadImages }) {
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesSearch = !query
        || product.title?.toLowerCase().includes(query)
        || product.category?.toLowerCase().includes(query)
        || String(product.id).includes(query);
      const matchesCategory = !categoryFilter || String(product.category_id) === categoryFilter;
      return matchesSearch && matchesCategory;
    });

    return filtered.sort((first, second) => {
      if (sortBy === "name") return first.title.localeCompare(second.title);
      if (sortBy === "price-asc") return Number(first.price) - Number(second.price);
      if (sortBy === "price-desc") return Number(second.price) - Number(first.price);
      if (sortBy === "stock-asc") return Number(first.stock) - Number(second.stock);
      if (sortBy === "stock-desc") return Number(second.stock) - Number(first.stock);
      return new Date(second.created_at || 0).getTime() - new Date(first.created_at || 0).getTime()
        || Number(second.id) - Number(first.id);
    });
  }, [products, search, categoryFilter, sortBy]);
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pageNumbers = totalPages <= 7
    ? Array.from({ length: totalPages }, (_, index) => index + 1)
    : currentPage <= 5
      ? [1, 2, 3, 4, 5, "end-ellipsis", totalPages]
      : currentPage >= totalPages - 4
        ? [1, "start-ellipsis", ...Array.from({ length: 5 }, (_, index) => totalPages - 4 + index)]
        : [1, "start-ellipsis", currentPage - 1, currentPage, currentPage + 1, "end-ellipsis", totalPages];

  function updateFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  return (
    <>
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
        <div className="mb-5 flex justify-between gap-4">
          <div><h2 className="font-bold">Product catalogue</h2><p className="mt-1 text-sm text-slate-500">Create, update and delete products.</p></div>
          <button className="btn-primary" onClick={() => setEditing({})}>+ Add product</button>
        </div>
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <input
            type="search"
            value={search}
            onChange={(event) => updateFilter(setSearch, event.target.value)}
            placeholder="Search product, category, or ID"
            aria-label="Search products"
          />
          <select
            value={categoryFilter}
            onChange={(event) => updateFilter(setCategoryFilter, event.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
          </select>
          <select
            value={sortBy}
            onChange={(event) => updateFilter(setSortBy, event.target.value)}
            aria-label="Sort products"
          >
            <option value="newest">Newest first</option>
            <option value="name">Name: A to Z</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="stock-asc">Stock: low to high</option>
            <option value="stock-desc">Stock: high to low</option>
          </select>
        </div>
        <p className="mb-3 text-sm text-slate-500">
          {filteredProducts.length === 0
            ? "No products found."
            : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filteredProducts.length)} of ${filteredProducts.length} products`}
        </p>
        <div className="overflow-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-y text-xs uppercase text-slate-400"><tr><th className="py-3">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>{pageProducts.map((item) => (
              <tr className="border-b border-slate-100" key={item.id}>
                <td className="py-3"><div className="flex items-center gap-3">{item.images?.[0] ? <img className="size-11 rounded-lg object-cover" src={getApiAssetUrl(item.images[0])} alt="" /> : <div className="size-11 rounded-lg bg-slate-100" />}<div><b>{item.title}</b><p className="text-xs text-slate-400">#{item.id}</p></div></div></td>
                <td>{item.category}</td><td>{taka(item.price)}</td><td>{item.stock}</td>
                <td className="space-x-2"><button className="font-bold text-indigo-600" onClick={() => setEditing(item)}>Edit</button><button className="font-bold text-rose-600" onClick={() => deleteProduct(item.id)}>Delete</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <nav className="mt-5 flex flex-wrap items-center justify-center gap-1" aria-label="Product pagination">
            <button
              type="button"
              className="btn-secondary px-3 py-2"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >Previous</button>
            {pageNumbers.map((pageNumber) => typeof pageNumber === "string"
              ? <span className="px-2 text-slate-400" key={pageNumber}>…</span>
              : <button
                type="button"
                key={pageNumber}
                aria-label={`Page ${pageNumber}`}
                aria-current={currentPage === pageNumber ? "page" : undefined}
                className={currentPage === pageNumber ? "rounded-xl bg-indigo-600 px-3 py-2 text-sm font-bold text-white" : "btn-secondary px-3 py-2"}
                onClick={() => setPage(pageNumber)}
              >{pageNumber}</button>)}
            <button
              type="button"
              className="btn-secondary px-3 py-2"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
            >Next</button>
          </nav>
        )}
      </section>
      {editing && <ProductForm product={editing.id ? editing : null} categories={categories} profiles={profiles} onClose={() => setEditing(null)} onSave={async (...args) => { await saveProduct(...args); setEditing(null); }} uploadImages={uploadImages} />}
    </>
  );
}
