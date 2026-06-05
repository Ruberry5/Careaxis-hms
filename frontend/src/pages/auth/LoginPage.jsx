import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../../utils/apiClient";
import { useAuth } from "../../context/AuthContext";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login, token } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(email, password);
      // AuthContext listener will handle profile fetching and navigation
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans relative">
      {/* Left Panel */}
      <div className="hidden md:flex md:w-[45%] bg-[#1e3a5f] p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <img src="/logo.png" alt="CareAxis" className="h-16 w-auto" />
          <div className="text-white/70 text-lg font-light italic mt-4">Integrated Hospital Management</div>
        </div>

        <div className="relative z-10">
          <h1 className="text-white text-5xl font-bold tracking-tight leading-tight mb-2">
            Trusted Hospital Management
          </h1>
          <p className="text-white/60 text-lg font-medium tracking-wide italic">
            Secure. Reliable. Professional.
          </p>
        </div>


        <div className="relative z-10 text-white/50 text-sm">
          &copy; 2026 CareAxis. All rights reserved.
        </div>

        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -right-20 w-60 h-60 bg-white/5 rounded-full blur-2xl"></div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 bg-white flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-slate-800">Welcome back</h1>
            <p className="text-slate-500 mt-2">Sign in to your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="relative group">
              <input
                type="email"
                id="email"
                className="block px-4 py-4 w-full text-gray-900 bg-transparent rounded-xl border border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-[#1e3a5f] peer transition-all"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label
                htmlFor="email"
                className="absolute text-gray-500 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-white px-2 peer-focus:px-2 peer-focus:text-[#1e3a5f] peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-3"
              >
                Email Address
              </label>
            </div>

            <div className="relative group">
              <input
                type="password"
                id="password"
                className="block px-4 py-4 w-full text-gray-900 bg-transparent rounded-xl border border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-[#1e3a5f] peer transition-all"
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <label
                htmlFor="password"
                className="absolute text-gray-500 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-white px-2 peer-focus:px-2 peer-focus:text-[#1e3a5f] peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-3"
              >
                Password
              </label>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 animate-pulse">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1e3a5f] hover:bg-[#152943] text-white font-semibold py-4 rounded-xl transition-all duration-300 shadow-lg shadow-blue-900/10 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span>Sign In</span>
              )}
            </button>
            
            <p className="text-center text-sm text-gray-500 mt-4">
              Don't have an account? Contact your hospital administrator to get access.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
