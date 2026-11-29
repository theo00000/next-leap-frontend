import Image from "next/image";

export function NextLeapWordmark() {
  return (
    // Display the 51×24 artwork window at 2× scale inside the padded 64×64 source.
    <span className="relative block h-12 w-[102px] shrink-0 overflow-hidden mix-blend-multiply">
      <Image
        src="/brand/next-leap-mark.jpg"
        width={64}
        height={64}
        alt="Next Leap"
        unoptimized
        className="absolute -top-9 -left-3.5 size-32 max-w-none"
      />
    </span>
  );
}
