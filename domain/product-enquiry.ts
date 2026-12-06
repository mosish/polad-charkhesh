import type { BearingProduct } from './product';

// Published source-review notes; no new specification or approval is inferred.
const readingNotes: Record<string, { code: string; en: string; fa: string }> = {
  'ina-nk-25-20': { code: 'INA NK 25/20 Heavy Needle Roller', en: 'For NK 25/20, request the exact dimensional drawing and confirm the inner-ring arrangement and width symbol. The linked HR1 document is a family reference; it does not verify this record’s exact variant or ratings.', fa: 'برای NK 25/20، نقشهٔ ابعادی دقیق را درخواست و آرایش رینگ داخلی و نماد عرض را کنترل کنید. سند HR1 پیوندشده مرجع خانواده است و مدل دقیق یا ظرفیت‌های این رکورد را تأیید نمی‌کند.' },
  'ntn-7207': { code: '7207', en: 'Use the exact NTN 7207 product table linked under technical provenance. Keep lubrication-related speed limits separate from the thermal reference speed. Include the complete marking and mounting arrangement when asking about a replacement.', fa: 'جدول دقیق NTN 7207 را از بخش منشأ اطلاعات فنی باز کنید. حدود سرعت مربوط به روانکاری را از سرعت مرجع حرارتی جدا بخوانید. برای بررسی جایگزین، نوشتهٔ کامل قطعه و آرایش نصب را اعلام کنید.' },
  'timken-6214': { code: '6214', en: 'This record links both the exact Timken 6214 product page and catalog 10857, Table 9. Its review note gives the exact product page precedence where ratings differ. Check the full designation before using a value from a neighboring catalog row.', fa: 'این رکورد هم به صفحهٔ دقیق Timken 6214 و هم جدول ۹ کاتالوگ 10857 پیوند دارد. طبق یادداشت بازبینی، در اختلاف ظرفیت‌ها صفحهٔ دقیق محصول مرجع مقدم است. پیش از استفاده از عدد ردیف مجاور، کد کامل را تطبیق دهید.' },
  'skf-6004-2z': { code: '6004-2Z', en: 'Locate the complete 6004-2Z row in the linked SKF table. The recorded review covers named fields and does not approve every field or a particular application. Preserve the 2Z suffix when comparing documents and requesting the component.', fa: 'در جدول SKF پیوندشده، ردیف کامل 6004-2Z را پیدا کنید. بازبینی ثبت‌شده مربوط به فیلدهای نام‌برده است و تأیید همهٔ اطلاعات یا کاربرد خاص محسوب نمی‌شود. هنگام مقایسهٔ مدارک و استعلام قطعه، پسوند 2Z را حفظ کنید.' },
  'koyo-6207-2rs': { code: 'KOYO 6207-2RS (JTEKT Japan)', en: 'The linked JTEKT/Koyo page is recorded as a partial field review. Compare the full 6207-2RS marking with that source; the broader 6207 family reference alone does not establish this variant.', fa: 'صفحهٔ JTEKT/Koyo پیوندشده به‌عنوان بازبینی بخشی از فیلدها ثبت شده است. نوشتهٔ کامل 6207-2RS را با همان منبع تطبیق دهید؛ مرجع عمومی خانوادهٔ 6207 به‌تنهایی این مدل را مشخص نمی‌کند.' },
};

/** Practical reading guidance only; never assigns a replacement or new rating. */
export function productEnquiry(p: BearingProduct, fa: boolean) {
  const t = (en: string, persian: string) => fa ? persian : en;
  const geometry = p.category === 'lubricant'
    ? t('Check the lubricant specification, intended application and compatibility requirements in its manufacturer document.', 'مشخصات روانکار، کاربرد موردنظر و الزامات سازگاری را در سند سازنده بررسی کنید.')
    : p.schematicType === 'oil-seal'
      ? t('Compare shaft and housing diameters, seal width, lip design and documented material against the exact seal drawing.', 'قطر شفت و محفظه، عرض آب‌بند، طرح لبه و جنس مستندشده را با نقشهٔ دقیق آب‌بند مقایسه کنید.')
    : p.schematicType === 'tapered'
    ? t('Compare the full inner-ring and outer-ring designations and the assembly drawing, including total width T.', 'کد کامل رینگ داخلی و خارجی و نقشهٔ مجموعه، از جمله عرض کل T را بررسی کنید.')
    : p.schematicType === 'needle'
      ? t('Check the inner-ring arrangement and the width symbol in the manufacturer drawing; shaft diameter alone does not identify this needle bearing.', 'آرایش رینگ داخلی و نماد عرض را در نقشهٔ سازنده بررسی کنید؛ قطر شفت به‌تنهایی این رولبرینگ سوزنی را مشخص نمی‌کند.')
      : p.schematicType === 'pillow-block'
        ? t('Read the insert dimensions separately from the housing drawing, bolt spacing and mounting depth.', 'ابعاد اینسرت را جدا از نقشهٔ بدنه، فاصلهٔ پیچ‌ها و عمق نصب بخوانید.')
        : t('Compare the drawing dimensions and the recorded sealing, clearance and arrangement with the actual component.', 'ابعاد نقشه، آب‌بندی، لقی و آرایش ثبت‌شده را با قطعهٔ واقعی مقایسه کنید.');
  const linked = p.technicalSources?.filter(source => source.url) || [];
  const reading = readingNotes[p.slug || ''];
  const marker: Record<string, string> = {
    'ina-nk-25-20': 'Schaeffler HR1 rolling bearings catalog (family reference only',
    'ntn-7207': 'NTN Europe E-Shop: NTN 7207;',
    'timken-6214': 'ratings take precedence',
    'skf-6004-2z': 'exact 6004-2Z',
    'koyo-6207-2rs': 'Partial review 2026-10-15:',
  };
  const reviewed = marker[p.slug || ''] && linked.some(source => source.reference.includes(marker[p.slug || '']));
  return {
    readingTitle: t('How to read this product record', 'نکتهٔ خواندن اطلاعات این محصول'),
    readingNote: reviewed && reading?.code === p.code ? reading[fa ? 'fa' : 'en'] : undefined,
    title: t('Prepare a technical enquiry for this component', 'آماده‌سازی استعلام فنی این قطعه'),
    steps: [
      t('Send the complete marking and suffixes from the component and packaging, together with the manufacturer name or a clear photo.', 'نوشته و پسوند کامل روی قطعه و بسته‌بندی را همراه نام سازنده یا عکس خوانا ارسال کنید.'),
      geometry,
      p.category === 'lubricant'
        ? t('Include operating temperature, duty cycle, the existing lubricant and the relubrication schedule for a compatibility review.', 'دمای کار، چرخهٔ کاری، روانکار فعلی و برنامهٔ روانکاری مجدد را برای بررسی سازگاری اعلام کنید.')
        : t('Include load direction, shaft speed, lubrication and operating conditions so the team can review the applicable source and speed method.', 'جهت بار، سرعت شفت، روش روانکاری و شرایط کار را اعلام کنید تا منبع مربوط و روش بیان سرعت بررسی شود.'),
    ],
    sourceNote: linked.length && linked.every(source => /family reference only/i.test(source.reference))
      ? t('The linked document is a family reference. An exact model document is still needed to confirm this variant and application.', 'سند پیوندشده مرجع خانوادهٔ قطعه است. برای تأیید این مدل و کاربرد، مدرک دقیق همان مدل همچنان لازم است.')
      : t('Match each source to the complete designation. Related catalog entries are comparison leads; interchangeability requires a separate technical check.', 'هر منبع را با کد کامل تطبیق دهید. قطعات مرتبط، گزینه‌هایی برای بررسی‌اند؛ قابلیت جایگزینی به بررسی فنی جداگانه نیاز دارد.'),
    contact: t('Send a technical enquiry', 'ارسال استعلام فنی'),
  };
}
