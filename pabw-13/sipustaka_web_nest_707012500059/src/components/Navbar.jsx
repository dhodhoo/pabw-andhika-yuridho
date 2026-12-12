import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50">
      <nav className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 dark:bg-gray-800 dark:border-gray-700 shadow-xs">
        <div className="flex justify-between items-center mx-auto max-w-screen-xl">
          <Link to="/" className="flex items-center space-x-3">
            <svg
              className="w-8 h-8 text-primary-600 dark:text-primary-500"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M5 2a1 1 0 00-1 1v14a1 1 0 001 1h1V2H5zm11 0H8v16h8a1 1 0 001-1V3a1 1 0 00-1-1z"></path>
            </svg>
            <span className="self-center text-2xl font-bold tracking-tight text-gray-900 whitespace-nowrap dark:text-white">
              Si
              <span className="text-primary-600 dark:text-primary-500">
                Pustaka
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/books"
              className="text-gray-800 dark:text-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 dark:hover:bg-gray-700 transition-colors"
            >
              Katalog
            </Link>
            {token ? (
              <>
                <Link
                  to="/loans"
                  className="text-gray-800 dark:text-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 dark:hover:bg-gray-700 transition-colors"
                >
                  Peminjaman
                </Link>
                {user?.name && (
                  <span className="hidden md:inline-block text-sm font-medium text-gray-700 dark:text-gray-300 mr-1">
                    Halo,{" "}
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {user.name}
                    </span>
                  </span>
                )}
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 hover:bg-red-50 focus:ring-4 focus:ring-red-100 font-medium rounded-lg text-sm px-3 sm:px-3.5 py-2 dark:text-gray-300 dark:hover:text-red-400 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-800 dark:text-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 dark:hover:bg-gray-700 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
