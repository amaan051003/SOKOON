import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import { getRoleHome } from "../../utils/roleRedirect";
import notFoundBackground from "../../assets/images/404-background.webp";

const EASE_OUT = [0.22, 1, 0.36, 1];

const scopedCss = `
  .nf-accent {
    color: #a8431f;
  }

  .dark .nf-accent {
    color: #d98a63;
  }

  .nf-bg {
    filter: none;
  }

  .dark .nf-bg {
    filter: brightness(0.62) saturate(0.88) contrast(1.05);
  }
`;

export default function NotFound() {
  const navigate = useNavigate();
  const { user, status, checkAuth } = useAuth();
  const reduceMotion = useReducedMotion();

  const rise = (distance, duration, delay) => ({
    initial: {
      opacity: 0,
      y: reduceMotion ? 0 : distance,
    },
    animate: {
      opacity: 1,
      y: 0,
    },
    transition: {
      duration: reduceMotion ? 0.2 : duration,
      delay: reduceMotion ? 0 : delay,
      ease: EASE_OUT,
    },
  });

  const handleGoHome = async () => {
    let currentUser = user;

    if (!currentUser && (status === "idle" || status === "checking")) {
      try {
        const result = await checkAuth();
        currentUser = result?.user ?? result ?? null;
      } catch {
        currentUser = null;
      }
    }

    navigate(currentUser?.role ? getRoleHome(currentUser) : "/", {
      replace: true,
    });
  };

  const handleExplore = () => {
    navigate("/explore");
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden overflow-y-auto bg-background text-foreground">
      <style>{scopedCss}</style>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[38%] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_28%)] lg:inset-0 lg:[mask-image:none]"
        initial={{
          opacity: 0,
          scale: reduceMotion ? 1 : 1.04,
        }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
        transition={{
          duration: reduceMotion ? 0.2 : 1.4,
          ease: EASE_OUT,
        }}
      >
        <motion.div
          className="nf-bg h-full w-full bg-no-repeat bg-center bg-cover lg:bg-[length:100%_100%]"
          style={{
            backgroundImage: `url(${notFoundBackground})`,
          }}
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, -2, 0],
                  y: [0, 2, 0],
                }
          }
          transition={{
            duration: 28,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 1.6,
          }}
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-background/55 via-background/10 to-transparent lg:block"
      />

      <section className="relative z-10 flex min-h-screen flex-col justify-start px-6 pb-10 pt-16 sm:px-20 sm:pt-20 lg:justify-center lg:px-[17vw] lg:pb-0 lg:pt-0">
        <div className="max-w-[44rem]">
          <motion.h1
            className="font-logo font-light italic leading-[0.85] tracking-tight"
            {...rise(35, 0.9, 0.25)}
          >
            <span className="block text-[clamp(6.5rem,26vw,10rem)] sm:text-[clamp(8rem,22vw,13rem)] lg:text-[clamp(8rem,16vw,17rem)]">
              404
            </span>
          </motion.h1>

          <motion.h2
            className="mt-4 font-logo text-[clamp(2.25rem,8vw,3.25rem)] font-normal leading-[1.05] sm:mt-6 lg:text-[clamp(2.5rem,4.2vw,4.25rem)]"
            {...rise(20, 0.8, 0.6)}
          >
            Page <em className="nf-accent font-normal">Not Found.</em>
          </motion.h2>

          <motion.p
            className="mt-6 max-w-[22rem] font-mono text-sm leading-relaxed sm:text-base"
            {...rise(14, 0.7, 0.85)}
          >
            Seems like you&rsquo;ve wandered off the beat.
          </motion.p>

          <motion.div
            className="mt-8 h-px w-14 bg-foreground/70"
            {...rise(0, 0.7, 1.0)}
          />

          <motion.div
            className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-5"
            {...rise(16, 0.7, 1.1)}
          >
            <motion.button
              type="button"
              onClick={handleGoHome}
              whileHover={reduceMotion ? undefined : { scale: 1.02 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              className="group inline-flex items-center gap-3 bg-foreground px-8 py-4 font-mono text-sm text-background transition-opacity duration-300 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              Go Home
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleExplore}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              className="group relative bg-transparent py-2 font-mono text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              Explore Music
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-[0.62] bg-current transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </motion.button>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
