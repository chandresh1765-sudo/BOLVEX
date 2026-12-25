/**
 * Deterministic scoring & coaching feedback derived strictly from real,
 * measured session metrics. Never invents fake or random scores.
 */
export function computeSessionScores(metrics) {
  const plannedSeconds = Math.max(60, (Number(metrics?.plannedMinutes) || 5) * 60);
  const elapsedSeconds = Math.max(0, Number(metrics?.elapsedSeconds) || 0);
  const sentencesPractised = Math.max(0, Number(metrics?.sentencesPractised) || 0);
  const speakingSeconds = Math.max(0, Number(metrics?.speakingSeconds) || 0);
  const wpm = Math.max(0, Number(metrics?.wpm) || 0);
  const fillerCount = Math.max(0, Number(metrics?.fillerCount) || 0);
  const eyeContactPercent =
    typeof metrics?.eyeContactPercent === 'number'
      ? Math.max(0, Math.min(100, Math.round(metrics.eyeContactPercent)))
      : null;

  const durationScore = Math.round(Math.min(100, (elapsedSeconds / plannedSeconds) * 100));
  const sentenceScore = Math.round(Math.min(100, (sentencesPractised / 6) * 100));
  const speakingScore =
    elapsedSeconds > 0
      ? Math.round(Math.min(100, (speakingSeconds / elapsedSeconds) * 140))
      : 0;

  let paceScore = null;
  if (wpm > 0) {
    if (wpm >= 110 && wpm <= 155) {
      paceScore = 100;
    } else if (wpm < 110) {
      paceScore = Math.max(40, Math.round(100 - (110 - wpm) * 1.2));
    } else {
      paceScore = Math.max(40, Math.round(100 - (wpm - 155) * 1.2));
    }
  }

  let fluencyScore = null;
  if (speakingSeconds >= 10 && metrics?.speechApiSupported !== false) {
    const fillersPerMin = fillerCount / Math.max(0.25, speakingSeconds / 60);
    fluencyScore = Math.max(25, Math.round(100 - fillersPerMin * 10));
  }

  const components = [durationScore, sentenceScore, speakingScore];
  if (eyeContactPercent !== null) components.push(eyeContactPercent);
  if (paceScore !== null) components.push(paceScore);
  if (fluencyScore !== null) components.push(fluencyScore);

  const overallScore = Math.round(
    components.reduce((sum, val) => sum + val, 0) / Math.max(1, components.length)
  );

  return {
    overallScore,
    durationScore,
    sentenceScore,
    speakingScore,
    eyeContactScore: eyeContactPercent,
    paceScore,
    fluencyScore,
  };
}

export function buildSessionFeedback(metrics, scores) {
  const highlights = [];
  const improvements = [];

  const elapsedSeconds = Math.max(0, Number(metrics?.elapsedSeconds) || 0);
  const speakingSeconds = Math.max(0, Number(metrics?.speakingSeconds) || 0);
  const wpm = Math.max(0, Number(metrics?.wpm) || 0);
  const fillerCount = Math.max(0, Number(metrics?.fillerCount) || 0);
  const sentencesPractised = Math.max(0, Number(metrics?.sentencesPractised) || 0);
  const eyeContactPercent =
    typeof metrics?.eyeContactPercent === 'number' ? metrics.eyeContactPercent : null;

  // Completion & sentence coverage
  if (scores.durationScore >= 85) {
    highlights.push('Completed nearly the full planned session duration.');
  } else if (elapsedSeconds > 0) {
    improvements.push('Try completing the full planned timer to build speaking stamina.');
  }

  if (sentencesPractised >= 5) {
    highlights.push(`Practised ${sentencesPractised} sentences smoothly during this session.`);
  } else if (sentencesPractised > 0) {
    improvements.push('Aim to cover more prompts in your next session for broader practice.');
  }

  // Speaking activity
  if (elapsedSeconds > 0) {
    const activeRatio = speakingSeconds / elapsedSeconds;
    if (activeRatio >= 0.55) {
      highlights.push(`Strong speaking engagement (${speakingSeconds}s active speech).`);
    } else if (speakingSeconds > 0) {
      improvements.push('Reduce long pauses between sentences to keep a steadier flow.');
    } else {
      improvements.push('Very little microphone activity was detected — check your mic position and speak clearly.');
    }
  }

  // Pace (WPM)
  if (wpm > 0) {
    if (wpm >= 110 && wpm <= 155) {
      highlights.push(`Balanced speaking pace at ${wpm} WPM.`);
    } else if (wpm > 155) {
      improvements.push(`Your pace (${wpm} WPM) was slightly fast. Pause briefly after key points.`);
    } else {
      improvements.push(`Your pace (${wpm} WPM) was slow. Practise delivering sentences more fluidly.`);
    }
  }

  // Filler words
  if (metrics?.speechApiSupported !== false && speakingSeconds >= 10) {
    if (fillerCount === 0) {
      highlights.push('No filler words were detected during this session.');
    } else if (fillerCount <= 2) {
      highlights.push(`Low filler word usage (${fillerCount} detected).`);
    } else {
      improvements.push(`Detected ${fillerCount} filler words. Replace hesitations with brief silent pauses.`);
    }
  }

  // Eye contact
  if (eyeContactPercent !== null) {
    if (eyeContactPercent >= 70) {
      highlights.push(`Strong camera eye contact (${eyeContactPercent}% of tracked frames).`);
    } else if (eyeContactPercent >= 45) {
      improvements.push(`Camera eye contact was ${eyeContactPercent}%. Keep your gaze closer to the lens while reading.`);
    } else {
      improvements.push(`Camera eye contact was ${eyeContactPercent}%. Glance at the prompt briefly, then look back at the camera.`);
    }
  }

  let summary = 'Session measurements saved from your live practice.';
  if (scores.overallScore >= 80) {
    summary = 'Strong session with consistent delivery across your measured signals.';
  } else if (scores.overallScore >= 55) {
    summary = 'Solid practice session. Focus on one improvement tip in your next run.';
  } else if (elapsedSeconds > 0) {
    summary = 'Good start. Speak through the full timer and keep your gaze near the camera to raise your score.';
  }

  return {
    summary,
    highlights,
    improvements,
    source: 'measured-metrics',
  };
}
