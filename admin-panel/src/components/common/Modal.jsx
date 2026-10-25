import { useEffect } from "react";
import { FiX } from "react-icons/fi";

/**
 * Modal Component
 * Accessible dialog container with backdrop click and ESC key dismiss.
 */
export default function Modal({ title, children, onClose }) {
  // Listen for ESC key to close modal
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && onClose) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-xs transition-opacity"
      onMouseDown={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <section
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-7"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 id="modal-title" className="text-xl font-black text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
            aria-label="Close dialog"
          >
            <FiX className="size-5" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
