import Image from "next/image";

export function HeroVisual({ image, alt }: { image?: string; alt: string }) {
  if (!image) return null;

  return (
    <div
      role="img"
      aria-label={alt}
      className="absolute right-0 top-0 aspect-[4/5] h-[64dvh] lg:bottom-0 lg:h-auto"
    >
      <div className="fade-x absolute inset-0">
        <div className="fade-y absolute inset-0 overflow-hidden">
          <Image
            src={image}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 80vw"
            className="object-cover object-[60%_20%]"
          />
          <div
            aria-hidden="true"
            className="hero-sweep absolute inset-y-0 left-0 w-1/3"
          />
        </div>
      </div>
    </div>
  );
}
