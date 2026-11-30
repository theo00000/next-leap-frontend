import Image from "next/image";

export function NextLeapWordmark() {
  return (
    <Image
      src="/brand/next-leap-logo.png"
      width={133}
      height={39}
      alt="Next Leap"
      unoptimized
      className="h-auto max-w-full"
    />
  );
}
