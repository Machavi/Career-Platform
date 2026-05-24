import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import CVBuilder from './pages/CVBuilder';
import Chat from './pages/Chat';
import Courses from './pages/Courses';
import Jobs from './pages/Jobs';
import Auth from './pages/Auth';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/cv' element={<CVBuilder />} />
        <Route path='/chat' element={<Chat />} />
        <Route path='/courses' element={<Courses />} />
        <Route path='/jobs' element={<Jobs />} />
        <Route path='/auth' element={<Auth />} />
      </Routes>
    </BrowserRouter>
  );
}
