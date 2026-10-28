"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
import { FiHeart, FiMinus, FiPlus, FiTruck, 
  FiX, FiZoomIn, FiChevronLeft, FiChevronRight } from "react-icons/fi";

const taka = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;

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

function ImageZoomDialog({ image, title, onClose }) {
  if (!image) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-plum/80 p-4" role="dialog" aria-label={`${title} image zoom`} aria-modal="true" onClick={onClose}>
      <div className="relative max-h-[92vh] w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
        <button aria-label="Close zoomed image" className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-white text-plum shadow" onClick={onClose} type="button">
          <FiX />
        </button>
        <img alt={`${title} enlarged`} className="max-h-[92vh] w-full object-contain" src={image} />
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
            {profile.fields.map((field) => (
              <label className="text-sm font-semibold text-plum" key={field.field_key}>
                {field.label}{field.is_required ? " *" : ""}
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
      <button className="mt-5 w-full bg-burgundy px-5 py-4 text-sm font-bold tracking-[.1em] text-cream uppercase disabled:cursor-wait disabled:opacity-60" disabled={uploadingPhoto} onClick={submit} type="button">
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
  const [zoomOpen, setZoomOpen] = useState(false);
  const [lens, setLens] = useState({ visible: false, x: 50, y: 50 });
  const [checkoutIntent, setCheckoutIntent] = useState("cart");
  const [sizeGuide, setSizeGuide] = useState(false);
  const [sizeSelection, setSizeSelection] = useState(false);
  const [notice, setNotice] = useState("");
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
    const bounds = event.currentTarget.getBoundingClientRect();
    setLens({
      visible: true,
      x: Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100)),
      y: Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100)),
    });
  }

  return (
    <main className="min-h-screen bg-cream pb-16">
      <header className="border-y border-plum/10 bg-beige/35 px-4 py-10 text-center sm:py-14">
        <p className="text-xs font-bold tracking-[.22em] text-rose-gold uppercase">Home / Shop / {product.category || "Product"}</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-plum sm:text-5xl">Product Details</h1>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="group border-1 border-gray-300 aspect-square  relative  overflow-hidden bg-beige" onMouseLeave={() => setLens((current) => ({ ...current, visible: false }))} onMouseMove={moveLens}>
              {images[active] ? <button aria-label="Zoom product image" className="absolute inset-0 z-[1] cursor-zoom-in" onClick={() => setZoomOpen(true)} type="button" /> : null}
              {images[active] ? (
                <Image alt={`${product.title} image ${active + 1}`} className="object" fill priority sizes="(max-width: 1000px) 100vw, 50vw" src={images[active]} unoptimized />
              ) : (
                <div className="grid h-full place-items-center text-sm text-plum/50">No product image available</div>
              )}
              {images[active] && lens.visible && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute z-[3] size-40 rounded-full border-2 border-white shadow-[0_4px_18px_rgba(0,0,0,.35)]"
                  style={{
                    left: `${lens.x}%`,
                    top: `${lens.y}%`,
                    transform: "translate(-50%, -50%)",
                    backgroundImage: `url(${images[active]})`,
                    backgroundPosition: `${lens.x}% ${lens.y}%`,
                    backgroundSize: "250%",
                  }}
                />
              )}
              {images.length > 1 && (
                <>
                  <button aria-label="Previous image" className="absolute left-3 top-1/2 z-[4] grid size-10 -translate-y-1/2 place-items-center bg-white/90 shadow" onClick={() => setActive((active - 1 + images.length) % images.length)} type="button">
                    <FiChevronLeft />
                  </button>
                  <button aria-label="Next image" className="absolute right-3 top-1/2 z-[4] grid size-10 -translate-y-1/2 place-items-center bg-white/90 shadow" onClick={() => setActive((active + 1) % images.length)} type="button">
                    <FiChevronRight />
                  </button>
                </>
              )}
              <button aria-label="Zoom product image" className="absolute bottom-4 right-4 z-[4] grid size-10 place-items-center rounded-full bg-white/90 shadow" onClick={() => setZoomOpen(true)} type="button">
                <FiZoomIn />
              </button>
            </div>
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {images.map((image, index) => (
                  <button aria-label={`View image ${index + 1}`} className={`relative aspect-square overflow-hidden border-2 ${active === index ? "border-burgundy" : "border-transparent"}`} key={`${image}-${index}`} onClick={() => setActive(index)} type="button">
                    <Image alt=""  fill sizes="120px" src={image} unoptimized />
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
          <section>
            <p className="text-xs font-semibold tracking-[.2em] text-rose-gold uppercase">{product.category}</p>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-plum sm:text-4xl">{product.title}</h1>
            <div className="mt-5 flex items-baseline gap-3">
              <p className="text-2xl font-semibold text-burgundy">{taka(sale || price)}</p>
              {sale && (
                <>
                  <del className="text-sm text-plum/50">{taka(price)}</del>
                  <span className="bg-beige px-2 py-1 text-xs font-bold text-burgundy">{Math.round((1 - sale / price) * 100)}% OFF</span>
                </>
              )}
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
              <button className="border border-burgundy px-4 py-4 text-sm font-bold text-burgundy uppercase disabled:opacity-40" disabled={!stock} onClick={() => beginCheckout("cart")} type="button">
                Add to cart
              </button>
              <button aria-label={wishlist ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wishlist} className={`grid size-14 place-items-center border ${wishlist ? "border-burgundy bg-burgundy text-cream" : "border-plum/20"}`} onClick={toggleFavorite} type="button">
                <FiHeart fill={wishlist ? "currentColor" : "none"} />
              </button>
            </div>
            <button className="mt-3 w-full bg-burgundy px-4 py-4 text-sm font-bold tracking-[.1em] text-cream uppercase disabled:opacity-40" disabled={!stock} onClick={() => beginCheckout("buy")} type="button">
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
      {zoomOpen && <ImageZoomDialog image={images[active]} onClose={() => setZoomOpen(false)} title={product.title} />}
      {sizeGuide && <SizeGuide chart={product.size_chart} onClose={() => setSizeGuide(false)} />}
      {sizeSelection && <SizeSelection checkoutIntent={checkoutIntent} onClose={() => setSizeSelection(false)} onSaved={completeSelection} product={product} quantity={quantity} selectedColor={selectedColor} />}
    </main>
  );
}