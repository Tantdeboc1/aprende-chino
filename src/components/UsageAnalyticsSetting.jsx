import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { getUsageConsent, setUsageConsent, subscribeUsageConsent } from '@/lib/usageAnalytics.js';

export default function UsageAnalyticsSetting() {
  const { t } = useTranslation();
  const enabled = useSyncExternalStore(subscribeUsageConsent, getUsageConsent);
  return (
    <label className="my-4 block text-sm">
      <span className="flex items-center gap-2 font-semibold">
        <input type="checkbox" checked={enabled} onChange={event => setUsageConsent(event.target.checked)} />
        {t('usage_analytics_label')}
      </span>
      <span className="mt-1 block">{t('usage_analytics_description')}</span>
    </label>
  );
}
