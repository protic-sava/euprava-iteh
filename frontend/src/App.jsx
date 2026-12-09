import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';

function Placeholder() {
  return <h1 className="text-2xl font-semibold">Dobrodošli na eUpravu</h1>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="*" element={<Placeholder />} />
      </Route>
    </Routes>
  );
}
