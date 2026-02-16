import { Info } from "lucide-react";

export default function Tooltip({ text }) {
  return (
  <div className="relative inline-block group">
      <Info className="w-4 h-4 text-gray-500 cursor-pointer" />

      <div
        className="
          absolute left-full top-1/2 -translate-y-1/2 ml-3
          opacity-0 group-hover:opacity-100
          transition-opacity duration-200
          pointer-events-none
          bg-gray-500 text-white text-[10px] leading-snug
          px-4 py-3 rounded-mS shadow-lg
          w-72 text-left
        "
      >
        {text}
      </div>
    </div>
  );
}
