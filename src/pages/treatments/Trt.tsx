import { PLACEHOLDERS } from '../../constants/brand'
import { TreatmentPage } from '../TreatmentPage'

const treatment = {
  name: 'Testosterone (TRT)',
  tagline: 'Testosterone replacement therapy for men, prescribed when clinically appropriate',
  description:
    'Compounded testosterone injections may be prescribed by a licensed provider when clinically appropriate as part of a personalized BudgeRx telehealth visit. When compounded, it is prepared by a licensed pharmacy for an individual patient and is not an FDA-approved drug product. Treatment is billed as a 3-month supply ($327, which works out to $109 per month).',
  whoItsFor:
    'Testosterone therapy may be considered by a licensed provider for eligible adult men with symptoms and lab results consistent with low testosterone. A provider will review your health history and may require lab work before and during treatment. Only a provider can determine whether this treatment is appropriate for you.',
  howItWorks:
    'After completing your secure intake, an independent licensed provider reviews your information and may conduct a telehealth visit and order lab work. If they determine testosterone therapy is clinically appropriate, they may issue a prescription to a licensed U.S. pharmacy, in line with federal and state rules for controlled medications. The pharmacy prepares your medication and ships it discreetly when applicable.',
  safetyNote:
    'Testosterone is a controlled medication and is not appropriate for everyone. It can raise red blood cell counts and blood pressure, may reduce sperm production and fertility, and requires regular lab monitoring. Do not use it if you have prostate or breast cancer, and keep it away from women and children. Tell your provider about heart, blood-clot, or sleep-apnea history. This platform is not for emergencies — call 911 if you need immediate medical attention.',
  startingPrice: 109,
  priceLabel: 'Starting at' as const,
  image: '/img/product-trt.png',
  imageAlt: 'BudgeRx testosterone injection vial',
}

export function Trt() {
  return <TreatmentPage treatment={treatment} ctaUrl={PLACEHOLDERS.trtFunnelUrl} goal="hormone" />
}
