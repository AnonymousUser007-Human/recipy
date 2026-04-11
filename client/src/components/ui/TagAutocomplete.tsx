import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { http } from "../../api/http";
import { cn } from "./cn";

export type TagHit = { id: number; name: string };

type Props = {
  label?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  hint?: string;
  className?: string;
};

export function TagAutocomplete({
  label,
  value,
  onChange,
  placeholder,
  hint,
  className,
}: Props) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<TagHit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const fetchSuggestions = useCallback(async (q: string) => {
    const term = q.trim();
    if (term.length < 1) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await http.get<{ tags: TagHit[] }>("/api/recipe/tags/search", {
        params: { q: term },
      });
      setSuggestions(Array.isArray(data.tags) ? data.tags : []);
    } catch {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.trim().length < 1) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(() => {
      void fetchSuggestions(query);
    }, 220);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const selectedLower = new Set(value.map((v) => v.toLowerCase()));

  const filtered = suggestions.filter((s) => !selectedLower.has(s.name.toLowerCase()));

  const addTag = (name: string) => {
    const n = name.trim();
    if (!n) return;
    if (selectedLower.has(n.toLowerCase())) return;
    onChange([...value, n]);
    setQuery("");
    setSuggestions([]);
    setOpen(false);
  };

  const removeTag = (name: string) => {
    onChange(value.filter((v) => v !== name));
  };

  const queryTrim = query.trim();
  const showCreateRow =
    queryTrim.length > 0 &&
    !filtered.some((s) => s.name.toLowerCase() === queryTrim.toLowerCase()) &&
    !selectedLower.has(queryTrim.toLowerCase());

  return (
    <div ref={rootRef} className={cn("w-full", className)}>
      {label ? (
        <label className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      ) : null}
      {hint ? <p className="mb-2 text-xs text-muted">{hint}</p> : null}

      <div className="mb-2 flex min-h-[2.5rem] flex-wrap gap-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-paper px-3 py-1 text-sm font-medium text-ink"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="rounded-full p-0.5 text-muted hover:bg-surface hover:text-ink"
              aria-label={`${t("remove")}: ${tag}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
      </div>

      <div className="relative">
        <input
          type="text"
          className="input-std w-full py-3 text-sm text-ink placeholder:text-muted"
          placeholder={placeholder ?? t("tags_search_placeholder")}
          value={query}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              const exact = filtered.find((s) => s.name.toLowerCase() === queryTrim.toLowerCase());
              if (exact) addTag(exact.name);
              else if (queryTrim) addTag(queryTrim);
            }
            if (e.key === "Escape") setOpen(false);
          }}
        />
        {open && (queryTrim.length > 0 || filtered.length > 0) ? (
          <ul
            role="listbox"
            className="absolute z-[280] mt-1 max-h-56 w-full overflow-auto rounded-xl border border-border bg-surface py-1 shadow-lg ring-1 ring-black/[0.04]"
          >
            {loading ? (
              <li className="px-3 py-2 text-xs text-muted">{t("loading")}</li>
            ) : null}
            {!loading && filtered.length === 0 && !showCreateRow ? (
              <li className="px-3 py-2 text-xs text-muted">{t("tags_no_matches")}</li>
            ) : null}
            {filtered.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  role="option"
                  className="flex w-full px-3 py-2.5 text-left text-sm text-ink hover:bg-paper"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => addTag(s.name)}
                >
                  {s.name}
                </button>
              </li>
            ))}
            {showCreateRow ? (
              <li>
                <button
                  type="button"
                  className="flex w-full px-3 py-2.5 text-left text-sm font-medium text-primary hover:bg-primary-muted"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => addTag(queryTrim)}
                >
                  {t("tags_add_new", { tag: queryTrim })}
                </button>
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
