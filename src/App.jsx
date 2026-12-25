import { lazy, Suspense } from "react";
import "./App.css";
import MainContent from "./assets/components/mainContent";
import { Route, Routes } from "react-router-dom";

const Zakah = lazy(() => import("./assets/pages/zahah"));
const Money = lazy(() => import("./assets/pages/money"));
const Gold = lazy(() => import("./assets/pages/gold"));
const Silver = lazy(() => import("./assets/pages/silver"));
const Zoroa = lazy(() => import("./assets/pages/zoroa"));
const Azkar = lazy(() => import("./assets/pages/azkar"));
const AzkarDetils = lazy(() => import("./assets/pages/azkarDetils"));
const Sbha = lazy(() => import("./assets/pages/sbha"));
const Notfound = lazy(() => import("./assets/pages/notfound"));

function App() {
  return (
    <div className="app">
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<MainContent />} />
          <Route path="/zakah" element={<Zakah />} />
          <Route path="/zakah/money" element={<Money />} />
          <Route path="/zakah/gold" element={<Gold />} />
          <Route path="/zakah/silver" element={<Silver />} />
          <Route path="/zakah/zoroa" element={<Zoroa />} />
          <Route path="/azkar" element={<Azkar />} />
          <Route path="/azkarDetils/:zekrId" element={<AzkarDetils />} />
          <Route path="/sbha" element={<Sbha />} />
          <Route path="*" element={<Notfound />} />
        </Routes>
      </Suspense>
      {/* <NavBar /> */}
    </div>
  );
}

export default App;
