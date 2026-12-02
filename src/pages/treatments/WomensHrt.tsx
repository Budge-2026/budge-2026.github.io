import { PLACEHOLDERS } from '../../constants/brand'
import { TreatmentPage } from '../TreatmentPage'

const treatment = {
  name: "Women's HRT",
  tagline: 'Compounded estradiol / progesterone cream, prescribed when clinically appropriate',
  description:
    'Compounded bioidentical estradiol and progesterone (E2 / P4) topical cream may be prescribed by a licensed provider when clinically appropriate as part of a personalized BudgeRx telehealth visit. When compounded, it is prepared by a licensed pharmacy for an individual patient and is not an FDA-approved drug product. Treatment is billed as a 3-month supply: $139 for your first 3 months (about $46.33 per month), then $149 every 3 months (about $49.67 per month).',
  whoItsFor:
    'Women\'s HRT may be considered by a licensed provider for eligible women experiencing perimenopause or menopause symptoms whose health history and clinical evaluation support hormone therapy. Only a provider can determine whether this treatment is appropriate for you and which strength fits your plan.',
  howItWorks:
    'After completing your secure intake, an independent licensed provider reviews your information and may conduct a telehealth visit. If they determine hormone therapy is clinically appropriate, they may issue a prescription to a licensed U.S. pharmacy. The pharmacy prepares your medication and ships it discreetly when applicable.',
  safetyNote:
    'Estrogen and progestogen therapy is not appropriate for everyone. It carries important risks, including blood clots, stroke, heart disease, and breast cancer, and it should not be used during pregnancy. Tell your provider about any history of cancer, blood clots, liver disease, or unexplained vaginal bleeding, and keep up with recommended screenings. This platform is not for emergencies — call 911 if you need immediate medical attention.',
  startingPrice: 46.33,
  priceLabel: 'As low as' as const,
  image: '/img/product-womens-hrt.png',
  imageAlt: "BudgeRx Women's HRT estradiol / progesterone cream",
}

export function WomensHrt() {
  return <TreatmentPage treatment={treatment} ctaUrl={PLACEHOLDERS.womensHrtFunnelUrl} goal="hormone" />
}
