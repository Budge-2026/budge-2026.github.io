import { PLACEHOLDERS } from '../../constants/brand'
import { TreatmentPage } from '../TreatmentPage'

const treatment = {
  name: 'Oral Tirzepatide',
  tagline: 'Dual-action GLP-1/GIP therapy in a once-daily dissolving tablet, prescribed when clinically appropriate',
  description:
    'Compounded tirzepatide oral tablets may be prescribed by a licensed provider when clinically appropriate as part of a personalized BudgeRx telehealth visit. The tablets dissolve once daily, so no injections are needed. When compounded, they are prepared by a licensed pharmacy for an individual patient and are not an FDA-approved drug product. Your monthly price depends on the dose your provider prescribes.',
  whoItsFor:
    'Oral tirzepatide may be considered by a licensed provider for eligible adults who, based on their health history and clinical evaluation, may benefit from dual GLP-1/GIP receptor agonist therapy and prefer a tablet to injections, as part of a broader metabolic wellness plan. Only a provider can determine whether this treatment is appropriate for you.',
  howItWorks:
    'After completing your secure intake and choosing the oral option, an independent licensed provider reviews your information and may conduct a telehealth visit. If they determine oral tirzepatide is clinically appropriate, they may issue a prescription to a licensed U.S. pharmacy. The pharmacy prepares your tablets and ships them discreetly when applicable.',
  safetyNote:
    'Oral tirzepatide is not appropriate for everyone. Take it exactly as your provider directs. Discuss your full medical history, current medications, and any concerns with your provider, and report side effects promptly. This platform is not for emergencies — call 911 if you need immediate medical attention.',
  startingPrice: 199,
  priceLabel: 'Starting at' as const,
  image: '/img/product-oral-tirz.png',
  imageAlt: 'BudgeRx tirzepatide oral tablets bottle',
}

export function OralTirzepatide() {
  return <TreatmentPage treatment={treatment} ctaUrl={PLACEHOLDERS.oralGlp1FunnelUrl} />
}
