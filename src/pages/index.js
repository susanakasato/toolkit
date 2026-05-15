import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

function HomepageHeader() {
  return (
    <header className={clsx('hero hero--dp6')}>
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h1 className="hero__title">
          <span className="dp6-brand">dp6</span> · Engenharia de Dados
        </h1>
        <p className="hero__subtitle">
          Documentação e biblioteca de projetos da área de Engenharia de Dados.
          Padrões, guias e conhecimento técnico em um só lugar.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            className="button button--dp6 button--lg"
            to="/docs/engenharia-de-dados/intro">
            Explorar documentação
          </Link>
          <Link
            className="button button--dp6-outline button--lg"
            to="/docs/category/projetos-mta">
            Projetos MTA
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title}`}
      description="Documentação técnica da área de Engenharia de Dados da DP6">
      <HomepageHeader />
      <main>
        <HomepageFeatures />
      </main>
    </Layout>
  );
}
