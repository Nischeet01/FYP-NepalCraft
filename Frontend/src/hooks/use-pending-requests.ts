import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMyCoCreateRequests } from "@/lib/api";

export function usePendingRequests() {
  const { isArtisan } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isArtisan()) {
      setPendingCount(0);
      return;
    }

    let mounted = true;
    setLoading(true);

    const fetchPending = async () => {
      try {
        const requests = await getMyCoCreateRequests();
        if (mounted) {
          const pending = requests.filter((r: any) => r.status === 'pending');
          setPendingCount(pending.length);
        }
      } catch (error) {
        console.error('Failed to fetch pending requests:', error);
        if (mounted) setPendingCount(0);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchPending();

    // Refresh every 30 seconds
    const interval = setInterval(fetchPending, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [isArtisan]);

  return { pendingCount, loading };
}

