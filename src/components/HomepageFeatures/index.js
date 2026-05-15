import clsx from 'clsx';
import Link from '@docusaurus/Link';

const FeatureList = [
  {
    icon: '📐',
    title: 'Padrões e Templates',
    description: 'Arquitetura de referência, schemas padronizados e template de projeto. Ponto de partida pra qualquer novo trabalho.',
    link: '/docs/category/padrões',
    linkText: 'Ver padrões →',
  },
  {
    icon: '🧭',
    title: 'Guias de atuação',
    description: 'Como conduzir projetos do início ao fim: descoberta, decisão de stack, primeiros 30 dias e perguntas para stakeholders.',
    link: '/docs/category/guias-de-atuação',
    linkText: 'Ver guias →',
  },
  {
    icon: '🎯',
    title: 'Projetos MTA',
    description: 'Biblioteca de projetos de Multi-Touch Attribution por cliente. Documentação técnica, decisões e lessons learned.',
    link: '/docs/category/projetos-mta',
    linkText: 'Ver projetos →',
  },
];

function Feature({icon, title, description, link, linkText}) {
  return (
    <div className={clsx('col col--4')} style={{ marginBottom: '2rem' }}>
      <div className="feature-card">
        <div className="feature-card__icon">{icon}</div>
        <h3 className="feature-card__title">{title}</h3>
        <p className="feature-card__description">{description}</p>
        <Link to={link} style={{ fontWeight: 600, color: 'var(--dp6-accent)' }}>
          {linkText}
        </Link>
      </div>
    </div>
  );
}

export default function HomepageFeatures() {
  return (
    <section className="features-section">
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
