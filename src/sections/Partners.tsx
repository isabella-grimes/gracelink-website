import { LogoMarquee } from '../components/LogoMarquee';
import { SectionHeading } from '../components/SplitText';
import { partners } from '../data/partners';
import { useLang } from '../i18n';

export function Partners() {
  const { t } = useLang();
  const rowA = partners.filter((p) => p.group === 'government');
  const rowB = [...partners.filter((p) => p.group !== 'government'), ...rowA.slice(0, 4)];
  return (
    <section id="partners" aria-labelledby="partners-title" className="section overflow-hidden bg-surface">
      <div className="container">
        <SectionHeading id="partners-title" align="center" eyebrow={t('partners.eyebrow')} title={t('partners.title')} intro={t('partners.subtitle')} />
      </div>
      <div className="mt-14 py-2 dark:bg-[#F7F8FC] dark:py-10">
        <LogoMarquee rowA={rowA} rowB={rowB} />
      </div>
      <p className="container mt-12 max-w-3xl text-center text-sm text-muted">{t('partners.disclaimer')}</p>
    </section>
  );
}
