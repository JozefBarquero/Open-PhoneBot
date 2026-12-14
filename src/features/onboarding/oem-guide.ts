import type { TranslationKey } from '@/i18n/types';

export type OemGuide = {
  key: string;
  vendorKey: TranslationKey;
  summaryKey: TranslationKey;
  stepKeys: TranslationKey[];
};

/**
 * Per-manufacturer battery guidance.
 *
 * Generic "disable battery optimization" advice does not work on MIUI, One UI
 * or ColorOS, which is where these apps usually die silently.
 */
const GUIDES: OemGuide[] = [
  {
    key: 'xiaomi',
    vendorKey: 'oem.xiaomi.vendor',
    summaryKey: 'oem.xiaomi.summary',
    stepKeys: ['oem.xiaomi.step1', 'oem.xiaomi.step2', 'oem.xiaomi.step3'],
  },
  {
    key: 'samsung',
    vendorKey: 'oem.samsung.vendor',
    summaryKey: 'oem.samsung.summary',
    stepKeys: ['oem.samsung.step1', 'oem.samsung.step2', 'oem.samsung.step3'],
  },
  {
    key: 'huawei',
    vendorKey: 'oem.huawei.vendor',
    summaryKey: 'oem.huawei.summary',
    stepKeys: ['oem.huawei.step1', 'oem.huawei.step2'],
  },
  {
    key: 'oppo',
    vendorKey: 'oem.oppo.vendor',
    summaryKey: 'oem.oppo.summary',
    stepKeys: ['oem.oppo.step1', 'oem.oppo.step2'],
  },
  {
    key: 'vivo',
    vendorKey: 'oem.vivo.vendor',
    summaryKey: 'oem.vivo.summary',
    stepKeys: ['oem.vivo.step1', 'oem.vivo.step2'],
  },
  {
    key: 'stock',
    vendorKey: 'oem.stock.vendor',
    summaryKey: 'oem.stock.summary',
    stepKeys: ['oem.stock.step1', 'oem.stock.step2'],
  },
];

export function guideFor(manufacturer: string | null | undefined): OemGuide {
  const value = (manufacturer ?? '').toLowerCase();

  if (/xiaomi|redmi|poco/.test(value)) {
    return GUIDES[0]!;
  }
  if (/samsung/.test(value)) {
    return GUIDES[1]!;
  }
  if (/huawei|honor/.test(value)) {
    return GUIDES[2]!;
  }
  if (/oppo|realme|oneplus/.test(value)) {
    return GUIDES[3]!;
  }
  if (/vivo|iqoo/.test(value)) {
    return GUIDES[4]!;
  }
  return GUIDES[5]!;
}
