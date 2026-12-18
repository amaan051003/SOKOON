import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getRoleHome } from "../../utils/roleRedirect";
import Themetoggle from "../../components/ui/ThemeToggle";
import musician from "../../assets/images/manwithguiter.png";
import vinyl from "../../assets/images/CD.png";
import flowers from "../../assets/images/flower.png";
import carpet from "../../assets/images/carpet.png";

const inputClass =
  "w-full bg-transparent border-b-2 border-foreground/70 blur-[0.5px] py-3 font-mono text-[0.95rem] text-foreground placeholder:text-foreground/50 outline-none focus:outline-none focus:ring-0 focus:border-foreground/70 transition-colors duration-500";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ["listener", "artist"];

const getRegisterErrorMessage = (err) => {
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

  if (data !== undefined && data !== null && typeof data !== "object") {
    if (status >= 500) {
      return "Something went wrong on our end. Please try again in a moment.";
    }
    return "Received an unexpected response from the server. Please try again.";
  }

  const serverMessage =
    data?.message && typeof data.message === "string" ? data.message : "";

  switch (status) {
    case 400:
      return (
        serverMessage ||
        "Some details look invalid. Please check your entries and try again."
      );
    case 409:
      return "This email is already registered. Try signing in instead.";
    case 422:
      return serverMessage || "Please check your details and try again.";
    case 429:
      return "Too many attempts. Please wait a moment and try again.";
    default:
      if (status >= 500) {
        return "Something went wrong on our end. Please try again in a moment.";
      }
      return serverMessage || "Unable to register right now. Please try again.";
  }
};

const Register = () => {
  const { register, registerAsArtist } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("listener");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    artistName: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isArtist = role === "artist";

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (error) setError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (nextRole) => {
    if (loading) return;
    if (error) setError("");
    setRole(nextRole);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const name = formData.name.trim();
    const email = formData.email.trim();
    const artistName = formData.artistName.trim();
    const { password } = formData;

    if (!ROLES.includes(role)) {
      setError("Please choose whether you are a listener or an artist.");
      return;
    }
    if (!name) {
      setError("Please enter your name.");
      return;
    }
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (isArtist && !artistName) {
      setError("Please enter your artist name.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      let registeredUser;

      if (isArtist) {
        // POST /api/artist/register
        // TODO: confirm these field names against your artist controller.
        registeredUser = await registerAsArtist({
          name,
          email,
          password,
          artistName,
        });
      } else {
        // POST /api/auth/register (backend assigns role: "user")
        registeredUser = await register({ name, email, password });
      }

      // If the backend returned a user, we are signed in: go to the role home.
      // Otherwise no session was created, so send them to login.
      if (registeredUser && typeof registeredUser === "object") {
        navigate(getRoleHome(registeredUser), { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      setError(getRegisterErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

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
              / Register
            </p>

            <h1 className="my-5 font-logo text-[5rem] font-medium leading-[0.9] tracking-tight text-foreground">
              Find your
              <br />
              space.
            </h1>

            <h3 className="font-mono text-[0.95rem] uppercase tracking-widest text-foreground/80">
              Your next musical journey starts here.
            </h3>

            <form
              onSubmit={handleSubmit}
              noValidate
              className={`mt-6 flex flex-col ${isArtist ? "gap-4" : "gap-6"}`}
            >
              {/* Role selector */}
              <div
                role="radiogroup"
                aria-label="Account type"
                className="grid grid-cols-2 border border-foreground/70"
              >
                {ROLES.map((r) => {
                  const selected = role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleRoleChange(r)}
                      className={`cursor-pointer py-3 font-logo text-[1.15rem] capitalize transition duration-500 ease-in-out focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                        selected
                          ? "bg-foreground text-background"
                          : "bg-transparent text-foreground/70 hover:text-foreground"
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                name="name"
                placeholder="Your name"
                autoComplete="name"
                required
                className={inputClass}
                value={formData.name}
                onChange={handleChange}
                aria-label="Username"
                aria-invalid={Boolean(error)}
              />

              {isArtist && (
                <input
                  type="text"
                  name="artistName"
                  placeholder="Artist name"
                  required
                  className={inputClass}
                  value={formData.artistName}
                  onChange={handleChange}
                  aria-label="Artist name"
                  aria-invalid={Boolean(error)}
                />
              )}

              <input
                type="email"
                name="email"
                placeholder="Email address"
                autoComplete="email"
                required
                className={inputClass}
                value={formData.email}
                onChange={handleChange}
                aria-label="Email address"
                aria-invalid={Boolean(error)}
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className={`${inputClass} pr-10`}
                  value={formData.password}
                  onChange={handleChange}
                  aria-label="Password"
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
                className="flex w-full cursor-pointer mt-2 items-center justify-center gap-4 bg-foreground py-4 font-logo text-[1.4rem] text-background transition duration-500 ease-in-out hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  "Creating account..."
                ) : (
                  <>
                    Create account <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-2 flex flex-col items-center gap-2">
              <div className="flex w-full items-center gap-6 mt-2">
                <span className="h-px flex-1 bg-foreground/20" />
                <span className="font-mono text-[0.85rem] uppercase tracking-widest text-foreground/60">
                  Or
                </span>
                <span className="h-px flex-1 bg-foreground/20" />
              </div>

              <Link
                to="/"
                className="border-b border-foreground pb-0.5 font-logo text-[1.3rem] italic text-foreground"
              >
                Already have an account?
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
