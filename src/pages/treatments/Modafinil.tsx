import { PLACEHOLDERS } from '../../constants/brand'
import { TreatmentPage } from '../TreatmentPage'

const treatment = {
  name: 'Modafinil',
  tagline: 'Provider-guided therapy to promote wakefulness and daytime alertness',
  description:
    'Modafinil is a prescription medication designed to promote wakefulness in individuals with certain sleep-related conditions. Through BudgeRX, a licensed healthcare provider evaluates your health history, individual needs and treatment goals to determine whether modafinil is clinically appropriate for you. Pricing: $159 for your first month, then $189 per month.',
  whoItsFor:
    'Modafinil may be considered by a licensed provider for eligible adults with excessive daytime sleepiness related to certain sleep conditions, such as narcolepsy, obstructive sleep apnea, or shift work disorder. Only a provider can determine whether this treatment is appropriate for you.',
  howItWorks:
    'After completing your secure intake, an independent licensed provider reviews your information and may conduct a telehealth visit. If they determine modafinil is clinically appropriate, they may issue a prescription to a licensed U.S. pharmacy, in line with federal and state rules for controlled medications. The pharmacy prepares your medication and ships it discreetly when applicable.',
  safetyNote:
    'Modafinil is a controlled medication and is not appropriate for everyone. Stop taking it and seek medical care right away if you develop a rash, hives, swelling, or trouble breathing. It may cause headache, nausea, anxiety, or trouble sleeping, and it can make hormonal birth control less effective. It is not a substitute for getting enough sleep. Tell your provider about any heart, liver, kidney, or mental health conditions and all medications you take. This platform is not for emergencies — call 911 if you need immediate medical attention.',
  startingPrice: 159,
  priceLabel: 'Starting at' as const,
  image: '/img/product-modafinil.png',
  imageAlt: 'BudgeRx modafinil tablets bottle',
}

export function Modafinil() {
  return <TreatmentPage treatment={treatment} ctaUrl={PLACEHOLDERS.modafinilFunnelUrl} goal="cognitive" />
}
