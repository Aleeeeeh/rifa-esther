import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Sorteio from './pages/Sorteio';
import Participantes from './pages/Participantes';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/sorteio" replace />} />
          <Route path="sorteio" element={<Sorteio />} />
          <Route path="participantes" element={<Participantes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
