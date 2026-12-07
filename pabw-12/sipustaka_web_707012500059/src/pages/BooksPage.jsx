import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const data = await apiRequest("/books");
        setBooks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-16 lg:px-6">
        <div className="mx-auto max-w-screen-sm text-center lg:mb-16 mb-8">
          <h2 className="mb-4 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">
            Katalog Buku
          </h2>
          <p className="font-light text-gray-500 sm:text-xl dark:text-gray-400">
            Jelajahi koleksi SiPustaka. Daftar buku ditampilkan dari REST API
            Laravel.
          </p>

          {token && (
            <div className="mt-6 flex justify-center">
              <Link
                to="/books/new"
                className="inline-flex items-center gap-2 text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors shadow-xs"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Tambah Buku Baru
              </Link>
            </div>
          )}
        </div>

        {error && (
          <div
            className="p-4 mb-8 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200 dark:border-red-900"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-8 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 animate-pulse"
              >
                <div className="h-36 w-full bg-gray-200 dark:bg-gray-700 rounded-sm mb-4"></div>
                <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-sm mb-2"></div>
                <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="mt-3 text-lg font-medium text-gray-900 dark:text-white">
              Belum ada buku
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Tambahkan buku pertama ke katalog.
            </p>
            {token && (
              <div className="mt-6">
                <Link
                  to="/books/new"
                  className="inline-flex items-center text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2"
                >
                  Tambah Buku
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow flex flex-col"
              >
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={`Sampul ${book.judul}`}
                    className="mb-4 w-full h-44 object-cover rounded-lg bg-gray-50 dark:bg-gray-700"
                  />
                ) : (
                  <div className="mb-4 w-full h-44 rounded-lg bg-gray-100 dark:bg-gray-700 border border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 text-sm">
                    Belum ada sampul
                  </div>
                )}
                <h3 className="mb-1 text-xl font-bold tracking-tight text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  <Link to={`/books/${book.id}`}>{book.judul}</Link>
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {book.penulis}
                </p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {book.penerbit} · {book.tahun_terbit}
                </p>
                <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    Stok: {book.stok}
                  </span>
                  <Link
                    to={`/books/${book.id}`}
                    className="inline-flex items-center font-medium text-primary-600 dark:text-primary-500 hover:underline text-sm"
                  >
                    Detail
                    <svg
                      className="ml-1 w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      ></path>
                    </svg>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
