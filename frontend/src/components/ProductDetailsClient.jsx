"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { getAssetUrl } from "@/lib/assetUrl";
import {
  addCartItem,
  getWishlistIdentity,
  getWishlistItems,
  isStorefrontUserAuthenticated,
  toggleWishlistItem,
} from "@/lib/storefront";
import {
  FiHeart,
  FiMinus,
  FiPlus,
  FiTruck,
  FiX,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

const taka = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const measurementLabelsBn = {
  age: "বয়স",
  armhole: "হাতার গোল মাপ",
  bust: "বুকের মাপ",
  chest: "বুকের মাপ",
  dress_length: "পোশাকের দৈর্ঘ্য",
  height: "উচ্চতা",
  hip: "নিতম্বের মাপ",
  kameez_length: "কামিজের দৈর্ঘ্য",
  pant_length: "প্যান্টের দৈর্ঘ্য",
  shoulder: "কাঁধের মাপ",
  sleeve_length: "হাতার দৈর্ঘ্য",
  waist: "কোমরের মাপ",
  weight: "ওজন",
  wrist: "কবজির মাপ",
};

function getGarmentType(product) {
  const configuredType = {
    bottom: "bottom",
    other: "general",
    one_piece: "one-piece",
    set: "set",
    top: "top",
  }[product.garment_type];
  if (configuredType) return configuredType;

  const text = `${product.category || ""} ${product.title || ""}`.toLowerCase();
  if (/\b(set|co-?ord|three[-\s]?piece|salwar\s+kameez|shalwar\s+kameez|matching)\b/.test(text)) return "set";
  if (/\b(pants?|trousers?|jeans|leggings?|pajamas?|bottoms?|salwar)\b/.test(text)) return "bottom";
  if (/\b(tops?|shirts?|blouses?|kurtis?|kameez|panjabis?|jackets?|outerwear)\b/.test(text)) return "top";
  if (/\b(dresses?|frocks?|gowns?|sarees?|one[-\s]?piece)\b/.test(text)) return "one-piece";
  return "general";
}

function getRequiredMeasurementFields(fields, garmentType) {
  if (garmentType === "bottom") {
    return fields.filter((field) => ["waist", "hip", "pant_length"].includes(field.field_key));
  }
  if (garmentType === "set") {
    return fields.filter((field) => field.is_required || field.field_key === "pant_length");
  }
  return fields.filter((field) => (
    field.is_required && (garmentType === "general" || field.field_key !== "pant_length")
  ));
}

function Dialog({ children, onClose, title }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-plum/55 p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={title}>
      <div className="mx-auto my-4 w-full max-w-4xl bg-cream p-5 shadow-2xl sm:p-8">
        <div className="flex justify-end">
          <button aria-label="Close" className="grid size-10 place-items-center border border-plum/20" onClick={onClose} type="button">
            <FiX />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SizeGuide({ chart, onClose }) {
  if (!chart) return null;
  const columns = chart.columns || [];
  return (
    <Dialog onClose={onClose} title="Size guide">
      <p className="text-xs font-bold tracking-[.18em] text-rose-gold uppercase">Find your fit</p>
      <h2 className="mt-2 font-serif text-3xl text-plum">{chart.name}</h2>
      <p className="mt-3 text-sm text-plum/70">{chart.description || "Measurements are shown in inches."}</p>
      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="bg-beige">
              {columns.map((item) => (
                <th className="px-4 py-3" key={item.column_key}>{item.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(chart.rows || []).map((row) => (
              <tr className="border-b border-plum/10" key={row.size_label}>
                {columns.map((item) => (
                  <td className="px-4 py-3" key={item.column_key}>
                    {item.column_key === "size" ? row.size_label : row.measurements?.[item.column_key] || "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Dialog>
  );
}

function SizeSelection({ product, quantity, selectedColor, checkoutIntent, onClose, onSaved }) {
  const [type, setType] = useState("standard");
  const [size, setSize] = useState("");
  const [unit, setUnit] = useState("in");
  const [measurements, setMeasurements] = useState({});
  const [referencePhoto, setReferencePhoto] = useState(null);
  const [referencePhotoPreview, setReferencePhotoPreview] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [howTo, setHowTo] = useState(false);
  const [error, setError] = useState("");
  const profile = product.measurement_profile;
  const customAvailable = Boolean(product.supports_custom_measurement && profile);
  const garmentType = getGarmentType(product);
  const visibleMeasurementFields = profile?.fields?.filter((field) => (
    garmentType !== "bottom" || ["height", "weight", "age", "waist", "hip", "pant_length"].includes(field.field_key)
  )).filter((field) => (
    garmentType !== "top" && garmentType !== "one-piece"
      ? true
      : field.field_key !== "pant_length"
  )) || [];
  const requiredMeasurementFields = getRequiredMeasurementFields(visibleMeasurementFields, garmentType);
  const measurementsComplete = requiredMeasurementFields.every((field) => {
    const value = Number(measurements[field.field_key]);
    return Number.isFinite(value) && value > 0;
  }) && visibleMeasurementFields.every((field) => {
    const value = measurements[field.field_key];
    return value === undefined || value === "" || (Number.isFinite(Number(value)) && Number(value) > 0);
  });
  const canContinue = confirmed &&
    (type === "standard" ? Boolean(size) : measurementsComplete) &&
    !uploadingPhoto;

  useEffect(() => {
    if (!referencePhoto) {
      setReferencePhotoPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(referencePhoto);
    setReferencePhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [referencePhoto]);

  function handleReferencePhotoChange(event) {
    const file = event.target.files?.[0] || null;
    setError("");

    if (!file) {
      setReferencePhoto(null);
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setReferencePhoto(null);
      event.target.value = "";
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setReferencePhoto(null);
      event.target.value = "";
      setError("The reference photo must be 5 MB or smaller.");
      return;
    }

    setReferencePhoto(file);
  }

  async function submit() {
    if (!confirmed) return setError("Please confirm that your measurements are correct.");
    if (type === "standard" && !size) return setError("Please select a size.");
    if (type === "custom" && !measurementsComplete) {
      return setError("Please complete all required measurements with valid values.");
    }
    setError("");

    let referencePhotoUrl;
    if (type === "custom" && referencePhoto) {
      setUploadingPhoto(true);
      try {
        const formData = new FormData();
        formData.append("photo", referencePhoto);
        const response = await api.post("/products/measurement-reference-photo", formData);
        const uploadUrl = response.data?.data?.url;
        const backendUrl =
          process.env.NEXT_PUBLIC_BACKEND_URL ||
          api.defaults.baseURL?.replace(/\/api\/?$/, "");

        if (typeof uploadUrl !== "string" || !backendUrl) {
          throw new Error("The uploaded photo URL could not be read.");
        }

        referencePhotoUrl = new URL(uploadUrl, backendUrl).toString();
      } catch (uploadError) {
        setError(
          uploadError.response?.data?.message ||
            uploadError.message ||
            "The reference photo could not be uploaded. Please try again."
        );
        setUploadingPhoto(false);
        return;
      }
      setUploadingPhoto(false);
    }

    const measurementSelection = {
      selectionType: type,
      standardSize: size || undefined,
      unit,
      measurements,
      referencePhotoUrl,
      confirmed,
    };
    onSaved(measurementSelection);
    onClose();
  }

  return (
    <Dialog onClose={onClose} title="Select size">
      <p className="text-xs font-bold tracking-[.18em] text-rose-gold uppercase">Step 1 of checkout</p>
      <h2 className="mt-2 font-serif text-3xl text-plum">Select your size</h2>
      <p className="mt-2 text-sm text-plum/70">{product.title} · Quantity {quantity}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button className={`border p-4 text-left ${type === "standard" ? "border-burgundy bg-beige" : "border-plum/20"}`} onClick={() => setType("standard")} type="button">
          <b>Standard Size</b>
          <span className="mt-1 block text-sm text-plum/65">Choose a ready size.</span>
        </button>
        <button className={`border p-4 text-left ${type === "custom" ? "border-burgundy bg-beige" : "border-plum/20"} disabled:opacity-40`} disabled={!customAvailable} onClick={() => setType("custom")} type="button">
          <b>Custom Measurement</b>
          <span className="mt-1 block text-sm text-plum/65">Made for your measurements.</span>
        </button>
      </div>
      {type === "standard" ? (
        <div className="mt-6">
          <p className="font-bold text-plum">Available sizes</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(product.standard_sizes || []).map((item) => (
              <button className={`min-w-14 border px-4 py-2 ${size === item.size_label ? "border-burgundy bg-burgundy text-cream" : "border-plum/20 bg-white"}`} key={item.size_label} onClick={() => setSize(item.size_label)} type="button">
                {item.size_label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 border-t border-plum/15 pt-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-2xl">Enter Your Measurements</h3>
              <p className="mt-1 text-sm text-plum/65">Only fields needed for this garment are shown.</p>
            </div>
            <button className="border border-rose-gold px-3 py-2 text-xs font-bold text-burgundy uppercase" onClick={() => setHowTo(!howTo)} type="button">
              How to measure?
            </button>
          </div>
          {howTo && (
            <div className="mt-4 border-l-4 border-rose-gold bg-beige/60 p-4 text-sm leading-6">
              Bust: fullest part · Waist: natural waist · Hip: fullest part · Shoulder: point to point · Sleeve: shoulder to cuff · Dress length: shoulder to hem.
              {profile.how_to_measure_video_url && (
                <a className="ml-1 font-bold text-burgundy underline" href={profile.how_to_measure_video_url} rel="noreferrer" target="_blank">
                  Watch video
                </a>
              )}
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <button className={`border px-4 py-2 text-sm ${unit === "in" ? "bg-burgundy text-cream" : "border-plum/20"}`} onClick={() => setUnit("in")} type="button">
              Inches
            </button>
            <button className={`border px-4 py-2 text-sm ${unit === "cm" ? "bg-burgundy text-cream" : "border-plum/20"}`} onClick={() => setUnit("cm")} type="button">
              Centimeters
            </button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {visibleMeasurementFields.map((field) => (
              <label className="text-sm font-semibold text-plum" key={field.field_key}>
                {field.label.replace(/\s*\(optional\)/i, "")}
                {measurementLabelsBn[field.field_key] ? ` / ${measurementLabelsBn[field.field_key]}` : ""}
                {requiredMeasurementFields.includes(field) ? " *" : " (ঐচ্ছিক)"}
                <div className="mt-2 flex border border-plum/20 bg-white">
                  <input
                    className="min-w-0 flex-1 px-3 py-3 outline-none"
                    inputMode="decimal"
                    min="0"
                    onChange={(event) => setMeasurements({ ...measurements, [field.field_key]: event.target.value })}
                    placeholder={field.example_value || "Example"}
                    step="0.1"
                    type="number"
                    value={measurements[field.field_key] || ""}
                  />
                  <span className="border-l border-plum/15 px-3 py-3 text-plum/60">{unit}</span>
                </div>
              </label>
            ))}
          </div>
          <label className="mt-5 block text-sm font-semibold">
            Reference / measurement photo <span className="font-normal text-plum/60">(optional)</span>
            <input
              accept="image/jpeg,image/png,image/webp"
              className="mt-2 block w-full border border-dashed border-plum/25 bg-white px-3 py-3 font-normal file:mr-3 file:border-0 file:bg-beige file:px-3 file:py-2"
              disabled={uploadingPhoto}
              onChange={handleReferencePhotoChange}
              type="file"
            />
            <span className="mt-2 block text-xs font-normal text-plum/60">JPG, PNG, or WebP · up to 5 MB</span>
            {referencePhoto && referencePhotoPreview && (
              <div className="mt-3 flex items-center gap-3">
                <div className="relative size-20 overflow-hidden border border-plum/15">
                  <Image alt="Selected reference photo preview" className="object-cover" fill src={referencePhotoPreview} unoptimized />
                </div>
                <span className="break-all text-xs font-normal text-plum/70">{referencePhoto.name}</span>
              </div>
            )}
          </label>
        </div>
      )}
      <label className="mt-7 flex gap-3 border-t border-plum/15 pt-5 text-sm font-medium">
        <input checked={confirmed} className="mt-1 size-4 accent-burgundy" onChange={(event) => setConfirmed(event.target.checked)} type="checkbox" />
        I confirm that the measurements I provided are correct.
      </label>
      {error && <p className="mt-3 text-sm font-medium text-burgundy">{error}</p>}
      <button className="mt-5 w-full bg-burgundy px-5 py-4 text-sm font-bold tracking-[.1em] text-cream uppercase transition disabled:cursor-not-allowed disabled:opacity-40" disabled={!canContinue} onClick={submit} type="button">
        {uploadingPhoto ? "Uploading photo..." : "Continue"}
      </button>
    </Dialog>
  );
}

export default function ProductDetailsClient({ product }) {
  const router = useRouter();
  const images = (product.images || []).map(getAssetUrl);
  const [active, setActive] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [wishlist, setWishlist] = useState(false);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || null);
  const [mobileZoom, setMobileZoom] = useState({ active: false, x: 50, y: 50 });
  const [lens, setLens] = useState({
    visible: false,
    x: 0,
    y: 0,
    backgroundSize: "",
    backgroundPosition: "",
    size: 176,
  });
  const [checkoutIntent, setCheckoutIntent] = useState("cart");
  const [sizeGuide, setSizeGuide] = useState(false);
  const [sizeSelection, setSizeSelection] = useState(false);
  const [notice, setNotice] = useState("");
  const touchStart = useRef(null);
  const price = Number(product.price);
  const sale = product.discount_price && Number(product.discount_price) < price ? Number(product.discount_price) : null;
  const stock = Number(product.stock || 0);

  useEffect(() => {
    const syncWishlist = () => {
      setWishlist(
        getWishlistItems().some(
          (item) => item.key === getWishlistIdentity(product),
        ),
      );
    };
    syncWishlist();
    window.addEventListener("storefront:changed", syncWishlist);
    window.addEventListener("storage", syncWishlist);
    window.addEventListener("auth:changed", syncWishlist);
    window.addEventListener("auth:logged-out", syncWishlist);
    return () => {
      window.removeEventListener("storefront:changed", syncWishlist);
      window.removeEventListener("storage", syncWishlist);
      window.removeEventListener("auth:changed", syncWishlist);
      window.removeEventListener("auth:logged-out", syncWishlist);
    };
  }, [product]);

  useEffect(() => {
    setMobileZoom((current) => ({ ...current, active: false }));
    setLens((current) => ({ ...current, visible: false }));
  }, [active]);

  function beginCheckout(intent) {
    if (!isStorefrontUserAuthenticated()) {
      router.push(`/signup?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (!selectedColor && product.colors?.length) return setNotice("Please select a color before continuing.");
    setCheckoutIntent(intent);
    setSizeSelection(true);
  }

  function completeSelection(measurementSelection) {
    if (!isStorefrontUserAuthenticated()) {
      setSizeSelection(false);
      router.push(`/signup?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    const cartItem = {
      key: `${product.id}:${selectedColor?.name || ""}:${JSON.stringify(measurementSelection)}`,
      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      image: images[active] || null,
      color: selectedColor ? { name: selectedColor.name, code: selectedColor.code } : null,
      quantity,
      stock,
      unitPrice: sale || price,
      selection: measurementSelection,
    };

    if (checkoutIntent === "buy") {
      sessionStorage.setItem("selaigor:checkout-draft", JSON.stringify([cartItem]));
      router.push("/checkout");
      return;
    }

    addCartItem(cartItem);
    setNotice("Added to your cart.");
  }

  function toggleFavorite() {
    if (!isStorefrontUserAuthenticated()) {
      router.push(`/signup?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setWishlist(toggleWishlistItem({
      ...product,
      image: images[0] || null,
    }));
  }

  function moveLens(event) {
    const image = event.target.closest("[data-product-image]");
    if (!image) {
      setLens((current) => current.visible ? { ...current, visible: false } : current);
      return;
    }
    if (!image.naturalWidth || !image.naturalHeight) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const lensSize = event.currentTarget.querySelector("[data-zoom-lens]")?.getBoundingClientRect().width || 176;
    const x = Math.max(0, Math.min(bounds.width, event.clientX - bounds.left));
    const y = Math.max(0, Math.min(bounds.height, event.clientY - bounds.top));
    const scale = Math.min(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
    const imageWidth = image.naturalWidth * scale;
    const imageHeight = image.naturalHeight * scale;
    const imageLeft = (bounds.width - imageWidth) / 2;
    const imageTop = (bounds.height - imageHeight) / 2;
    const magnification = 2.5;

    setLens({
      visible: true,
      x,
      y,
      size: lensSize,
      backgroundSize: `${imageWidth * magnification}px ${imageHeight * magnification}px`,
      backgroundPosition: `${lensSize / 2 - (x - imageLeft) * magnification}px ${lensSize / 2 - (y - imageTop) * magnification}px`,
    });
  }

  function handleImageClick(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    setMobileZoom((current) => current.active
      ? { ...current, active: false }
      : {
          active: true,
          x: ((event.clientX - bounds.left) / bounds.width) * 100,
          y: ((event.clientY - bounds.top) / bounds.height) * 100,
        });
  }

  function handleGalleryTouchStart(event) {
    if (mobileZoom.active) return;
    touchStart.current = event.touches[0]?.clientX ?? null;
  }

  function handleGalleryTouchEnd(event) {
    if (touchStart.current === null) return;

    const distance = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(distance) < 48 || images.length < 2) return;

    setMobileZoom((current) => ({ ...current, active: false }));
    setActive((current) => (
      distance < 0
        ? (current + 1) % images.length
        : (current - 1 + images.length) % images.length
    ));
  }

  return (
    <main className="min-h-screen bg-cream pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 border-b border-plum/10 py-5 text-xs text-plum/55 sm:text-sm">
          <Link className="transition hover:text-burgundy" href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link className="transition hover:text-burgundy" href="/shop">Shop</Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-plum/80">{product.category || "Product"}</span>
        </nav>
        <div className="grid gap-8 py-7 sm:py-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(24rem,.95fr)] lg:gap-16 lg:py-12">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <div
              className="relative aspect-[4/5] overflow-hidden bg-beige/70"
              onMouseLeave={() => setLens((current) => ({ ...current, visible: false }))}
              onMouseMove={moveLens}
              onTouchEnd={handleGalleryTouchEnd}
              onTouchStart={handleGalleryTouchStart}
            >
              {images[active] ? (
                <Image
                  alt={`${product.title} image ${active + 1}`}
                  className="pointer-events-none touch-pan-y object-contain transition-transform duration-300 ease-out lg:pointer-events-auto lg:cursor-none"
                  data-product-image
                  fill
                  priority
                  sizes="(max-width: 1000px) 100vw, 50vw"
                  src={images[active]}
                  style={{
                    transform: mobileZoom.active ? "scale(2.4)" : "scale(1)",
                    transformOrigin: `${mobileZoom.x}% ${mobileZoom.y}%`,
                  }}
                  unoptimized
                />
              ) : (
                <div className="grid h-full place-items-center text-sm text-plum/50">No product image available</div>
              )}
              {images[active] && (
                <button
                  aria-label={mobileZoom.active ? "Zoom out product image" : "Zoom in on product image"}
                  aria-pressed={mobileZoom.active}
                  className="absolute inset-0 z-[1] touch-pan-y lg:hidden"
                  onClick={handleImageClick}
                  type="button"
                />
              )}
              {images[active] && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute z-[3] size-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/75 bg-no-repeat shadow-[0_2px_8px_rgba(0,0,0,.2)] transition-opacity duration-100 sm:size-52 ${lens.visible ? "opacity-100" : "opacity-0"}`}
                  data-zoom-lens
                  style={{
                    left: `${lens.x}px`,
                    top: `${lens.y}px`,
                    backgroundImage: `url("${images[active]}")`,
                    backgroundSize: lens.backgroundSize,
                    backgroundPosition: lens.backgroundPosition,
                  }}
                />
              )}
              {images.length > 1 && (
                <>
                  <button aria-label="Previous image" className="absolute left-3 top-1/2 z-[4] hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow transition hover:bg-white sm:grid" onClick={() => setActive((active - 1 + images.length) % images.length)} type="button">
                    <FiChevronLeft />
                  </button>
                  <button aria-label="Next image" className="absolute right-3 top-1/2 z-[4] hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow transition hover:bg-white sm:grid" onClick={() => setActive((active + 1) % images.length)} type="button">
                    <FiChevronRight />
                  </button>
                </>
              )}
              {sale && <span className="absolute left-4 top-4 z-[2] bg-burgundy px-3 py-2 text-[10px] font-bold tracking-[.16em] text-cream uppercase">{Math.round((1 - sale / price) * 100)}% off</span>}
            </div>
            {images[active] && (
              <p className="mt-2 text-center text-[11px] text-plum/55 sm:hidden">
                {mobileZoom.active
                  ? "Tap image to zoom out"
                  : `Tap image to zoom${images.length > 1 ? " · Swipe to browse" : ""}`}
              </p>
            )}
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2 sm:mt-4 sm:gap-3">
                {images.map((image, index) => (
                  <button aria-label={`View image ${index + 1}`} aria-pressed={active === index} className={`relative aspect-square overflow-hidden bg-beige/60 transition ${active === index ? "ring-2 ring-burgundy ring-offset-2 ring-offset-cream" : "opacity-70 hover:opacity-100"}`} key={`${image}-${index}`} onClick={() => setActive(index)} type="button">
                    <Image alt="" className="object-contain p-1" fill sizes="120px" src={image} unoptimized />
                  </button>
                ))}
              </div>
            )}
            {product.video_url && (
              <a className="mt-4 inline-block text-sm font-bold text-burgundy underline underline-offset-4" href={product.video_url} rel="noreferrer" target="_blank">
                Watch product video
              </a>
            )}
          </div>
          <section className="lg:pt-3">
            <p className="text-xs font-bold tracking-[.22em] text-rose-gold uppercase">{product.category || "Selaigor collection"}</p>
            <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-plum sm:text-4xl">{product.title}</h1>
            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-2 border-b border-plum/10 pb-6">
              <p className="text-2xl font-semibold text-burgundy">{taka(sale || price)}</p>
              {sale && (
                <>
                  <del className="text-sm text-plum/45">{taka(price)}</del>
                  <span className="text-xs font-bold tracking-wide text-burgundy">{Math.round((1 - sale / price) * 100)}% OFF</span>
                </>
              )}
              <span className={`basis-full text-xs font-medium ${stock > 0 ? "text-emerald-800" : "text-burgundy"}`}>{stock > 0 ? "In stock — ready to ship" : "Currently unavailable"}</span>
            </div>
            {product.colors?.length > 0 && (
              <div className="mt-7">
                <p className="text-sm font-bold uppercase">
                  Color: <span className="font-normal normal-case">{selectedColor?.name || "Choose a color"}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      aria-pressed={selectedColor?.name === color.name && selectedColor?.code === color.code}
                      className={`flex items-center gap-2 border px-3 py-2 text-sm transition ${selectedColor?.name === color.name && selectedColor?.code === color.code ? "border-burgundy bg-beige ring-1 ring-burgundy" : "border-plum/15 bg-white hover:border-rose-gold"}`}
                      key={`${color.name}-${color.code}`}
                      onClick={() => setSelectedColor(color)}
                      type="button"
                    >
                      <i className="size-4 rounded-full border" style={{ backgroundColor: color.code }} />
                      {color.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-7 flex items-center justify-between border-y border-plum/15 py-5">
              <div>
                <p className="font-bold">Size & fit</p>
                <p className="mt-1 text-xs text-plum/65">Standard size or custom measurement</p>
              </div>
              <button className="text-sm font-bold text-burgundy underline" onClick={() => setSizeGuide(true)} type="button">
                View Size Chart
              </button>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <b className="text-sm">Quantity</b>
              <div className="flex items-center border border-plum/20 bg-white">
                <button aria-label="Decrease quantity" className="grid size-10 place-items-center" disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)} type="button">
                  <FiMinus />
                </button>
                <span className="w-8 text-center">{quantity}</span>
                <button aria-label="Increase quantity" className="grid size-10 place-items-center" disabled={quantity >= stock} onClick={() => setQuantity(quantity + 1)} type="button">
                  <FiPlus />
                </button>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-[1fr_auto] gap-3">
              <button className="border border-burgundy px-4 py-4 text-sm font-bold tracking-[.08em] text-burgundy uppercase transition hover:bg-burgundy hover:text-cream disabled:opacity-40" disabled={!stock} onClick={() => beginCheckout("cart")} type="button">
                Add to cart
              </button>
              <button aria-label={wishlist ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wishlist} className={`grid size-14 place-items-center border ${wishlist ? "border-burgundy bg-burgundy text-cream" : "border-plum/20"}`} onClick={toggleFavorite} type="button">
                <FiHeart fill={wishlist ? "currentColor" : "none"} />
              </button>
            </div>
            <button className="mt-3 w-full bg-burgundy px-4 py-4 text-sm font-bold tracking-[.1em] text-cream uppercase transition hover:bg-plum disabled:opacity-40" disabled={!stock} onClick={() => beginCheckout("buy")} type="button">
              Buy now
            </button>
            {notice && <p className="mt-3 bg-beige p-3 text-sm font-medium">{notice}</p>}
            <div className="mt-7 flex gap-3 bg-beige/60 p-4">
              <FiTruck className="mt-1 text-xl text-burgundy" />
              <div>
                <b>Delivery information</b>
                <p className="mt-1 text-sm leading-6 text-plum/70">{product.delivery_information || "Delivery timing and charges are confirmed at checkout."}</p>
              </div>
            </div>
            <div className="mt-7 divide-y divide-plum/15 border-y border-plum/15 text-sm leading-7">
              <div className="py-5">
                <b>Product description</b>
                <p className="mt-2 text-plum/70">{product.description || "Product details will be updated soon."}</p>
              </div>
              <div className="py-5">
                <b>Fabric information</b>
                <p className="mt-2 text-plum/70">{product.fabric_information || product.fabrics?.join(", ") || "Fabric details will be confirmed before dispatch."}</p>
              </div>
              <div className="py-5">
                <b>Care instructions</b>
                <p className="mt-2 text-plum/70">{product.care_instructions || "Handle with care and follow the garment label."}</p>
              </div>
              <div className="py-5">
                <b>Reviews</b>
                <p className="mt-2 text-plum/70">No reviews yet.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
      {sizeGuide && <SizeGuide chart={product.size_chart} onClose={() => setSizeGuide(false)} />}
      {sizeSelection && <SizeSelection checkoutIntent={checkoutIntent} onClose={() => setSizeSelection(false)} onSaved={completeSelection} product={product} quantity={quantity} selectedColor={selectedColor} />}
    </main>
  );
}