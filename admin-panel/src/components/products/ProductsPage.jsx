import { useMemo, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiPlus,
  FiTrash2,
  FiUploadCloud,
  FiX,
  FiImage,
  FiFolderPlus,
  FiLoader,
} from "react-icons/fi";
import Modal from "../common/Modal";
import {
  createCategory,
  deleteCategory as apiDeleteCategory,
  deleteMainCategory as apiDeleteMainCategory,
  getApiAssetUrl,
} from "../../api/adminApi";
import { taka } from "../../lib/format";

/**
 * CategoryModal Component
 * Allows admin/manager to view, delete, and create Main Categories and Sub-Categories.
 */
export function CategoryModal({
  categories = [],
  products = [],
  initialMainCategory = "",
  initialTab = "manage",
  onClose,
  saveCategory,
  onSaveCategory,
  deleteCategory,
  deleteMainCategory,
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // "manage" | "add"
  const [name, setName] = useState("");
  const [customMainCategory, setCustomMainCategory] = useState("");
  const [isCustomMain, setIsCustomMain] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deletingMain, setDeletingMain] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const existingMainCategories = useMemo(() => {
    const list = [
      ...new Set(
        categories
          .map((c) => c.mainCategory?.toLowerCase())
          .filter(Boolean)
      ),
    ];
    return list.length > 0 ? list : ["women", "kids"];
  }, [categories]);

  const [mainCategory, setMainCategory] = useState(
    initialMainCategory || existingMainCategories[0] || "women"
  );

  // Group categories by main category and compute product counts
  const groupedCategories = useMemo(() => {
    const map = {};
    for (const cat of categories) {
      const main = (cat.mainCategory || "women").toLowerCase();
      if (!map[main]) {
        map[main] = [];
      }
      const count =
        cat.productCount !== undefined
          ? Number(cat.productCount)
          : products.filter((p) => String(p.category_id) === String(cat.id)).length;

      map[main].push({ ...cat, computedProductCount: count });
    }
    return map;
  }, [categories, products]);

  // Handle Create Category
  async function handleSubmit(event) {
    event.preventDefault();
    const finalName = name.trim();
    const finalMain = (isCustomMain ? customMainCategory : mainCategory)
      .trim()
      .toLowerCase();

    if (!finalName) {
      setError("Please provide a sub-category name (e.g. Panjabi, Saree, Kurtis).");
      return;
    }
    if (!finalMain) {
      setError("Please provide or select a main category (e.g. Women, Kids, Men).");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccessMsg("");

    try {
      const fn = onSaveCategory || saveCategory;
      let created = null;

      if (typeof fn === "function") {
        created = await fn({
          name: finalName,
          mainCategory: finalMain,
        });
      } else {
        const token = sessionStorage.getItem("adminToken");
        created = await createCategory(token, {
          name: finalName,
          mainCategory: finalMain,
        });
      }

      setName("");
      setCustomMainCategory("");
      setIsCustomMain(false);
      setSuccessMsg(`Category "${finalName}" created under "${finalMain}".`);
      setActiveTab("manage");
    } catch (err) {
      setError(err?.message || "Failed to create category.");
    } finally {
      setSubmitting(false);
    }
  }

  // Handle Delete Sub Category
  async function handleDeleteSub(category) {
    const pCount = category.computedProductCount || 0;
    let force = false;

    if (pCount > 0) {
      const confirmDelete = window.confirm(
        `Warning: Sub-category "${category.name}" has ${pCount} product(s) assigned to it.\n\nAre you sure you want to delete this category along with its products?`
      );
      if (!confirmDelete) return;
      force = true;
    } else {
      const confirmDelete = window.confirm(
        `Are you sure you want to delete sub-category "${category.name}"?`
      );
      if (!confirmDelete) return;
    }

    setDeletingId(category.id);
    setError("");
    setSuccessMsg("");

    try {
      if (typeof deleteCategory === "function") {
        await deleteCategory(category.id, force);
      } else {
        const token = sessionStorage.getItem("adminToken");
        await apiDeleteCategory(token, category.id, force);
      }
      setSuccessMsg(`Sub-category "${category.name}" deleted successfully.`);
    } catch (err) {
      setError(err?.message || "Failed to delete sub-category.");
    } finally {
      setDeletingId(null);
    }
  }

  // Handle Delete Main Category
  async function handleDeleteMain(mainCat, subCats) {
    const totalProducts = subCats.reduce(
      (acc, c) => acc + (c.computedProductCount || 0),
      0
    );
    let force = false;

    if (totalProducts > 0) {
      const confirmDelete = window.confirm(
        `Warning: Main category "${mainCat.toUpperCase()}" contains ${subCats.length} sub-categories and ${totalProducts} product(s).\n\nAre you sure you want to delete this entire main category and all associated items?`
      );
      if (!confirmDelete) return;
      force = true;
    } else {
      const confirmDelete = window.confirm(
        `Are you sure you want to delete main category "${mainCat.toUpperCase()}" and all its sub-categories?`
      );
      if (!confirmDelete) return;
    }

    setDeletingMain(mainCat);
    setError("");
    setSuccessMsg("");

    try {
      if (typeof deleteMainCategory === "function") {
        await deleteMainCategory(mainCat, force);
      } else {
        const token = sessionStorage.getItem("adminToken");
        await apiDeleteMainCategory(token, mainCat, force);
      }
      setSuccessMsg(`Main category "${mainCat.toUpperCase()}" deleted successfully.`);
    } catch (err) {
      setError(err?.message || "Failed to delete main category.");
    } finally {
      setDeletingMain(null);
    }
  }

  return (
    <Modal title="Manage Categories" onClose={() => onClose(null)}>
      <div className="space-y-4">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setActiveTab("manage");
              setError("");
              setSuccessMsg("");
            }}
            className={`flex-1 py-2.5 text-xs font-bold text-center border-b-2 transition ${
              activeTab === "manage"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            📋 Categories &amp; Delete
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("add");
              setError("");
              setSuccessMsg("");
            }}
            className={`flex-1 py-2.5 text-xs font-bold text-center border-b-2 transition ${
              activeTab === "add"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            ➕ Add New Category
          </button>
        </div>

        {/* Feedback alerts */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200"
          >
            <FiAlertCircle className="size-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-200"
          >
            <span className="font-bold">✓</span>
            <span>{successMsg}</span>
          </div>
        )}

        {/* Tab 1: Manage & Delete Categories */}
        {activeTab === "manage" && (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            {Object.keys(groupedCategories).length === 0 ? (
              <p className="text-center py-6 text-xs text-slate-500">
                No categories found. Click "+ Add New Category" to create one.
              </p>
            ) : (
              Object.entries(groupedCategories).map(([mainCat, subCats]) => {
                const totalMainProducts = subCats.reduce(
                  (sum, c) => sum + (c.computedProductCount || 0),
                  0
                );
                const isDeletingThisMain = deletingMain === mainCat;

                return (
                  <div
                    key={mainCat}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                  >
                    {/* Main Category Header with Delete Button */}
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm uppercase tracking-wider text-slate-800">
                          {mainCat}
                        </span>
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {subCats.length} sub-categories • {totalMainProducts} products
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteMain(mainCat, subCats)}
                        disabled={isDeletingThisMain}
                        title={`Delete main category "${mainCat}"`}
                        className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition border border-rose-200/80 disabled:opacity-50"
                      >
                        <FiTrash2 className="size-3.5" />
                        <span>{isDeletingThisMain ? "Deleting..." : "Delete Main"}</span>
                      </button>
                    </div>

                    {/* Sub-categories List */}
                    <div className="grid gap-2 sm:grid-cols-2">
                      {subCats.map((subCat) => {
                        const isDeletingThisSub = deletingId === subCat.id;
                        return (
                          <div
                            key={subCat.id}
                            className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-2xs hover:border-indigo-200 transition"
                          >
                            <div className="min-w-0 pr-2">
                              <p className="truncate text-xs font-bold text-slate-800">
                                {subCat.name}
                              </p>
                              <span className="text-[10px] text-slate-400">
                                {subCat.computedProductCount} product(s)
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteSub(subCat)}
                              disabled={isDeletingThisSub}
                              title={`Delete sub-category "${subCat.name}"`}
                              className="size-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition shrink-0 disabled:opacity-50"
                            >
                              <FiTrash2 className="size-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}

            <button
              type="button"
              onClick={() => setActiveTab("add")}
              className="btn-secondary w-full py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <FiPlus className="size-3.5" />
              <span>+ Add New Main or Sub Category</span>
            </button>
          </div>
        )}

        {/* Tab 2: Add New Category Form */}
        {activeTab === "add" && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Main Category */}
            <div>
              <div className="flex items-center justify-between">
                <label className="label">
                  Main Category <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomMain(!isCustomMain);
                    setCustomMainCategory("");
                  }}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition"
                >
                  {isCustomMain ? "← Choose from existing" : "+ Create new main category"}
                </button>
              </div>

              {isCustomMain ? (
                <input
                  type="text"
                  value={customMainCategory}
                  onChange={(e) => setCustomMainCategory(e.target.value)}
                  placeholder="e.g. Men, Accessories, Cosmetics, Winter"
                  required
                  autoFocus
                  className="mt-1.5"
                />
              ) : (
                <select
                  value={mainCategory}
                  onChange={(e) => setMainCategory(e.target.value)}
                  className="mt-1.5"
                  required
                >
                  {existingMainCategories.map((cat) => (
                    <option value={cat} key={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              )}
              <p className="mt-1 text-xs text-slate-400">
                {isCustomMain
                  ? "Type any brand new main category name."
                  : "Select an existing main category or click above to add a new one."}
              </p>
            </div>

            {/* Sub Category Name */}
            <div>
              <label className="label">
                Sub Category Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Panjabi, Salwar Kameez, Frock, T-Shirts"
                required
                className="mt-1.5"
              />
              <p className="mt-1 text-xs text-slate-400">
                This sub-category will be grouped under &quot;
                {isCustomMain ? customMainCategory || "New Main Category" : mainCategory}
                &quot;.
              </p>
            </div>

            {/* Action Controls */}
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveTab("manage")}
                disabled={submitting}
              >
                Back to List
              </button>
              <button
                type="submit"
                className="btn-primary flex items-center gap-1.5"
                disabled={submitting}
              >
                <FiPlus className="size-4" />
                <span>{submitting ? "Saving..." : "Save Category"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}

/**
 * ProductForm Modal
 * Handles creating and updating catalog products, multiple image uploads, sizing, colors,
 * main category selection, sub-category assignment, and dropdown-based category creation.
 */
function ProductForm({
  product,
  categories,
  profiles,
  onClose,
  onSave,
  saveCategory,
  onSaveCategory,
  uploadImages,
}) {
  // Extract unique main categories available in backend
  const backendMainCategories = useMemo(() => {
    const list = [
      ...new Set(
        categories
          .map((c) => c.mainCategory?.toLowerCase())
          .filter(Boolean)
      ),
    ];
    return list.length > 0 ? list : ["women", "kids"];
  }, [categories]);

  // Track any custom newly typed main categories during this session
  const [customMainCategories, setCustomMainCategories] = useState([]);

  const allMainCategories = useMemo(() => {
    return [
      ...new Set([...backendMainCategories, ...customMainCategories]),
    ];
  }, [backendMainCategories, customMainCategories]);

  // Initial mainCategory based on product or selected category
  const initialMainCategory = useMemo(() => {
    if (product?.mainCategory) return product.mainCategory.toLowerCase();
    if (product?.category_id) {
      const match = categories.find(
        (c) => String(c.id) === String(product.category_id)
      );
      if (match?.mainCategory) return match.mainCategory.toLowerCase();
    }
    return "";
  }, [product, categories]);

  const [mainCategory, setMainCategory] = useState(initialMainCategory);

  // States for inline dropdown "Add New"
  const [isAddingNewMain, setIsAddingNewMain] = useState(false);
  const [newMainName, setNewMainName] = useState("");

  const [isAddingNewSub, setIsAddingNewSub] = useState(false);
  const [newSubName, setNewSubName] = useState("");
  const [savingSub, setSavingSub] = useState(false);
  const [subError, setSubError] = useState("");

  const [form, setForm] = useState({
    categoryId: product?.category_id || "",
    title: product?.title || "",
    slug: product?.slug || "",
    description: product?.description || "",
    fabricInformation: product?.fabricInformation || "",
    deliveryInformation: product?.deliveryInformation || "",
    garmentType: product?.garmentType || "other",
    price: product?.price || "",
    stock: product?.stock || "",
    flashSaleEnabled: Boolean(product?.flashSale),
    flashSalePrice: product?.flashSale?.salePrice || "",
    flashSaleStartTime: product?.flashSale?.startTime
      ? product.flashSale.startTime.replace(" ", "T").slice(0, 16)
      : "",
    flashSaleEndTime: product?.flashSale?.endTime
      ? product.flashSale.endTime.replace(" ", "T").slice(0, 16)
      : "",
    colors: (product?.colors || [])
      .map((color) => `${color.name}|${color.code}`)
      .join("\n"),
    standardSizes: (product?.standardSizes || [])
      .map((size) => (typeof size === "string" ? size : size.label))
      .join("\n"),
    supportsCustomMeasurement: Boolean(product?.supportsCustomMeasurement),
    measurementProfileId: product?.measurementProfileId || "",
  });

  const [images, setImages] = useState(product?.images || []);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef(null);

  // Filter sub-categories by currently selected main category
  const availableSubCategories = useMemo(() => {
    if (!mainCategory) return categories;
    return categories.filter(
      (c) =>
        !c.mainCategory ||
        c.mainCategory.toLowerCase() === mainCategory.toLowerCase()
    );
  }, [categories, mainCategory]);

  const setField = (key) => (event) =>
    setForm((current) => ({
      ...current,
      [key]:
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value,
    }));

  function handleMainCategoryChange(event) {
    const selectedMain = event.target.value;
    if (selectedMain === "__add_new_main__") {
      setIsAddingNewMain(true);
      return;
    }

    setMainCategory(selectedMain);

    // If existing sub-category does not belong to newly selected main category, reset it
    if (selectedMain && form.categoryId) {
      const currentCategory = categories.find(
        (c) => String(c.id) === String(form.categoryId)
      );
      if (
        currentCategory?.mainCategory &&
        currentCategory.mainCategory.toLowerCase() !== selectedMain.toLowerCase()
      ) {
        setForm((current) => ({ ...current, categoryId: "" }));
      }
    }
  }

  function handleConfirmNewMain() {
    const trimmed = newMainName.trim().toLowerCase();
    if (!trimmed) {
      setIsAddingNewMain(false);
      return;
    }
    if (!customMainCategories.includes(trimmed)) {
      setCustomMainCategories((prev) => [...prev, trimmed]);
    }
    setMainCategory(trimmed);
    setIsAddingNewMain(false);
    setNewMainName("");
  }

  function handleSubCategoryChange(event) {
    const selectedId = event.target.value;
    if (selectedId === "__add_new_sub__") {
      setIsAddingNewSub(true);
      setSubError("");
      return;
    }

    setForm((current) => ({ ...current, categoryId: selectedId }));

    // Automatically synchronize mainCategory when a subcategory is picked
    const selectedCategory = categories.find(
      (c) => String(c.id) === String(selectedId)
    );
    if (selectedCategory?.mainCategory) {
      setMainCategory(selectedCategory.mainCategory.toLowerCase());
    }
  }

  async function handleConfirmNewSub() {
    const trimmed = newSubName.trim();
    if (!trimmed) {
      setSubError("Please type a sub-category name.");
      return;
    }
    const effectiveMain = (mainCategory || "women").trim().toLowerCase();

    setSavingSub(true);
    setSubError("");

    try {
      const fn = onSaveCategory || saveCategory;
      let created = null;

      if (typeof fn === "function") {
        created = await fn({
          name: trimmed,
          mainCategory: effectiveMain,
        });
      } else {
        const token = sessionStorage.getItem("adminToken");
        created = await createCategory(token, {
          name: trimmed,
          mainCategory: effectiveMain,
        });
      }

      if (created) {
        if (created.mainCategory) {
          setMainCategory(created.mainCategory.toLowerCase());
        }
        setForm((current) => ({ ...current, categoryId: created.id }));
      }

      setIsAddingNewSub(false);
      setNewSubName("");
    } catch (err) {
      setSubError(err?.message || "Failed to create sub-category.");
    } finally {
      setSavingSub(false);
    }
  }

  async function handleSelectImages(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    setError("");

    if (images.length + files.length > 10) {
      setError("A product can have a maximum of 10 images.");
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
      setError(uploadError?.message || "Failed to upload image(s).");
    } finally {
      setUploading(false);
    }
  }

  function handleRemoveImage(indexToRemove) {
    setImages((current) =>
      current.filter((_, index) => index !== indexToRemove)
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.categoryId) {
      setError("Please select a valid sub-category.");
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          ...form,
          categoryId: Number(form.categoryId),
          price: Number(form.price),
          stock: Number(form.stock),
          flashSale: form.flashSaleEnabled
            ? {
                salePrice: Number(form.flashSalePrice),
                startTime: form.flashSaleStartTime,
                endTime: form.flashSaleEndTime,
              }
            : null,
          images,
          colors: form.colors
            .split("\n")
            .map((value) => value.split("|"))
            .filter(([name, code]) => name?.trim() && code?.trim())
            .map(([name, code]) => ({ name: name.trim(), code: code.trim() })),
          standardSizes: form.standardSizes
            .split("\n")
            .map((value) => value.trim())
            .filter(Boolean),
          measurementProfileId: form.supportsCustomMeasurement
            ? Number(form.measurementProfileId)
            : null,
        },
        product?.id
      );
    } catch (saveError) {
      setError(saveError?.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={product ? `Edit Product #${product.id}` : "Add New Product"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        {/* Main Category */}
        <div className="sm:col-span-1">
          <label className="label">
            Main Category <span className="text-rose-500">*</span>
          </label>

          {isAddingNewMain ? (
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                type="text"
                value={newMainName}
                onChange={(e) => setNewMainName(e.target.value)}
                placeholder="Type new main category (e.g. Men)"
                autoFocus
                className="!mt-0 text-sm flex-1"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleConfirmNewMain();
                  } else if (e.key === "Escape") {
                    setIsAddingNewMain(false);
                  }
                }}
              />
              <button
                type="button"
                onClick={handleConfirmNewMain}
                className="btn-primary !py-2 !px-3 text-xs font-bold shrink-0"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNewMain(false);
                  setNewMainName("");
                }}
                className="btn-secondary !py-2 !px-2.5 text-xs shrink-0"
              >
                Cancel
              </button>
            </div>
          ) : (
            <select
              value={mainCategory}
              onChange={handleMainCategoryChange}
              required
              className="mt-1.5"
            >
              <option value="">Select main category</option>
              {allMainCategories.map((mainCat) => (
                <option value={mainCat} key={mainCat}>
                  {mainCat.charAt(0).toUpperCase() + mainCat.slice(1)}
                </option>
              ))}
              <option disabled value="">
                ──────────────
              </option>
              <option
                value="__add_new_main__"
                className="font-bold text-indigo-600 bg-indigo-50"
              >
                + Add new main category...
              </option>
            </select>
          )}
        </div>

        {/* Sub Category */}
        <div className="sm:col-span-1">
          <label className="label">
            Sub Category <span className="text-rose-500">*</span>
          </label>

          {isAddingNewSub ? (
            <div className="mt-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 p-2.5 space-y-2">
              <p className="text-[11px] font-bold text-indigo-900">
                New sub category under:{" "}
                <span className="capitalize text-indigo-600">
                  {mainCategory || "Women"}
                </span>
              </p>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="Sub category name (e.g. Panjabi)"
                  autoFocus
                  className="!mt-0 text-sm flex-1 bg-white"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleConfirmNewSub();
                    } else if (e.key === "Escape") {
                      setIsAddingNewSub(false);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleConfirmNewSub}
                  disabled={savingSub}
                  className="btn-primary !py-2 !px-3 text-xs font-bold shrink-0"
                >
                  {savingSub ? "..." : "Add"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNewSub(false);
                    setNewSubName("");
                    setSubError("");
                  }}
                  className="btn-secondary !py-2 !px-2 text-xs shrink-0"
                >
                  ✕
                </button>
              </div>
              {subError && (
                <p className="text-[11px] font-semibold text-rose-600">
                  {subError}
                </p>
              )}
            </div>
          ) : (
            <select
              value={form.categoryId}
              onChange={handleSubCategoryChange}
              required
              className="mt-1.5"
            >
              <option value="">Select sub category</option>
              {availableSubCategories.map((category) => (
                <option value={category.id} key={category.id}>
                  {category.name}
                  {!mainCategory && category.mainCategory
                    ? ` (${category.mainCategory.charAt(0).toUpperCase() + category.mainCategory.slice(1)})`
                    : ""}
                </option>
              ))}
              <option disabled value="">
                ──────────────
              </option>
              <option
                value="__add_new_sub__"
                className="font-bold text-indigo-600 bg-indigo-50"
              >
                + Add new sub category...
              </option>
            </select>
          )}
        </div>

        {/* Product Name */}
        <div className="sm:col-span-2">
          <label className="label">
            Product name <span className="text-rose-500">*</span>
            <input
              type="text"
              value={form.title}
              onChange={setField("title")}
              placeholder="e.g. Traditional Panjabi"
              required
            />
          </label>
        </div>

        {/* Slug */}
        <div className="sm:col-span-2">
          <label className="label">
            Slug (URL identifier)
            <input
              type="text"
              value={form.slug}
              onChange={setField("slug")}
              placeholder="Leave blank to auto-generate from title"
            />
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className="label">
            Garment type <span className="text-rose-500">*</span>
            <select
              value={form.garmentType}
              onChange={setField("garmentType")}
              required
            >
              <option value="top">Top / Shirt / Kurti</option>
              <option value="bottom">Bottom / Pant / Skirt</option>
              <option value="one_piece">One-piece / Dress / Saree</option>
              <option value="set">Set / Matching outfit</option>
              <option value="other">Other</option>
            </select>
          </label>
          <p className="mt-1 text-xs text-slate-500">
            Custom measurement fields will be selected to match this garment.
          </p>
        </div>

        {/* Price */}
        <div className="sm:col-span-1">
          <label className="label">
            Price (৳) <span className="text-rose-500">*</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={setField("price")}
              placeholder="0.00"
              required
            />
          </label>
        </div>

        {/* Stock */}
        <div className="sm:col-span-1">
          <label className="label">
            Stock Quantity <span className="text-rose-500">*</span>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={setField("stock")}
              placeholder="0"
              required
            />
          </label>
        </div>

        <fieldset className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:col-span-2">
          <legend className="px-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
            Flash Sale
          </legend>
          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-800">
            <input
              className="size-4 rounded text-amber-600 focus:ring-amber-500"
              type="checkbox"
              checked={form.flashSaleEnabled}
              onChange={setField("flashSaleEnabled")}
            />
            <span>Include this product in a flash sale</span>
          </label>
          {form.flashSaleEnabled && (
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className="label">
                Sale price (৳)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={form.price || undefined}
                  value={form.flashSalePrice}
                  onChange={setField("flashSalePrice")}
                  placeholder="0.00"
                  required
                />
              </label>
              <label className="label">
                Starts at
                <input
                  type="datetime-local"
                  value={form.flashSaleStartTime}
                  onChange={setField("flashSaleStartTime")}
                  required
                />
              </label>
              <label className="label">
                Ends at
                <input
                  type="datetime-local"
                  value={form.flashSaleEndTime}
                  onChange={setField("flashSaleEndTime")}
                  required
                />
              </label>
              <p className="text-xs text-slate-600 sm:col-span-3">
                Sale price must be lower than the product price. The sale appears on the storefront only during this time.
              </p>
            </div>
          )}
        </fieldset>

        {/* Description */}
        <div className="sm:col-span-2">
          <label className="label">
            Description
            <textarea
              rows="3"
              value={form.description}
              onChange={setField("description")}
              placeholder="Provide a detailed description of fabric, design, and care instructions..."
            />
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className="label">
            Fabric information
            <textarea
              rows="2"
              maxLength={2000}
              value={form.fabricInformation}
              onChange={setField("fabricInformation")}
              placeholder="e.g. 100% cotton, handwoven fabric"
            />
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className="label">
            Delivery information
            <textarea
              rows="2"
              maxLength={2000}
              value={form.deliveryInformation}
              onChange={setField("deliveryInformation")}
              placeholder="Product-specific delivery details (delivery fee is configured separately)"
            />
          </label>
        </div>

        {/* Standard Sizes */}
        <fieldset className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 sm:col-span-2">
          <legend className="px-1.5 text-xs font-bold uppercase tracking-wider text-indigo-800">
            Standard Sizes
          </legend>
          <label className="label">
            Standard sizes (one per line)
            <textarea
              rows="3"
              value={form.standardSizes}
              onChange={setField("standardSizes")}
              placeholder={"S\nM\nL\nXL\nXXL"}
            />
          </label>
          <p className="mt-1 text-xs text-slate-500">
            Customers will choose from these standard ready-to-wear sizes.
          </p>
        </fieldset>

        {/* Custom Measurements */}
        <fieldset className="rounded-2xl border border-fuchsia-100 bg-fuchsia-50/40 p-4 sm:col-span-2">
          <legend className="px-1.5 text-xs font-bold uppercase tracking-wider text-fuchsia-800">
            Custom Tailoring &amp; Measurement
          </legend>
          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-800">
            <input
              className="size-4 rounded text-indigo-600 focus:ring-indigo-500"
              type="checkbox"
              checked={form.supportsCustomMeasurement}
              onChange={setField("supportsCustomMeasurement")}
            />
            <span>Allow customers to provide custom measurements</span>
          </label>

          {form.supportsCustomMeasurement && (
            <div className="mt-3">
              <label className="label">
                Measurement Profile <span className="text-rose-500">*</span>
                <select
                  value={form.measurementProfileId}
                  onChange={setField("measurementProfileId")}
                  required
                >
                  <option value="">Select profile</option>
                  {profiles.map((profile) => (
                    <option value={profile.id} key={profile.id}>
                      {profile.name} ({profile.audience})
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-1 text-xs text-slate-500">
                Determines which measurement fields (chest, waist, length, etc.) appear to the buyer.
              </p>
            </div>
          )}
        </fieldset>

        {/* Product Images Upload */}
        <div className="sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Product Images ({images.length}/10)
              </h3>
              <p className="text-xs text-slate-500">
                Upload up to 10 JPG, PNG, or WebP images (max 5 MB each).
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary flex items-center gap-1.5 !py-2 !px-3 text-xs"
              disabled={uploading || images.length >= 10}
              onClick={() => fileInput.current?.click()}
            >
              <FiUploadCloud className="size-4" />
              <span>{uploading ? "Uploading..." : "Upload Images"}</span>
            </button>
            <input
              ref={fileInput}
              className="hidden"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleSelectImages}
            />
          </div>

          {images.length > 0 && (
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {images.map((image, index) => (
                <li
                  className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 aspect-square"
                  key={`${image}-${index}`}
                >
                  <img
                    className="h-full w-full object-cover"
                    src={getApiAssetUrl(image)}
                    alt={`Product preview ${index + 1}`}
                  />
                  <button
                    type="button"
                    className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-slate-900/80 text-white opacity-90 hover:bg-rose-600 transition"
                    aria-label={`Remove image ${index + 1}`}
                    onClick={() => handleRemoveImage(index)}
                  >
                    <FiX className="size-3.5" />
                  </button>
                  {index === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 rounded-md bg-indigo-600/90 px-1.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                      Cover
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Colors */}
        <div className="sm:col-span-2">
          <label className="label">
            Colors (Name|Hex code, one per line)
            <textarea
              rows="3"
              value={form.colors}
              onChange={setField("colors")}
              placeholder={"Navy|#172554\nMaroon|#800000\nBlack|#000000"}
            />
          </label>
        </div>

        {/* Error Feedback */}
        {error && (
          <div
            role="alert"
            className="sm:col-span-2 flex items-center gap-2 rounded-xl bg-rose-50 p-3.5 text-sm text-rose-700 border border-rose-200"
          >
            <FiAlertCircle className="size-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Modal Buttons */}
        <div className="flex justify-end gap-3 sm:col-span-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            className="btn-secondary"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary"
            disabled={uploading || saving}
          >
            {saving ? (
              <>
                <FiLoader aria-hidden="true" className="mr-2 inline size-4 animate-spin" />
                {product ? "Updating..." : "Saving..."}
              </>
            ) : product ? (
              "Update Product"
            ) : (
              "Save Product"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * ProductsPage Component
 * Provides complete catalog management: search, filter, sorting, pagination, category creation, and edit/delete.
 */
export default function ProductsPage({
  products,
  categories,
  profiles,
  saveProduct,
  deleteProduct,
  saveCategory,
  onSaveCategory,
  deleteCategory,
  deleteMainCategory,
  uploadImages,
}) {
  const categorySaver = onSaveCategory || saveCategory;
  const [editing, setEditing] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [flashSaleFilter, setFlashSaleFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesSearch =
        !query ||
        product.title?.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query) ||
        product.mainCategory?.toLowerCase().includes(query) ||
        String(product.id).includes(query);

      const matchesCategory =
        !categoryFilter || String(product.category_id) === categoryFilter;
      const matchesFlashSale =
        !flashSaleFilter ||
        (flashSaleFilter === "with-sale" ? Boolean(product.flashSale) : !product.flashSale);

      return matchesSearch && matchesCategory && matchesFlashSale;
    });

    return filtered.sort((first, second) => {
      if (sortBy === "name") return first.title.localeCompare(second.title);
      if (sortBy === "price-asc") return Number(first.price) - Number(second.price);
      if (sortBy === "price-desc") return Number(second.price) - Number(first.price);
      if (sortBy === "stock-asc") return Number(first.stock) - Number(second.stock);
      if (sortBy === "stock-desc") return Number(second.stock) - Number(first.stock);

      return (
        new Date(second.created_at || 0).getTime() -
          new Date(first.created_at || 0).getTime() ||
        Number(second.id) - Number(first.id)
      );
    });
  }, [products, search, categoryFilter, flashSaleFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const pageNumbers =
    totalPages <= 7
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : currentPage <= 5
      ? [1, 2, 3, 4, 5, "end-ellipsis", totalPages]
      : currentPage >= totalPages - 4
      ? [
          1,
          "start-ellipsis",
          ...Array.from({ length: 5 }, (_, index) => totalPages - 4 + index),
        ]
      : [
          1,
          "start-ellipsis",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "end-ellipsis",
          totalPages,
        ];

  function updateFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  return (
    <>
      <section className="rounded-2xl border border-slate-100 bg-white p-5 sm:p-6 shadow-xs">
        {/* Header & Action Buttons */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Product Catalog
            </h2>
            <p className="text-xs text-slate-500">
              Manage items, inventory stock, custom tailoring profiles, and categories.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              className="btn-secondary flex items-center justify-center gap-1.5 text-xs font-bold !py-2.5 !px-3.5"
              onClick={() => setShowCategoryModal(true)}
            >
              <FiFolderPlus className="size-4 text-indigo-600" />
              <span>Categories & Delete</span>
            </button>
            <button
              type="button"
              className="btn-primary flex items-center justify-center gap-1.5"
              onClick={() => setEditing({})}
            >
              <FiPlus className="size-4" />
              <span>+ Add Product</span>
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="search"
            value={search}
            onChange={(event) => updateFilter(setSearch, event.target.value)}
            placeholder="Search by title, category, or ID..."
            aria-label="Search products"
            className="!mt-0 text-sm"
          />

          <select
            value={categoryFilter}
            onChange={(event) =>
              updateFilter(setCategoryFilter, event.target.value)
            }
            aria-label="Filter by sub-category"
            className="!mt-0 text-sm"
          >
            <option value="">All Sub Categories</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
                {category.mainCategory ? ` (${category.mainCategory})` : ""}
              </option>
            ))}
          </select>

          <select
            value={flashSaleFilter}
            onChange={(event) =>
              updateFilter(setFlashSaleFilter, event.target.value)
            }
            aria-label="Filter by flash sale"
            className="!mt-0 text-sm"
          >
            <option value="">All Flash Sale Statuses</option>
            <option value="with-sale">Flash Sale Products</option>
            <option value="without-sale">Without Flash Sale</option>
          </select>

          <select
            value={sortBy}
            onChange={(event) => updateFilter(setSortBy, event.target.value)}
            aria-label="Sort products"
            className="!mt-0 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="name">Name: A to Z</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="stock-asc">Stock: Low to High</option>
            <option value="stock-desc">Stock: High to Low</option>
          </select>
        </div>

        {/* Result summary */}
        <p className="mb-3 text-xs font-semibold text-slate-500">
          {filteredProducts.length === 0
            ? "No products found."
            : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                currentPage * pageSize,
                filteredProducts.length
              )} of ${filteredProducts.length} products`}
        </p>

        {/* Catalog Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-y border-slate-200/80 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="px-4">Sub Category</th>
                <th className="px-4">Price</th>
                <th className="px-4">Flash Sale</th>
                <th className="px-4">Stock</th>
                <th className="px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageProducts.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  {/* Image & Title */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {item.images?.[0] ? (
                        <img
                          className="size-12 rounded-xl object-cover border border-slate-200"
                          src={getApiAssetUrl(item.images[0])}
                          alt={item.title}
                        />
                      ) : (
                        <div className="flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                          <FiImage className="size-5" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-900 leading-tight">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          ID: #{item.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Sub Category & Main Category */}
                  <td className="px-4">
                    <p className="font-semibold text-slate-800">
                      {item.category || "Uncategorized"}
                    </p>
                    {item.mainCategory && (
                      <span className="inline-block mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                        {item.mainCategory}
                      </span>
                    )}
                  </td>

                  {/* Price */}
                  <td className="px-4 font-mono font-bold text-slate-900">
                    {taka(item.price)}
                  </td>

                  {/* Flash Sale */}
                  <td className="px-4">
                    {item.flashSale ? (
                      <div>
                        <span className="inline-flex rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                          {taka(item.flashSale.salePrice)}
                        </span>
                        <p className="mt-1 text-[10px] font-semibold text-amber-700">
                          Flash Sale
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  {/* Stock */}
                  <td className="px-4">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
                        item.stock > 10
                          ? "bg-slate-100 text-slate-700"
                          : item.stock > 0
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {item.stock} in stock
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 text-right space-x-2">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
                      onClick={() => setEditing(item)}
                    >
                      <FiEdit2 className="size-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:text-rose-800 ml-3"
                      onClick={() => deleteProduct(item.id)}
                    >
                      <FiTrash2 className="size-3.5" />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))}

              {pageProducts.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    No products matching your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <nav
            className="mt-6 flex flex-wrap items-center justify-center gap-1.5"
            aria-label="Product pagination"
          >
            <button
              type="button"
              className="btn-secondary flex items-center gap-1 !px-3 !py-1.5 text-xs"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              <FiChevronLeft className="size-3.5" />
              <span>Previous</span>
            </button>

            {pageNumbers.map((pageNumber, idx) =>
              typeof pageNumber === "string" ? (
                <span className="px-2 text-slate-400 font-bold" key={`ellipsis-${idx}`}>
                  …
                </span>
              ) : (
                <button
                  type="button"
                  key={pageNumber}
                  aria-label={`Page ${pageNumber}`}
                  aria-current={currentPage === pageNumber ? "page" : undefined}
                  className={
                    currentPage === pageNumber
                      ? "rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs"
                      : "btn-secondary !px-3 !py-1.5 text-xs"
                  }
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              )
            )}

            <button
              type="button"
              className="btn-secondary flex items-center gap-1 !px-3 !py-1.5 text-xs"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
            >
              <span>Next</span>
              <FiChevronRight className="size-3.5" />
            </button>
          </nav>
        )}
      </section>

      {/* Product Form Modal */}
      {editing && (
        <ProductForm
          product={editing.id ? editing : null}
          categories={categories}
          profiles={profiles}
          onClose={() => setEditing(null)}
          onSave={async (...args) => {
            await saveProduct(...args);
            setEditing(null);
          }}
          onSaveCategory={categorySaver}
          saveCategory={categorySaver}
          uploadImages={uploadImages}
        />
      )}

      {/* Standalone Category Creator Modal */}
      {showCategoryModal && (
        <CategoryModal
          categories={categories}
          products={products}
          onClose={() => setShowCategoryModal(false)}
          onSaveCategory={categorySaver}
          saveCategory={categorySaver}
          deleteCategory={deleteCategory}
          deleteMainCategory={deleteMainCategory}
        />
      )}
    </>
  );
}
