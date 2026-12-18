import React, { useState } from "react";
import { Link } from "react-router-dom";
import Themetoggle from "../../components/ui/ThemeToggle";
// TODO: confirm the real function name/path in your auth service.
import { forgotPassword } from "../../services/auth.service";
import radio from "../../assets/images/radio.png"; // NEW asset: radio + flowers image
import vinyl from "../../assets/images/CD.png"; // NEW asset: vinyl on records stack
import carpet from "../../assets/images/carpet.png";

const inputClass =
  "w-full bg-transparent border-b-2 border-foreground/70 blur-[0.5px] py-3 font-mono text-[0.95rem] text-foreground placeholder:text-foreground/50 outline-none focus:outline-none focus:ring-0 focus:border-foreground/70 transition-colors duration-500";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getForgotErrorMessage = (err) => {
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
    return status >= 500
      ? "Something went wrong on our end. Please try again in a moment."
      : "Received an unexpected response from the server. Please try again.";
  }

  switch (status) {
    case 400:
      return "Please enter a valid email address.";
    case 429:
      return "Too many requests. Please wait a moment and try again.";
    default:
      if (status >= 500) {
        return "Something went wrong on our end. Please try again in a moment.";
      }
      return data?.message && typeof data.message === "string"
        ? data.message
        : "Unable to send the reset link right now. Please try again.";
  }
};

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    if (error) setError("");
    if (sent) setSent(false);
    setEmail(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const trimmed = email.trim();

    if (!trimmed) {
      setError("Please enter your email address.");
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSent(false);
    setLoading(true);

    try {
      await forgotPassword({ email: trimmed });
      setSent(true);
    } catch (err) {
      setError(getForgotErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background flex h-screen w-full flex-col overflow-hidden">
      <div className="mx-15 flex min-h-0 flex-1 flex-col">
        {/* Nav */}
        <div className="nav flex shrink-0 items-center justify-between gap-10 pt-2">
          <h1 className="text-[4rem] text-foreground/90 font-logo font-bold leading-none blur-[0.5px]">
            Sokoon.
          </h1>
          <span className="hidden h-px flex-1 bg-foreground/50 md:block" />
          <div className="flex items-center gap-5">
            <h3 className="flex items-center gap-2 text-[1rem] leading-none text-foreground/70 font-mono font-medium uppercase tracking-widest">
              A Space For Music
              <span className="inline-block w-3 h-[2px] bg-foreground/80 blur-[0.6px]" />
            </h3>
            <Themetoggle />
          </div>
        </div>

        <div className="mt-4 mb-6 flex min-h-0 flex-1 items-stretch justify-between">
          {/* Left editorial side */}
          <div className="flex min-h-0 flex-[70%] flex-col pr-10">
            <h1 className="shrink-0 font-logo text-[clamp(2rem,7vh,4.5rem)] font-normal leading-[1.05] tracking-[-0.02em] text-foreground">
              Lost your
              <br />
              password?
              <br />
              <span className="italic text-[#8a5a3a] dark:text-[#c58b5e]">
                It happens.
              </span>
            </h1>

            <p className="mt-[2vh] shrink-0 font-mono text-[clamp(0.75rem,1.7vh,0.95rem)] uppercase leading-[1.7] tracking-[0.2em] text-foreground">
              We’ll help you get back to
              <br />
              your music, real quick.
            </p>

            {/* Collage fills the remaining height */}
            <div className="mt-[2vh] grid min-h-0 flex-1 grid-cols-[1.95fr_1fr] gap-2">
              <img
                src={radio}
                alt="Vintage radio on a wooden table beside bougainvillea"
                className="h-full min-h-0 w-full object-cover"
              />
              <div className="grid min-h-0 grid-rows-2 gap-2">
                <img
                  src={vinyl}
                  alt="Vinyl record resting on a stack of records"
                  className="h-full min-h-0 w-full object-cover"
                />
                <img
                  src={carpet}
                  alt="Traditional patterned carpet"
                  className="h-full min-h-0 w-full object-cover"
                />
              </div>
            </div>

            <div className="mt-3 w-[65%] shrink-0 border-t border-foreground/50 pt-2 font-mono text-[0.75rem] uppercase tracking-widest text-foreground">
              <div className="flex items-center justify-between">
                <span>Indian Music</span>
                <span aria-hidden="true">•</span>
                <span>Heritage</span>
                <span aria-hidden="true">•</span>
                <span>Stories</span>
              </div>
            </div>
          </div>

          {/* Right form side */}
          <div className="form flex min-h-0 flex-[30%] flex-col justify-center border-l border-foreground/20 px-10">
            <p className="font-mono text-[0.95rem] font-semibold uppercase tracking-widest text-foreground/80">
              / Forgot password
            </p>

            <h1 className="my-[3vh] font-logo text-[clamp(2.5rem,8vh,4.5rem)] font-medium leading-[1] tracking-tight text-foreground">
              Reset your
              <br />
              password.
            </h1>

            <h3 className="font-mono text-[clamp(0.75rem,1.7vh,0.95rem)] uppercase leading-[1.7] tracking-widest text-foreground/80">
              Enter your registered email address
              <br />
              and we’ll send you a reset link.
            </h3>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-[4vh] flex flex-col gap-[3vh]"
            >
              <input
                type="email"
                name="email"
                placeholder="Email address"
                autoComplete="email"
                required
                className={inputClass}
                value={email}
                onChange={handleChange}
                aria-label="Email address"
                aria-invalid={Boolean(error)}
              />

              {error && (
                <p
                  role="alert"
                  aria-live="polite"
                  className="border-l-2 border-[#9e2a2b] bg-[#9e2a2b]/8 px-3 py-2 font-mono text-[0.82rem] leading-snug text-[#7f1d1d] dark:border-[#e07a7a] dark:bg-[#e07a7a]/10 dark:text-[#f5b7b1]"
                >
                  {error}
                </p>
              )}

              {sent && (
                <p
                  role="status"
                  aria-live="polite"
                  className="border-l-2 border-foreground/70 bg-foreground/5 px-3 py-2 font-mono text-[0.82rem] leading-snug text-foreground"
                >
                  If an account exists for that email, a reset link is on its
                  way. Check your inbox.
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                aria-busy={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-4 bg-foreground py-4 font-logo text-[1.4rem] text-background transition duration-500 ease-in-out hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  "Sending..."
                ) : (
                  <>
                    Send reset link <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-[3vh] flex flex-col items-center gap-2">
              <div className="flex w-full items-center gap-6">
                <span className="h-px flex-1 bg-foreground/30" />
                <span className="font-mono text-[0.85rem] uppercase tracking-widest text-foreground/80">
                  Remembered it?
                </span>
                <span className="h-px flex-1 bg-foreground/30" />
              </div>
              <Link
                to="/"
                className="border-b border-foreground pb-0.5 font-logo text-[1.4rem] italic text-foreground"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
