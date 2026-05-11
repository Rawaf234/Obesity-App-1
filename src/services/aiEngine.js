// =============================================================
// Aura AI Recommendation Engine
// =============================================================
// All thresholds traceable to peer-reviewed sources — see sources.js
// =============================================================

/**
 * Score a single hour for outdoor activity (0–100).
 * Thresholds based on:
 *   - WHO Global Solar UV Index Guide (2002) for UV
 *   - US CDC Heat Index categories for temperature
 *   - US EPA NAAQS for PM2.5 air quality
 */
export function scoreHour({
  temperature, apparentTemperature, humidity, uv, windSpeed,
  precipitation, precipProbability, pm25, dust, isDay,
}) {
  let score = 100;
  const reasons = [];

  // Apparent temperature — CDC heat index thresholds
  const t = apparentTemperature ?? temperature;
  if (t > 40) { score -= 60; reasons.push('extreme heat (CDC Danger)'); }
  else if (t > 35) { score -= 40; reasons.push('very hot'); }
  else if (t > 30) { score -= 20; reasons.push('hot'); }
  else if (t > 27) { score -= 8; }
  else if (t < 5) { score -= 25; reasons.push('cold'); }
  else if (t < 10) { score -= 10; }

  // UV index — WHO Global Solar UV thresholds
  if (isDay) {
    if (uv >= 11) { score -= 35; reasons.push('extreme UV (WHO)'); }
    else if (uv >= 8) { score -= 20; reasons.push('very high UV'); }
    else if (uv >= 6) { score -= 10; reasons.push('high UV'); }
    else if (uv >= 3) { score -= 4; }
  }

  // Humidity (comfort range 30–60%)
  if (humidity > 85) { score -= 10; reasons.push('humid'); }
  else if (humidity < 15) { score -= 5; reasons.push('very dry'); }

  // Wind
  if (windSpeed > 40) { score -= 25; reasons.push('strong wind'); }
  else if (windSpeed > 25) { score -= 10; reasons.push('windy'); }

  // Rain
  if (precipitation > 2) { score -= 35; reasons.push('rain'); }
  else if (precipProbability > 60) { score -= 15; reasons.push('rain likely'); }

  // Air quality — US EPA PM2.5 NAAQS
  if (pm25 != null) {
    if (pm25 > 150) { score -= 45; reasons.push('very unhealthy air (EPA)'); }
    else if (pm25 > 55) { score -= 30; reasons.push('unhealthy air'); }
    else if (pm25 > 35) { score -= 15; reasons.push('moderate air'); }
    else if (pm25 > 12) { score -= 5; }
  }
  if (dust != null && dust > 200) {
    score -= 30; reasons.push('dust storm');
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons,
    safe: score >= 50,
  };
}

/**
 * Find the best 3 outdoor windows in the next 24 hours.
 */
export function findBestWindows(hourlyWeather, hourlyAir, userPrefs = {}) {
  const { hourly } = hourlyWeather;
  if (!hourly) return [];

  const now = new Date();
  const windows = [];

  for (let i = 0; i < hourly.time.length; i++) {
    const time = new Date(hourly.time[i]);
    if (time < now) continue;
    if ((time - now) > 24 * 3600 * 1000) break;

    const airIdx = hourlyAir?.hourly?.time?.indexOf(hourly.time[i]) ?? -1;

    const result = scoreHour({
      temperature: hourly.temperature_2m[i],
      apparentTemperature: hourly.apparent_temperature[i],
      humidity: hourly.relative_humidity_2m[i],
      uv: hourly.uv_index[i],
      windSpeed: hourly.wind_speed_10m[i],
      precipitation: 0,
      precipProbability: hourly.precipitation_probability?.[i] ?? 0,
      pm25: airIdx >= 0 ? hourlyAir.hourly.pm2_5[airIdx] : null,
      dust: airIdx >= 0 ? hourlyAir.hourly.dust[airIdx] : null,
      isDay: hourly.is_day[i] === 1,
    });

    windows.push({
      time, hour: time.getHours(), ...result,
      temperature: hourly.temperature_2m[i],
      uv: hourly.uv_index[i],
      isDay: hourly.is_day[i] === 1,
    });
  }

  if (userPrefs.preferredHours) {
    windows.forEach((w) => {
      if (userPrefs.preferredHours.includes(w.hour)) {
        w.score = Math.min(100, w.score + 8);
      }
    });
  }

  return windows.sort((a, b) => b.score - a.score).slice(0, 3);
}

/**
 * Generate today's adaptive activity goal.
 *
 * Step targets based on Lancet Public Health 2025 meta-analysis (Ding D et al.)
 * which found 7,000 steps/day associated with 47% lower all-cause mortality
 * and clinically meaningful benefits across 8 health outcomes.
 *
 * Active minutes based on WHO 2020 Physical Activity Guidelines:
 * 150–300 min/week moderate intensity = ~22–43 min/day.
 */
export function generateDailyGoal({ profile, sleepHours, weather, recentActivity = [] }) {
  // Lancet 2025: 7,000 steps is the new evidence-based benchmark.
  // Scale up/down by fitness level around this anchor.
  const baseSteps = {
    sedentary: 5000,   // minimum protective dose (~3,143 steps/day per umbrella review)
    light: 7000,       // Lancet 2025 benchmark
    moderate: 8500,
    active: 10000,
    athlete: 12000,    // upper range from older Lancet meta-analyses
  }[profile?.fitness || 'light'] ?? 7000;

  // WHO 2020: 150 min/week moderate ÷ 7 = ~22 min/day
  // Higher fitness = more time
  const baseMinutes = {
    sedentary: 20,
    light: 25,
    moderate: 35,
    active: 45,
    athlete: 60,
  }[profile?.fitness || 'light'] ?? 25;

  let goalSteps = baseSteps;
  let goalMinutes = baseMinutes;
  const adjustments = [];

  // Sleep adjustment (National Sleep Foundation: <6h impairs performance)
  if (sleepHours != null) {
    if (sleepHours < 5) {
      goalSteps = Math.round(goalSteps * 0.65);
      goalMinutes = Math.round(goalMinutes * 0.65);
      adjustments.push("You slept under 5 hours — taking it easy today");
    } else if (sleepHours < 6.5) {
      goalSteps = Math.round(goalSteps * 0.85);
      goalMinutes = Math.round(goalMinutes * 0.85);
      adjustments.push('Lower sleep — slightly easier goal');
    }
  }

  // Recent inactivity → gentle re-entry
  const skippedDays = recentActivity.filter((d) => d.steps < baseSteps * 0.4).length;
  if (skippedDays >= 3) {
    goalSteps = Math.round(goalSteps * 0.75);
    adjustments.push('Easing back in — gentle goal today');
  }

  // Extreme weather
  if (weather?.current?.temperature_2m > 38 || weather?.current?.uv_index > 9) {
    adjustments.push('Hot day — split into shorter sessions');
  }

  // Goal type modifier
  if (profile?.goal === 'weight_loss') goalMinutes += 10;
  if (profile?.goal === 'stamina') goalMinutes += 15;

  // Calorie estimate using MET-based formula
  // Walking at moderate pace ≈ 3.5 METs
  // kcal = METs × weight(kg) × hours
  // For pure step-based: ~0.04 kcal/step is the common empirical estimate
  // for an average 70kg adult. Scale by weight.
  const weight = profile?.weight ? parseFloat(profile.weight) : 70;
  const kcalPerStep = 0.04 * (weight / 70);
  const calories = Math.round(goalSteps * kcalPerStep);

  return {
    steps: goalSteps,
    minutes: goalMinutes,
    calories,
    adjustments,
  };
}

/**
 * Generate the day's micro-habits.
 */
export function generateMicroHabits({ profile, weather }) {
  const habits = [];
  const isHot = weather?.current?.temperature_2m > 32;

  habits.push({
    id: 'hydration',
    title: 'Hydration',
    target: isHot ? 10 : 8,
    unit: 'glasses',
    icon: 'water',
    note: isHot ? 'Hot day — drink extra' : 'Steady throughout the day',
  });

  habits.push({
    id: 'stretch',
    title: 'Stretch',
    target: 3,
    unit: 'sessions',
    icon: 'body',
    note: 'Morning, midday, evening',
  });

  habits.push({
    id: 'standup',
    title: 'Stand up',
    target: 8,
    unit: 'breaks',
    icon: 'walk',
    note: 'Every hour of sitting',
  });

  habits.push({
    id: 'breathing',
    title: 'Breathing',
    target: 2,
    unit: 'sessions',
    icon: 'leaf',
    note: '5 minutes each, calm focus',
  });

  return habits;
}

/**
 * Generate insight sentences from activity history.
 */
export function generateInsights({ recentActivity = [], profile, weather }) {
  const insights = [];

  if (recentActivity.length >= 3) {
    const valid = recentActivity.filter(d => d.steps > 0);
    if (valid.length >= 3) {
      const avg = valid.reduce((s, d) => s + d.steps, 0) / valid.length;
      const last = recentActivity[recentActivity.length - 1]?.steps || 0;

      if (last > avg * 1.15) {
        insights.push('You moved more than usual yesterday — strong momentum.');
      } else if (last < avg * 0.6 && last > 0) {
        insights.push('Lighter day yesterday. A gentle walk today restores rhythm.');
      } else if (avg >= 7000) {
        insights.push('You\'re consistently hitting 7,000+ steps — research shows this level reduces health risks meaningfully.');
      } else if (avg < 5000) {
        insights.push('Small consistent increases compound — even 500 more steps daily makes a difference.');
      }
    }
  }

  // Weather-based
  if (weather?.current?.temperature_2m > 38) {
    insights.push('Today is exceptionally hot. Indoor activity recommended.');
  }

  // Default
  if (insights.length === 0) {
    insights.push('Small consistent steps build lasting wellness.');
  }

  return insights;
}

export function isRamadanLikely(profile) {
  if (!profile?.ramadanMode) return false;
  return profile.ramadanMode === 'on';
}

export function applyRamadanAdjustment(windows, sunset) {
  if (!sunset) return windows;
  return windows.map((w) => {
    const minsAfterSunset = (w.time - sunset) / 60000;
    if (minsAfterSunset > 30 && minsAfterSunset < 180) {
      return { ...w, score: Math.min(100, w.score + 15), ramadanFavored: true };
    }
    if (w.isDay) {
      return { ...w, score: Math.max(0, w.score - 25) };
    }
    return w;
  }).sort((a, b) => b.score - a.score);
}
