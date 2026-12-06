import type { BearingProduct } from './product';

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
  return {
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
