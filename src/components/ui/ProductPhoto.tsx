import Image from "next/image";

/** Product photo that fills its box. Set the size with className, and `sizes` to its width on screen. */
export function ProductPhoto({ src, label = "", sizes = "80px", className = "" }: { src: string; label?: string; sizes?: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-[#dededd] ${className}`}>
      <Image src={src} alt={label} fill sizes={sizes} className="object-cover" />
    </div>
  );
}
