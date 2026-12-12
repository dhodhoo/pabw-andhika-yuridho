import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const STATUS_OPTIONS = ["Dipinjam", "Dikembalikan"];

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function LoanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [isNotOwner, setIsNotOwner] = useState(false);

  useEffect(() => {
    // Tunggu identitas user selesai dimuat: bila belum ada (null) berarti
    // GET /auth/me masih berjalan, jadi tunda perbandingan user_id.
    if (!user) return;

    async function loadLoan() {
      try {
        const data = await apiRequest(`/loans/${id}`);
        if (user && Number(data.user_id) !== Number(user.id)) {
          setIsNotOwner(true);
          setError(
            "Anda tidak memiliki hak akses untuk peminjaman milik pengguna lain.",
          );
          return;
        }
        setLoan(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadLoan();
  }, [id, user]);

  async function handleStatus(event) {
    const status = event.target.value;
    setSaving(true);
    setError("");
    try {
      const data = await apiRequest(`/loans/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setLoan(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus peminjaman ini? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/loans/${id}`, { method: "DELETE" });
      navigate("/loans");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Memuat peminjaman...
        </p>
      </div>
    );
  }

  if (isNotOwner || (!loan && error)) {
    return (
      <section className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs text-center">
        <div className="p-4 mb-4 text-sm text-red-800 dark:text-red-400 rounded-lg bg-red-50 dark:bg-gray-900 border border-red-200">
          {error || "Peminjaman tidak ditemukan"}
        </div>
        <Link
          to="/loans"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke daftar peminjaman
        </Link>
      </section>
    );
  }

  const book = loan?.book;
  const tanggalPinjam = formatDate(loan?.tanggal_pinjam);
  const tanggalKembali = formatDate(loan?.tanggal_kembali);

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xs">
      <div className="mb-6">
        <Link
          to="/loans"
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          ← Kembali ke daftar peminjaman
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Peminjaman #{loan.id}
        </h1>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 dark:text-red-400 rounded-lg bg-red-50 dark:bg-gray-900 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-gray-500 dark:text-gray-400">Buku</dt>
          <dd className="font-medium">
            {book ? (
              <Link to={`/books/${book.id}`} className="hover:underline">
                {book.judul}
              </Link>
            ) : (
              `#${loan.book_id}`
            )}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500 dark:text-gray-400">Status</dt>
          <dd>
            <span
              className={`inline-flex px-2 py-0.5 rounded-sm text-xs font-medium ${
                loan.status === "Dipinjam"
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                  : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
              }`}
            >
              {loan.status}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-gray-500 dark:text-gray-400">Tanggal pinjam</dt>
          <dd className="font-medium">{tanggalPinjam}</dd>
        </div>
        <div>
          <dt className="text-gray-500 dark:text-gray-400">
            Tanggal kembali
          </dt>
          <dd className="font-medium">{tanggalKembali}</dd>
        </div>
      </dl>

      <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700 space-y-4">
        <label className="block">
          <span className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
            Ubah status peminjaman
          </span>
          <select
            name="status"
            value={loan.status}
            onChange={handleStatus}
            disabled={saving}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/loans"
            className="inline-flex text-sm font-medium text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 rounded-lg px-4 py-2 transition-colors"
          >
            Kembali
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            {deleting ? "Menghapus..." : "Hapus Peminjaman"}
          </button>
        </div>
      </div>
    </section>
  );
}
