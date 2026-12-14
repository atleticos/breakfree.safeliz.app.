// Printed manual sheets (Spanish and English editions). Other languages show the English sheet.
const sheets = import.meta.glob<string>('../../assets/laminas/*.asset.json', { eager: true, import: 'url' });
export function metricLamina(metric: string, language: string): string | undefined {
  return sheets[`../../assets/laminas/lamina-${metric.replace(/_/g, '-')}-${language === 'es' ? 'es' : 'en'}.webp.asset.json`];
}
