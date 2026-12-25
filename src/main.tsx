import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/cinzel';
import '@fontsource-variable/plus-jakarta-sans';
import '../site/theme.css';
import './styles/base.css';
import './styles/navbar.css';
import './styles/home.css';
import './styles/committees.css';
import './styles/apply.css';
import './styles/song.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
