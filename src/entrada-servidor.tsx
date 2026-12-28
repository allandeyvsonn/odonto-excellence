import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { DUVIDAS } from './conteudo';

export const html = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );

export const dadosDasDuvidas = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: DUVIDAS.map((d) => ({
    '@type': 'Question',
    name: d.pergunta,
    acceptedAnswer: { '@type': 'Answer', text: d.resposta },
  })),
});
