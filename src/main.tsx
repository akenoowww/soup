import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './styles/app.css';
import { render } from 'preact';
import { App } from './App';

const root = document.getElementById('app');
if (root) {
  root.replaceChildren();
  render(<App />, root);
}
