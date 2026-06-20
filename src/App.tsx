import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import HomePage from '@/pages/HomePage';
import ReviewPage from '@/pages/ReviewPage';
import ScorePage from '@/pages/ScorePage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="review" element={<ReviewPage />} />
          <Route path="carrier-score" element={<ScorePage />} />
        </Route>
      </Routes>
    </Router>
  );
}
