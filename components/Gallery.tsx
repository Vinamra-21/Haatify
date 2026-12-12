"use client";
import { useState } from "react";

export default function Gallery({ images, name, icon }: { images: string[]; name: string; icon: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="gallery">
      <div className="main">{images.length ? <img src={images[i]} alt={name} /> : <span aria-hidden>{icon}</span>}</div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((src, n) => (
            <button key={src} className={n === i ? "on" : ""} onClick={() => setI(n)} aria-label={`Show photo ${n + 1}`}>
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
