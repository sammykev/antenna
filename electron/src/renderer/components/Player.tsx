import { useRef, useState } from "react";
import { motion } from "motion/react";

export function Player({ url, onClose }: { url: string | null; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [, setPlaying] = useState(false);

  if (!url) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stage/95 backdrop-blur"
    >
      <div className="relative w-full max-w-5xl">
        <video
          ref={videoRef}
          src={url}
          controls
          autoPlay
          className="w-full rounded-lg bg-black"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 rounded-full bg-surface px-4 py-2 text-sm font-medium hover:bg-surface-hover"
        >
          Close
        </button>
      </div>
    </motion.div>
  );
}