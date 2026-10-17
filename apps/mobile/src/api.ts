import { fetchCampaigns as fetchSharedCampaigns } from "../../../packages/giving/api";
export const apiOrigin = process.env.EXPO_PUBLIC_API_URL;
export const fetchCampaigns = () => fetchSharedCampaigns(apiOrigin);
