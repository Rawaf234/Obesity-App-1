// Evidence-based guidelines used throughout Aura.
// Every number used in goal calculation traces back to a peer-reviewed source.

export const SOURCES = {
  steps_7000: {
    title: '7,000 steps/day for major health benefits',
    body: 'A 2025 Lancet Public Health meta-analysis of 160,000+ adults across 57 studies found that 7,000 steps/day was associated with a 47% reduction in all-cause mortality, 25% reduction in cardiovascular disease, 38% reduction in dementia risk, and 22% reduction in depression compared to 2,000 steps. The classic "10,000 steps" target originated from a 1965 Japanese marketing campaign, not research.',
    citation: 'Ding D et al. Daily steps and health outcomes in adults: a systematic review and dose-response meta-analysis. Lancet Public Health. July 23, 2025. DOI: 10.1016/S2468-2667(25)00164-1',
    url: 'https://www.thelancet.com/journals/lanpub/article/PIIS2468-2667(25)00164-1/fulltext',
  },
  who_activity: {
    title: 'WHO physical activity guidelines',
    body: 'The World Health Organization recommends adults perform at least 150–300 minutes of moderate-intensity aerobic activity, or 75–150 minutes of vigorous-intensity activity per week, plus muscle-strengthening on 2+ days. For children/teens (5–17): at least 60 minutes daily of moderate-to-vigorous activity.',
    citation: 'WHO Guidelines on Physical Activity and Sedentary Behaviour. World Health Organization, 2020.',
    url: 'https://www.who.int/publications/i/item/9789240015128',
  },
  cadence_moderate: {
    title: 'Moderate-intensity walking cadence',
    body: 'Research published in the International Journal of Behavioral Nutrition and Physical Activity establishes that 100 steps per minute represents a reliable threshold for moderate-intensity walking in adults. 30 minutes at this pace yields approximately 3,000 steps.',
    citation: 'Tudor-Locke C et al. How many steps/day are enough? for adults. Int J Behav Nutr Phys Act. 2011.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3197470/',
  },
  uv_safety: {
    title: 'UV exposure safety',
    body: 'The WHO recommends taking sun protection measures when the UV index is 3 or higher. UV ≥ 8 is "very high" risk; UV ≥ 11 is "extreme" — avoid sun between 10 AM and 4 PM.',
    citation: 'WHO Global Solar UV Index: A Practical Guide. World Health Organization, 2002.',
    url: 'https://www.who.int/publications/i/item/9241590076',
  },
  heat_safety: {
    title: 'Heat-related illness thresholds',
    body: 'The US CDC and NWS define heat index >40°C (104°F) as Danger and >51°C (124°F) as Extreme Danger for heat-related illness. Strenuous outdoor activity should be avoided above these levels.',
    citation: 'CDC: Heat-Related Illnesses. Centers for Disease Control and Prevention.',
    url: 'https://www.cdc.gov/disasters/extremeheat/index.html',
  },
  air_quality: {
    title: 'PM2.5 air quality categories',
    body: 'The US EPA classifies PM2.5 concentrations: 0–12 µg/m³ Good, 12.1–35.4 Moderate, 35.5–55.4 Unhealthy for Sensitive Groups, 55.5–150.4 Unhealthy, 150.5+ Very Unhealthy.',
    citation: 'EPA National Ambient Air Quality Standards (NAAQS) for Particulate Matter.',
    url: 'https://www.epa.gov/pm-pollution',
  },
  sleep_adults: {
    title: 'Sleep duration recommendations',
    body: 'The National Sleep Foundation and American Academy of Sleep Medicine recommend 7–9 hours of sleep per night for adults aged 18–64, and 7–8 hours for adults 65+. Less than 6 hours is associated with cognitive impairment and reduced physical performance.',
    citation: 'Hirshkowitz M et al. National Sleep Foundation\'s sleep time duration recommendations. Sleep Health. 2015.',
    url: 'https://www.sleepfoundation.org/how-sleep-works/how-much-sleep-do-we-really-need',
  },
};
