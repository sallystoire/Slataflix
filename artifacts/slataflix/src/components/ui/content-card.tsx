import { Link } from "wouter";
import { motion } from "framer-motion";
import { Star, Play, Tv2, Film } from "lucide-react";

interface ContentCardProps {
  id: string;
  title: string;
  posterUrl?: string | null;
  year: number;
  type: string;
  rating?: number | null;
  genres?: string[];
  className?: string;
}

export function ContentCard({ id, title, posterUrl, year, type, rating, className }: ContentCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.04, y: -4 }}
      transition={{ duration: 0.2 }}
      className={`relative group cursor-pointer flex-shrink-0 ${className || ""}`}
      data-testid={`card-content-${id}`}
    >
      <Link href={`/content/${id}`}>
        <div className="relative w-36 sm:w-40 md:w-44 rounded-xl overflow-hidden bg-card border border-border shadow-md">
          <div className="relative aspect-[2/3] overflow-hidden">
            {posterUrl ? (
              <img
                src={posterUrl}
                alt={title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted">
                {type === "series" ? (
                  <Tv2 className="w-10 h-10 text-muted-foreground" />
                ) : (
                  <Film className="w-10 h-10 text-muted-foreground" />
                )}
              </div>
            )}

            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/40">
                <Play className="w-5 h-5 text-primary-foreground ml-0.5" fill="currentColor" />
              </div>
            </div>

            <div className="absolute top-2 left-2">
              <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${type === "series" ? "bg-secondary/90 text-white" : "bg-primary/90 text-primary-foreground"}`}>
                {type === "series" ? "Série" : "Film"}
              </span>
            </div>

            {rating && (
              <div className="absolute top-2 right-2 flex items-center gap-0.5 bg-black/70 backdrop-blur-sm px-1.5 py-0.5 rounded-full">
                <Star className="w-2.5 h-2.5 text-primary" fill="currentColor" />
                <span className="text-[10px] font-bold text-white">{rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          <div className="p-2.5">
            <p className="text-xs font-semibold text-white truncate leading-tight">{title}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{year}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default ContentCard;
