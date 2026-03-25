import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Home } from '@/pages/Home';

// Cube building exercises
import { PlanToViews } from '@/pages/wuerfel/PlanToViews';
import { Iso3DChoosePlan } from '@/pages/wuerfel/Iso3DChoosePlan';
import { Iso3DCreatePlan } from '@/pages/wuerfel/Iso3DCreatePlan';
import { Sandbox } from '@/pages/wuerfel/Sandbox';

// Cuboid building exercises
import { CuboidSideToTopView } from '@/pages/quader/CuboidSideToTopView';
import { CuboidTopToSideViews } from '@/pages/quader/CuboidTopToSideViews';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />

          {/* Würfelgebäude */}
          <Route path="/wuerfel/plan-ansichten" element={<PlanToViews />} />
          <Route path="/wuerfel/3d-auswahl" element={<Iso3DChoosePlan />} />
          <Route path="/wuerfel/3d-plan" element={<Iso3DCreatePlan />} />
          <Route path="/wuerfel/sandbox" element={<Sandbox />} />

          {/* Quadergebäude */}
          <Route path="/quader/seiten-draufsicht" element={<CuboidSideToTopView />} />
          <Route path="/quader/draufsicht-seiten" element={<CuboidTopToSideViews />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
