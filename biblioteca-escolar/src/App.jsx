import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Activity from "./pages/Activity";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import Accessibility from "./pages/Accessibility";
function App() {
  return (
    <BrowserRouter>

      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/accessibility" element={<Accessibility />}
        />
      </Routes>

    </BrowserRouter>
  );
}

export default App;