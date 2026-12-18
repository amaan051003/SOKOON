import React from "react";
import { useState } from "react";
import useAuth from "../../hooks/useAuth";
import { Link, useNavigate } from "react-router-dom";
import { getRoleHome } from "../../utils/roleRedirect";
import Themetoggle from "../../components/ui/ThemeToggle";
import musician from "../../assets/images/manwithguiter.png";
import vinyl from "../../assets/images/CD.png";
import flowers from "../../assets/images/flower.png";
import carpet from "../../assets/images/carpet.png";

const inputClass =
  "w-full bg-transparent border-b-2 border-foreground/70 blur-[0.5px] py-3 font-mono text-[0.95rem] text-foreground placeholder:text-foreground/50 outline-none focus:outline-none focus:ring-0 focus:border-foreground/70 transition-colors duration-500";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getLoginErrorMessage = (err) => {
  // Network error, timeout, or backend unavailable (no HTTP response received)
  if (!err?.response) {
    if (
      err?.request ||
      err?.code === "ERR_NETWORK" ||
      err?.code === "ECONNABORTED"
    ) {
      return "Unable to reach the server. Please check your connection and try again.";
    }
    return "Received an unexpected response from the server. Please try again.";
  }

  const { status, data } = err.response;

  // Guard against malformed or non-object error payloads
  if (data !== undefined && data !== null && typeof data !== "object") {
    if (status >= 500) {
      return "Something went wrong on our end. Please try again in a moment.";
    }
    return "Received an unexpected response from the server. Please try again.";
  }

  switch (status) {
    case 400:
      return "Please enter a valid email address and password.";
    case 401:
      return "Invalid email or password. Please check your credentials and try again.";
    case 403:
      return "Your account is currently disabled or blocked. Please contact support.";
    case 404:
      return "Login service is currently unavailable. Please try again later.";
    case 429:
      return "Too many login attempts. Please wait a moment and try again.";
    default:
      if (status >= 500) {
        return "Something went wrong on our end. Please try again in a moment.";
      }
      return data?.message && typeof data.message === "string"
        ? data.message
        : "Unable to sign in right now. Please try again.";
  }
};

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (error) {
      setError("");
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const trimmedEmail = formData.email.trim();
    const { password } = formData;

    if (!trimmedEmail && !password) {
      setError("Please enter your email address and password.");
      return;
    }

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const loggedInUser = await login({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe,
      });

      if (!loggedInUser || typeof loggedInUser !== "object") {
        setError(
          "Received an unexpected response from the server. Please try again.",
        );
        return;
      }

      navigate(getRoleHome(loggedInUser), {
        replace: true,
      });
    } catch (err) {
      setError(getLoginErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  return (
    <div className="auth-page-scale bg-background">
      <div className="mx-5 sm:mx-10 lg:mx-15">
        <div className="nav flex flex-wrap items-center justify-between gap-4 pt-2">
          <div>
            <h1 className="text-[2.75rem] sm:text-[3.5rem] lg:text-[4rem] text-foreground/90 font-logo font-bold blur-[0.5px]">
              Sokoon.
            </h1>
          </div>
          <div className="flex items-center gap-5">
            <h3 className="hidden sm:flex items-center gap-2 text-[1.1rem] leading-none text-foreground/70 font-mono font-medium">
              A Space For Music
              <span className="inline-block w-8 h-[2px] bg-foreground/80 blur-[0.6px]" />
            </h3>
            <Themetoggle />
          </div>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="w-full lg:flex-[70%] lg:min-w-0">
            <section className="@container relative min-h-[420px] sm:min-h-[580px] lg:min-h-[750px] w-full overflow-hidden">
              {/* Editorial Text */}
              <div className="absolute left-[6.4%] top-[11%] z-10 w-[38%]">
                <h1 className="font-logo text-[clamp(2rem,5.2cqw,4.5rem)] font-normal leading-[1.2] tracking-[-0.02em] text-foreground">
                  Some songs
                  <br />
                  don’t just play.
                  <br />
                  <span className="italic text-[#5a3220] dark:text-[#c58b5e]">
                    They stay
                    <br />
                    with us.
                  </span>
                </h1>

                <div className="mt-[4.5cqw] h-px w-6 bg-foreground" />

                <p className="mt-[4cqw] font-mono text-[clamp(10px,1.2cqw,13px)] leading-[1.7] tracking-[0.3em] text-foreground">
                  INDIAN MUSIC
                  <br />
                  HERITAGE
                  <br />
                  AND STORIES
                </p>
              </div>

              {/* Main Musician Image */}
              <img
                src={musician}
                alt="Indian classical musician playing sitar"
                className="absolute left-[39.2%] top-[1%] h-[77%] w-[40%] object-cover"
              />

              {/* Vinyl Image */}
              <img
                src={vinyl}
                alt="Vintage vinyl record"
                className="absolute left-[80%] top-[41%] h-[37.5%] w-[15.4%] object-cover object-right"
              />

              {/* Flowers Image */}
              <img
                src={flowers}
                alt="Bougainvillea flowers in sunlight"
                className="absolute left-[24.5%] top-[60%] h-[38%] w-[14%] object-cover"
              />

              {/* Carpet Image */}
              <img
                src={carpet}
                alt="Traditional patterned carpet"
                className="absolute left-[43.4%] top-[79.9%] h-[18%] w-[46.2%] object-cover"
              />
            </section>
          </div>
          <div className="form w-full lg:flex-[30%] lg:min-w-0 lg:min-h-[700px] lg:border-l border-foreground/20 px-2 sm:px-6 lg:px-10 py-8 lg:py-0">
            <p className="font-mono text-[1rem] font-semibold uppercase tracking-widest text-foreground/60">
              / Login
            </p>

            <h1 className="my-5 font-logo text-[5rem] font-medium leading-[0.9] tracking-tight text-foreground">
              Welcome
              <br />
              back.
            </h1>

            <h3 className="font-mono text-[0.95rem] uppercase tracking-widest text-foreground/80">
              Your music is waiting for you.
            </h3>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-12 flex flex-col gap-8"
            >
              <input
                type="email"
                name="email"
                placeholder="Email address"
                className={inputClass}
                value={formData.email}
                onChange={handleChange}
                aria-invalid={Boolean(error)}
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  className={`${inputClass} pr-10`}
                  value={formData.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(error)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-0 top-1/2 -translate-y-1/2 cursor-pointer text-foreground"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {showPassword && <path d="M4 4l16 16" />}
                  </svg>
                </button>
              </div>

              <div className="flex items-center justify-between font-mono text-[0.85rem] text-foreground">
                <label
                  htmlFor="remember"
                  className="flex cursor-pointer items-center gap-3"
                >
                  <input
                    type="checkbox"
                    id="remember"
                    name="remember"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="size-5 cursor-pointer appearance-none rounded-[3px]
    border border-foreground/70 checked:bg-foreground"
                  />
                  Remember me
                </label>
                <div className="border-b border-foreground/60 pb-0.5 cursor-pointer">
                  <Link to="/forgot-password">Forgot password?</Link>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  aria-live="polite"
                  className="border-l-2 border-[#9e2a2b] bg-[#9e2a2b]/8 px-3 py-2 font-mono text-[0.82rem] leading-snug text-[#7f1d1d] dark:border-[#e07a7a] dark:bg-[#e07a7a]/10 dark:text-[#f5b7b1]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                aria-busy={loading}
                className="flex w-full cursor-pointer mt-5 items-center justify-center gap-4 bg-foreground py-4 font-logo text-[1.4rem] text-background transition duration-500 ease-in-out hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  "Signing in..."
                ) : (
                  <>
                    Sign in <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-2 flex flex-col items-center gap-2">
              <div className="flex w-full items-center gap-6 mt-2">
                <span className="h-px flex-1 bg-foreground/20" />
                <span className="font-mono text-[0.85rem] uppercase tracking-widest text-foreground/60 cursor-pointer">
                  New here?
                </span>
                <span className="h-px flex-1 bg-foreground/20" />
              </div>
              <div
                className="border-b border-foreground pb-0.5
                font-logo text-[1.3rem] italic text-foreground cursor-pointer"
              >
                <Link
                  to="/register"
                  className="border-b border-foreground pb-0.5 font-logo text-[1.3rem] italic text-foreground"
                >
                  Create an account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
