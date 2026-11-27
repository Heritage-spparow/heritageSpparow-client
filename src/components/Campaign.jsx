import React, { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { campaignAPI } from "../services/api";
import CampaignMasonry from "./CampaignMasonry";
import SEO from "./SEO";

export default function CampaignPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    campaignAPI.getAll()
      .then(({ data }) => {
        if (mounted) setCampaigns(data?.campaigns || []);
      })
      .catch((err) => {
        if (!mounted) return;
        console.error("Campaign load error:", err);
        setError("Campaigns are unavailable right now. Please try again shortly.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, [retryCount]);

  const galleryImages = campaigns.flatMap((campaign) =>
    (campaign.images || []).map((image, index) => ({
      ...image,
      campaignId: campaign._id,
      campaignName: campaign.campaignName,
      imageIndex: index,
    }))
  );
  const campaignsWithCover = campaigns.filter((campaign) => campaign.images?.[0]?.url);

  return (
    <main className="campaign-page-texture min-h-[calc(100vh-3.5rem)] pb-20 pt-12 text-[#737144] sm:pt-14">
      <SEO
        title="Campaigns | Heritage Sparrow"
        description="Explore the stories and image collections behind Heritage Sparrow campaigns."
        canonicalPath="/campaign"
      />

      <h1 className="mb-12 px-4 text-xl font-normal uppercase tracking-[0.04em] text-[#737144] sm:px-6">
        Campaigns
      </h1>

      {loading ? (
        <div className="flex min-h-72 items-center justify-center gap-3 text-sm text-[#737144]" role="status">
          <LoaderCircle className="h-5 w-5 animate-spin" /> Loading campaigns
        </div>
      ) : error ? (
        <div className="mx-4 border-y border-[#737144]/20 px-6 py-14 text-center sm:mx-6">
          <p className="text-sm">{error}</p>
          <button
            type="button"
            onClick={() => { setError(""); setLoading(true); setRetryCount((count) => count + 1); }}
            className="mt-5 border-b border-[#737144] pb-1 text-xs uppercase tracking-[0.2em]"
          >
            Retry
          </button>
        </div>
      ) : galleryImages.length === 0 ? (
        <div className="px-4 py-14 text-sm text-[#737144]/80 sm:px-6">No campaigns to show yet.</div>
      ) : (
        <>
          <section aria-label="Campaigns" className="space-y-16 md:hidden">
            {campaignsWithCover.map((campaign, index) => (
              <article key={campaign._id} className="mx-auto w-[90%]">
                <h2 className="mb-4 text-xl font-normal uppercase tracking-[0.02em] text-[#24231f]">
                  {campaign.campaignName}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate(`/campaigns/${campaign._id}`)}
                  aria-label={`View ${campaign.campaignName} campaign`}
                  className="block w-full overflow-hidden bg-[#e8e4d4]"
                >
                  <img
                    src={campaign.images[0].url}
                    alt={campaign.campaignName}
                    loading={index < 2 ? "eager" : "lazy"}
                    className="block h-auto w-full object-contain"
                  />
                </button>
              </article>
            ))}
          </section>

          <section aria-label="Campaign image gallery" className="hidden md:block">
            {campaigns.filter((campaign) => campaign.images?.length).map((campaign) => (
              <div key={campaign._id} className="mb-24 last:mb-0">
                <CampaignMasonry
                  images={campaign.images.map((image, imageIndex) => ({
                    ...image,
                    campaignId: campaign._id,
                    campaignName: campaign.campaignName,
                    imageIndex,
                  }))}
                  onImageClick={() => navigate(`/campaigns/${campaign._id}`)}
                />
              </div>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
