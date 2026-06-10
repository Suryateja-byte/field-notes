type EngravedImageProps = {
  avifSrc: string;
  webpSrc: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  loading?: "eager" | "lazy";
};

export function EngravedImage({
  avifSrc,
  webpSrc,
  alt,
  width,
  height,
  className = "",
  loading = "lazy",
}: EngravedImageProps) {
  return (
    <picture className={`engraved-image ${className}`.trim()}>
      <source srcSet={avifSrc} type="image/avif" />
      <source srcSet={webpSrc} type="image/webp" />
      <img src={webpSrc} alt={alt} width={width} height={height} loading={loading} />
    </picture>
  );
}
