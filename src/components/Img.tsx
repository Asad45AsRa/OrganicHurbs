import { useState } from "react";

// Shows your /images/<name>.jpg if it exists, otherwise the built-in <name>.svg.
export default function Img({ name, alt, className }: { name: string; alt: string; className?: string }) {
  const [ext, setExt] = useState("jpg");
  return <img src={`/images/${name}.${ext}`} alt={alt} className={className} onError={() => setExt("svg")} />;
}
