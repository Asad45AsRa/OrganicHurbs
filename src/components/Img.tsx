import { useState } from "react";

const TYPES = ["jpg", "jpeg", "png", "webp", "svg"];

// Uses the first file found: <name>.jpg, .jpeg, .png, .webp, then the .svg drawing.
export default function Img({ name, alt, className }: { name: string; alt: string; className?: string }) {
  const [i, setI] = useState(0);
  return (
    <img src={`/images/${name}.${TYPES[i]}`} alt={alt} className={className}
      onError={() => setI((n) => Math.min(n + 1, TYPES.length - 1))} />
  );
}