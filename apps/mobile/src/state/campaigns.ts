import { useEffect, useState } from "react";
import { previewAppeals } from "../../../../packages/giving/appeals";
import type { Fundraiser } from "../../../../packages/giving/model";
import { fetchCampaigns, apiOrigin } from "../api";
export function useCampaigns() {
  const [data, setData] = useState<{
    campaigns: Fundraiser[];
    mode: "loading" | "demo" | "published" | "offline";
  }>({ campaigns: [], mode: "loading" });
  useEffect(() => {
    let alive = true;
    void fetchCampaigns()
      .then((result) => {
        if (alive) setData({ campaigns: result.campaigns, mode: result.mode });
      })
      .catch(() => {
        if (alive)
          setData({
            campaigns: previewAppeals,
            mode: apiOrigin ? "offline" : "demo",
          });
      });
    return () => {
      alive = false;
    };
  }, []);
  return data;
}
