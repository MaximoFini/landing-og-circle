'use client';

import { useState } from 'react';

const TIMELINE = [
  {
    year: '2018',
    title: 'La primera importación.',
    text: 'Joaquín y yo traemos nuestros primeros productos desde China.',
  },
  {
    year: '2022',
    title: 'De importar a vender.',
    text: 'Lo que traíamos empezó a moverse y crecimos hasta abrir nuestros negocios físicos.',
  },
  {
    year: '2023',
    title: 'Negocios propios.',
    text: 'Cada importación nos enseñaba algo nuevo: costos, tiempos, proveedores y qué se vende de verdad.',
  },
  {
    year: '2024',
    title: 'La transición.',
    text: 'Constituimos la empresa en Argentina para importar desde China y ofrecer el servicio a otros.',
  },
  {
    year: '2025',
    title: 'Nace VEGROUP.',
    text: 'La logística que usábamos para nosotros pasa a estar disponible para cualquier importador.',
  },
  {
    year: '2026',
    title: 'VEGROUP se consolida.',
    text: 'Más de 2.000 personas por mes confían su carga en nosotros. Y de todo lo aprendido nace OG Circle.',
  },
];

export default function StoryCollapse() {
  const [storyOpen, setStoryOpen] = useState<boolean>(false);

  return (
            <div className="story-wrapper">
              <button
                className="story-toggle"
                onClick={() => setStoryOpen(!storyOpen)}
              >
                {storyOpen ? 'Ver menos ↑' : 'Ver la historia completa ↓'}
              </button>
              {storyOpen && (
                <ol className="story-timeline">
                  {TIMELINE.map((entry) => (
                    <li key={entry.year} className="story-timeline-item">
                      <span className="story-timeline-year">{entry.year}</span>
                      <div className="story-timeline-body">
                        <h4 className="story-timeline-title">{entry.title}</h4>
                        <p>{entry.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
  );
}
