import ProductDetailsClient from "@/components/ProductDetailsClient";
import Link from "next/link";
import { notFound } from "next/navigation";
import api from "@/lib/axios";

// Product details come from the live catalogue API and cannot be prerendered.
export const instant = false;

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params;
  let product;

  try {
    const response = await api.get(
      `/products/slug/${encodeURIComponent(slug)}`
    );
    product = response.data?.data;

    if (!product) {
      throw new Error("Product response did not contain a product");
    }
  } catch (error) {
    if (error.response?.status === 404) notFound();

    console.error("Unable to load product details:", error);
    throw error;
  }

  const images = Array.isArray(product.images) ? product.images : [];
  const price = Number(product.price);

  return <ProductDetailsClient product={product} />;

  /*
    <main className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-10 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-plum/60">
          <Link className="transition hover:text-burgundy" href="/">
            Home
          </Link>
          <span className="px-2" aria-hidden="true">/</span>
          <Link className="transition hover:text-burgundy" href="/shop">
            Shop
          </Link>
          <span className="px-2" aria-hidden="true">/</span>
          <span className="text-plum">{product.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {images.length ? (
              images.map((image, index) => (
                <div
                  className={`relative aspect-[4/5] overflow-hidden bg-beige ${
                    index === 0 ? "col-span-2" : ""
                  }`}
                  key={`${image}-${index}`}
                >
                  <Image
                    alt={`${product.title} - image ${index + 1}`}
                    className="object-cover"
                    fill
                    priority={index === 0}
                    sizes={
                      index === 0
                        ? "(max-width: 1024px) 100vw, 50vw"
                        : "(max-width: 640px) 50vw, 25vw"
                    }
                    src={image}
                  />
                </div>
              ))
            ) : (
              <div className="col-span-2 grid aspect-[4/5] place-items-center bg-beige text-sm text-plum/50">
                No product image available
              </div>
            )}
          </div>

          <section className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold tracking-[0.2em] text-rose-gold uppercase">
              {product.category}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-plum sm:text-4xl">
              {product.title}
            </h1>

            <p className="mt-5 text-2xl font-semibold text-burgundy">
              ৳{price.toLocaleString("en-BD")}
            </p>

            {product.description && (
              <div className="mt-7 border-t border-plum/10 pt-6">
                <h2 className="text-sm font-semibold tracking-wide text-plum uppercase">
                  Product details
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-plum/75">
                  {product.description}
                </p>
              </div>
            )}

            {product.colors?.length > 0 && (
              <div className="mt-7 border-t border-plum/10 pt-6">
                <h2 className="text-sm font-semibold tracking-wide text-plum uppercase">
                  Available colors
                </h2>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {product.colors.map((color) => (
                    <li
                      className="flex items-center gap-2 rounded-full border border-plum/10 bg-white px-3 py-2 text-sm text-plum"
                      key={`${color.name}-${color.code}`}
                    >
                      <span
                        aria-hidden="true"
                        className="size-4 rounded-full border border-plum/15"
                        style={{ backgroundColor: color.code }}
                      />
                      {color.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 border-t border-plum/10 pt-6">
              <p
                className={`text-sm font-medium ${
                  Number(product.stock) > 0 ? "text-emerald-700" : "text-burgundy"
                }`}
              >
                {Number(product.stock) > 0
                  ? `${product.stock} in stock`
                  : "Out of stock"}
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
  */
}
