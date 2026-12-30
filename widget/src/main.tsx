import React from 'react';
import { createRoot } from 'react-dom/client';
import { ChatWidget } from './components/ChatWidget';
import styles from './styles.css?inline';

/**
 * Mount the Heizen AI widget inside a Shadow DOM root so its CSS
 * never interferes with the cloned Heizen website (and vice versa).
 */
function mountWidget() {
  if (document.getElementById('heizen-ai-root')) return;

  const host = document.createElement('div');
  host.id = 'heizen-ai-root';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  const styleTag = document.createElement('style');
  styleTag.textContent = styles;
  shadow.appendChild(styleTag);

  const mountPoint = document.createElement('div');
  shadow.appendChild(mountPoint);

  createRoot(mountPoint).render(
    <React.StrictMode>
      <ChatWidget />
    </React.StrictMode>,
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountWidget);
} else {
  mountWidget();
}

