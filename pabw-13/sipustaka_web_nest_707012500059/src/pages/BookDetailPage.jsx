import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookDetailPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id]);

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat buku...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <section className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs text-center">
        <div className="p-4 mb-4 text-sm text-red-800 dark:text-red-400 rounded-lg bg-red-50 dark:bg-gray-900 border border-red-200">
          {error || "Buku tidak ditemukan"}
        </div>
        <Link
          to="/books"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke daftar buku
        </Link>
      </section>
    );
  }

  return (
    <main className="pt-4 pb-16 lg:pt-8 lg:pb-24 bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800">
      <div className="px-4 mx-auto max-w-screen-xl">
        <article className="mx-auto w-full max-w-3xl">
          <div className="mb-6">
            <Link
              to="/books"
              className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
            >
              ← Kembali ke Daftar Buku
            </Link>
          </div>

          <header className="mb-6 lg:mb-8">
            <div className="flex flex-col sm:flex-row gap-6">
              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt={`Sampul ${book.judul}`}
                  className="w-40 h-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shadow-sm object-cover"
                />
              ) : (
                <div className="w-40 aspect-[2/3] rounded-lg bg-gray-100 dark:bg-gray-800 border border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center text-gray-400 text-sm">
                  Belum ada sampul
                </div>
              )}
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-500">
                  Katalog Buku
                </p>
                <h1 className="mt-1 text-3xl font-extrabold leading-tight text-gray-900 dark:text-white">
                  {book.judul}
                </h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">
                  {book.penulis}
                </p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {book.penerbit} · {book.tahun_terbit}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  <span className="font-medium text-gray-900 dark:text-white">
                    Stok: {book.stok}
                  </span>
                  {book.cover_name && (
                    <span className="text-gray-500 dark:text-gray-400">
                      Sampul: {book.cover_name}
                    </span>
                  )}
                </div>
                {token && (
                  <Link
                    to={`/books/${book.id}/edit`}
                    className="mt-5 inline-flex items-center text-sm font-medium text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 rounded-lg px-4 py-2 transition-colors"
                  >
                    Edit Buku
                  </Link>
                )}
              </div>
            </div>
          </header>
        </article>
      </div>
    </main>
  );
}
