import { initials } from "../utils/format";

// Round initials. A small dot shows online (filled) / offline (hollow) when `online` is given.
export default function Avatar({ name, size = "md", online }) {
  const sizes = { sm: "h-7 w-7 text-[10px]", md: "h-9 w-9 text-xs", lg: "h-16 w-16 text-lg" };
  return (
    <span className="relative inline-flex shrink-0">
      <span className={`inline-flex items-center justify-center rounded-full bg-neutral-200 font-semibold text-neutral-800 ${sizes[size]}`}>
        {initials(name) || "?"}
      </span>
      {online !== undefined && (
        <span
          title={online ? "Online" : "Offline"}
          className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
            online ? "bg-neutral-900" : "bg-neutral-300"
          }`}
        />
      )}
    </span>
  );
}
