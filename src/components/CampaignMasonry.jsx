import React, { useCallback, useEffect, useRef } from "react";

export default function CampaignMasonry({ images, className = "", onImageClick }) {
  const gridRef = useRef(null);

  const measureImages = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;

    Array.from(grid.children).forEach((tile) => {
      const image = tile.querySelector("img");
      if (!image?.complete || !image.naturalWidth || !image.naturalHeight) return;

      const width = tile.getBoundingClientRect().width;
      if (!width) return;

      const heightInRows = Math.max(1, Math.ceil(width * image.naturalHeight / image.naturalWidth));
      tile.style.gridRowEnd = `span ${heightInRows}`;
    });
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;

    measureImages();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measureImages);
      return () => window.removeEventListener("resize", measureImages);
    }

    const observer = new ResizeObserver(measureImages);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [measureImages, images]);

  return (
    <div
      ref={gridRef}
      className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 [grid-auto-rows:1px] [grid-auto-flow:dense] ${className}`}
    >
      {images.map((image, index) => (
        <div
          key={`${image.campaignId || "campaign"}-${image.publicId || image.url || index}`}
          className="min-w-0 overflow-hidden"
          style={{ gridRowEnd: "span 1" }}
        >
          {onImageClick ? (
            <button
              type="button"
              onClick={() => onImageClick(image)}
              title={image.campaignName}
              aria-label={`View ${image.campaignName} campaign, image ${image.imageIndex + 1}`}
              className="block h-full w-full"
            >
              <img
                src={image.url}
                alt={`${image.campaignName} campaign`}
                loading={index < 8 ? "eager" : "lazy"}
                onLoad={measureImages}
                className="block h-full w-full object-contain"
              />
            </button>
          ) : (
            <img
              src={image.url}
              alt={`${image.campaignName} photograph ${image.imageIndex + 1}`}
              loading={index < 2 ? "eager" : "lazy"}
              onLoad={measureImages}
              className="block h-full w-full object-contain"
            />
          )}
        </div>
      ))}
    </div>
  );
}
