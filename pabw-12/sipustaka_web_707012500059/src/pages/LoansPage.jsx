import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    async function loadLoans() {
      try {
        const data = await apiRequest("/loans");
        setLoans(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadLoans();
  }, []);

  async function handleDelete(id) {
    const confirmed = window.confirm("Hapus peminjaman ini?");
    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    try {
      await apiRequest(`/loans/${id}`, { method: "DELETE" });
      setLoans((current) => current.filter((l) => l.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-16 lg:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="mb-1 text-2xl tracking-tight font-extrabold text-gray-900 dark:text-white">
              Peminjaman Saya
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Daftar peminjaman milik akun yang sedang login.
            </p>
          </div>
          <Link
            to="/loans/new"
            className="inline-flex items-center gap-2 text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors"
          >
            <svg
              className="w-4 h-4"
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
            Pinjam Buku
          </Link>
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
          <p className="text-gray-500 dark:text-gray-400">Memuat data...</p>
        ) : loans.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Belum ada peminjaman
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Pinjamkan buku pertama Anda sekarang.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                <tr>
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">Buku</th>
                  <th className="px-4 py-3 font-medium">Pinjam</th>
                  <th className="px-4 py-3 font-medium">Kembali</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {loans.map((loan) => (
                  <tr
                    key={loan.id}
                    className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      #{loan.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {loan.book ? (
                        <Link to={`/books/${loan.book.id}`} className="hover:underline">
                          {loan.book.judul}
                        </Link>
                      ) : (
                        `#${loan.book_id}`
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {formatDate(loan.tanggal_pinjam)}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {formatDate(loan.tanggal_kembali)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-sm text-xs font-medium ${
                          loan.status === "Dipinjam"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                        }`}
                      >
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/loans/${loan.id}`}
                          className="text-primary-600 dark:text-primary-500 hover:underline font-medium"
                        >
                          Detail
                        </Link>
                        <button
                          onClick={() => handleDelete(loan.id)}
                          disabled={deletingId === loan.id}
                          className="text-red-600 dark:text-red-400 hover:underline font-medium disabled:opacity-50 cursor-pointer"
                        >
                          {deletingId === loan.id ? "Menghapus..." : "Hapus"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
