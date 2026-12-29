import './polyfills';
import { initDisplayScaling } from './engine/displayScale';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

initDisplayScaling();

createRoot(document.getElementById('root')!).render(<App />);
