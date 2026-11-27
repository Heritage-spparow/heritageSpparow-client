import React, { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { campaignAPI } from "../services/api";
import CampaignMasonry from "./CampaignMasonry";
import SEO from "./SEO";

const toSlug = (value = "") => value
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

export default function CampaignAlbum() {
  const { campaignId } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");

    campaignAPI.getAll()
      .then(({ data }) => {
        if (!mounted) return;
        const found = (data?.campaigns || []).find((item) => {
          const slug = toSlug(item.campaignName);
          return String(item._id) === campaignId || slug === campaignId || `${slug}-album` === campaignId;
        });
        setCampaign(found || null);
      })
      .catch((err) => {
        if (!mounted) return;
        console.error("Campaign gallery load error:", err);
        setError("This campaign could not be loaded. Please try again later.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, [campaignId]);

  return (
    <main className="campaign-page-texture min-h-[calc(100vh-3.5rem)] pb-20 pt-12 text-[#737144] sm:pt-14">
      {campaign && <SEO title={`${campaign.campaignName} | Heritage Sparrow`} description={`Explore the ${campaign.campaignName} campaign gallery from Heritage Sparrow.`} canonicalPath={`/campaigns/${campaign._id}`} />}

      <div>
        <Link to="/campaign" className="mb-5 ml-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-[#737144]/80 transition hover:text-[#4f5030] sm:ml-6">
          <ArrowLeft className="h-4 w-4" /> Campaigns
        </Link>

        {loading ? (
          <div className="flex min-h-72 items-center justify-center gap-3 text-sm" role="status"><LoaderCircle className="h-5 w-5 animate-spin" /> Loading gallery</div>
        ) : error ? (
          <div className="py-24 text-center text-sm">{error}</div>
        ) : !campaign ? (
          <div className="py-24 text-center">
            <h1 className="text-xl font-light uppercase tracking-[0.18em]">Campaign not found</h1>
            <p className="mt-3 text-sm text-[#737144]/75">This campaign may have moved or is no longer available.</p>
          </div>
        ) : (
          <>
            <header className="mb-12 px-4 sm:px-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8d895b]">Campaigns</p>
              <h1 className="mt-2 text-[18px] font-normal uppercase tracking-[0.08em]">{campaign.campaignName}</h1>
            </header>

            {campaign.images?.length ? (
              <>
                <section aria-label={`${campaign.campaignName} image gallery`} className="mx-auto w-[90%] space-y-12 sm:hidden">
                  {campaign.images.map((image, index) => (
                    <img
                      key={image.publicId || image.url || index}
                      src={image.url}
                      alt={`${campaign.campaignName} photograph ${index + 1}`}
                      loading={index < 2 ? "eager" : "lazy"}
                      className="block h-auto w-full object-contain"
                    />
                  ))}
                </section>
                <section aria-label={`${campaign.campaignName} image gallery`} className="hidden sm:block">
                  <CampaignMasonry
                    images={campaign.images.map((image, index) => ({
                      ...image,
                      campaignName: campaign.campaignName,
                      imageIndex: index,
                    }))}
                  />
                </section>
              </>
            ) : (
              <div className="px-4 py-14 text-sm sm:px-6">There are no images in this campaign yet.</div>
            )}

          </>
        )}
      </div>
    </main>
  );
}
