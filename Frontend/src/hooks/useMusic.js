import { useState, useEffect, useCallback } from "react";
import { getPublicMusic } from "../services/music.service";

const useMusic = ({ page = 1, limit = 20 } = {}) => {
  const [music, setMusic] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMusic = useCallback(
    async (options = {}) => {
      const currentPage = options.page ?? page;
      const currentLimit = options.limit ?? limit;

      try {
        setLoading(true);
        setError(null);

        const response = await getPublicMusic({
          page: currentPage,
          limit: currentLimit,
        });

        if (!response?.success) {
          throw new Error(response?.message || "Unable to fetch music.");
        }

        setMusic(response.data || []);
        setPagination(response.pagination || null);
      } catch (err) {
        console.error("[useMusic] Error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Something went wrong while fetching music.",
        );
      } finally {
        setLoading(false);
      }
    },
    [page, limit],
  );

  useEffect(() => {
    let active = true;

    const loadInitialMusic = async () => {
      try {
        const response = await getPublicMusic({ page, limit });

        if (!active) return;

        if (!response?.success) {
          throw new Error(response?.message || "Unable to fetch music.");
        }

        setMusic(response.data || []);
        setPagination(response.pagination || null);
        setError(null);
      } catch (err) {
        if (!active) return;
        console.error("[useMusic] Error:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Something went wrong while fetching music.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadInitialMusic();

    return () => {
      active = false;
    };
  }, [page, limit]);

  return {
    music,
    pagination,
    loading,
    error,
    fetchMusic,
  };
};

export default useMusic;
