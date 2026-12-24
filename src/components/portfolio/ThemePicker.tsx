import { setTheme, THEMES, useTheme } from "@/lib/theme";
import "@/styles/theme.css";

/** One tap, next palette. */
export const ThemeButton = () => {
  const { theme } = useTheme();
  const at = THEMES.findIndex((t) => t.id === theme);
  const next = THEMES[(at + 1) % THEMES.length];
  return (
    <button className="theme-button" aria-label={`Colours: ${THEMES[at].label}. Change to ${next.label}`} title={`Change to ${next.label}`} onClick={(e) => setTheme(next.id, e.currentTarget)}>
      <span className="swatch" data-theme={next.id} key={next.id} aria-hidden />
    </button>
  );
};

/** All four, and the choice to leave it to the calendar. */
export const ThemePicker = ({ tabIndex }: { tabIndex?: number }) => {
  const { theme, daily } = useTheme();
  return (
    <div className="themes" role="group" aria-label="Colours of this page">
      {THEMES.map(({ id, label }) => (
        <button key={id} className="themes__pick" aria-pressed={!daily && theme === id} data-now={theme === id || undefined} tabIndex={tabIndex} onClick={(e) => setTheme(id, e.currentTarget)}>
          <span className="swatch" data-theme={id} aria-hidden />
          <span className="sr-only">{label}</span>
        </button>
      ))}
      <button className="themes__daily" aria-pressed={daily} tabIndex={tabIndex} onClick={(e) => setTheme(null, e.currentTarget)}>
        {daily ? "New colours every day" : "Back to daily colours"}
      </button>
    </div>
  );
};
