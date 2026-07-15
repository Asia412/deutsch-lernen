import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import WordLibrary from './pages/WordLibrary';
import Dictation from './pages/Dictation';
import Mistakes from './pages/Mistakes';
import Statistics from './pages/Statistics';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/library" element={<WordLibrary />} />
          <Route path="/dictation" element={<Dictation />} />
          <Route path="/mistakes" element={<Mistakes />} />
          <Route path="/statistics" element={<Statistics />} />
        </Routes>
      </Layout>
    </Router>
  );
}
