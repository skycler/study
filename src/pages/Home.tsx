import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';

// ── Inline SVG icons (small, purposeful) ──

const icons = {
  sandbox: (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5" />
      <path d="M12 12v9" />
      <path d="M12 12L4 7.5" />
    </svg>
  ),
  choose3d: (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  create3d: (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  planViews: (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  ),
  sideToTop: (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 014-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 01-4 4H3" />
    </svg>
  ),
  topToSide: (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
    </svg>
  ),
};

const cubeExercises = [
  {
    title: 'Freies Bauen',
    description: 'Erstelle deinen eigenen Bauplan und sieh dir Ansichten und 3D live an.',
    path: '/wuerfel/sandbox',
    icon: icons.sandbox,
    accent: 'violet',
  },
  {
    title: '3D \u2192 Plan ausw\u00e4hlen',
    description: 'W\u00e4hle den richtigen Bauplan zu einer isometrischen 3D-Ansicht.',
    path: '/wuerfel/3d-auswahl',
    icon: icons.choose3d,
    accent: 'sky',
  },
  {
    title: '3D \u2192 Plan erstellen',
    description: 'Erstelle den Bauplan passend zur 3D-Ansicht.',
    path: '/wuerfel/3d-plan',
    icon: icons.create3d,
    accent: 'emerald',
  },
  {
    title: 'Plan \u2192 Seitenansichten',
    description: 'Du siehst einen Bauplan und zeichnest die 4 Seitenansichten.',
    path: '/wuerfel/plan-ansichten',
    icon: icons.planViews,
    accent: 'amber',
  },
];

const cuboidExercises = [
  {
    title: 'Seitenansichten \u2192 Draufsicht',
    description: 'Finde die richtige Draufsicht zu den farbigen Seitenansichten.',
    path: '/quader/seiten-draufsicht',
    icon: icons.sideToTop,
    accent: 'rose',
  },
  {
    title: 'Draufsicht \u2192 Seitenansichten',
    description: 'Zeichne die farbigen Seitenansichten passend zur Draufsicht.',
    path: '/quader/draufsicht-seiten',
    icon: icons.topToSide,
    accent: 'indigo',
  },
];

export function Home() {
  const navigate = useNavigate();

  return (
    <div className="space-y-12">
      {/* Hero */}
      <div className="text-center space-y-4 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs font-semibold">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          Geometrie-Trainer
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
          Bausteine
        </h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto text-[15px] leading-relaxed">
          Trainiere dein r&auml;umliches Vorstellungsverm&ouml;gen mit
          W&uuml;rfel- und Quadergeb&auml;uden. W&auml;hle eine &Uuml;bung und leg los!
        </p>
      </div>

      {/* Cube buildings */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            W&uuml;rfelgeb&auml;ude
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cubeExercises.map((ex) => (
            <Card
              key={ex.path}
              title={ex.title}
              description={ex.description}
              onClick={() => navigate(ex.path)}
              icon={ex.icon}
              accentColor={ex.accent}
            />
          ))}
        </div>
      </section>

      {/* Cuboid buildings */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.89 1.45l8 4A2 2 0 0122 7.24v9.53a2 2 0 01-1.11 1.79l-8 4a2 2 0 01-1.79 0l-8-4a2 2 0 01-1.1-1.8V7.24a2 2 0 011.11-1.79l8-4a2 2 0 011.78 0z" />
              <polyline points="2.32 6.16 12 11 21.68 6.16" />
              <line x1="12" y1="22.76" x2="12" y2="11" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            Quadergeb&auml;ude
            <span className="ml-2 text-sm font-normal text-gray-400 dark:text-gray-500">
              1&times;2&times;4-Quader
            </span>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cuboidExercises.map((ex) => (
            <Card
              key={ex.path}
              title={ex.title}
              description={ex.description}
              onClick={() => navigate(ex.path)}
              icon={ex.icon}
              accentColor={ex.accent}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
