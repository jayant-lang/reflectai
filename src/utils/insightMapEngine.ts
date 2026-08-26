import {
  JournalSummary,
  PatternTheme,
  PatternTimelineEvent,
  RepeatedAction,
  MoodSnapshotItem,
  GeneratedInsight,
} from '../types';

/**
 * Normalizes topic names and groups semantically related terms into cohesive reflection themes
 */
export function normalizeThemeName(rawTopic: string): string {
  const clean = rawTopic.trim().toLowerCase();

  if (/career|work|job|professional|promotion|business|vocation/i.test(clean)) {
    return 'Career & Direction';
  }
  if (/clarity|focus|purpose|decision|choice|meaning/i.test(clean)) {
    return 'Clarity & Direction';
  }
  if (/anxiety|stress|overwhelm|pressure|burnout|exhaustion/i.test(clean)) {
    return 'Stress & Mental Energy';
  }
  if (/peace|calm|mindfulness|presence|stillness|acceptance/i.test(clean)) {
    return 'Mindfulness & Inner Peace';
  }
  if (/confidence|imposter|self-worth|courage|bravery|doubt/i.test(clean)) {
    return 'Self-Trust & Confidence';
  }
  if (/relationship|family|friend|partner|connection|love|communication/i.test(clean)) {
    return 'Relationships & Connection';
  }
  if (/habit|routine|discipline|consistency|productivity|health/i.test(clean)) {
    return 'Habits & Personal Rhythm';
  }
  if (/boundar|limit|saying no|people-pleas/i.test(clean)) {
    return 'Healthy Boundaries';
  }
  if (/creativ|art|writing|inspiration|project|expression/i.test(clean)) {
    return 'Creativity & Expression';
  }
  if (/growth|learning|curiosity|evolution|identity/i.test(clean)) {
    return 'Personal Growth & Identity';
  }

  // Capitalize first letter of each word if not matched to an archetype
  return rawTopic
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function getRelativeTimeDisplay(dateStr: string): string {
  if (!dateStr) return 'Recently';
  const now = new Date();
  const past = new Date(dateStr);
  const diffMs = now.getTime() - past.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays <= 0) {
    if (diffHours <= 1) return 'Earlier today';
    return `${diffHours} hours ago`;
  }
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return past.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Extracts and groups recurring themes across authenticated user's summaries
 */
export function extractRecurringThemes(summaries: JournalSummary[]): PatternTheme[] {
  if (!summaries || summaries.length === 0) return [];

  const themeMap = new Map<
    string,
    {
      sessionCount: number;
      dates: string[];
      insights: string[];
      subTopics: Set<string>;
      conversationIds: Set<string>;
    }
  >();

  for (const s of summaries) {
    const rawTopics = [
      ...(s.importantTopics || []),
      ...(s.title ? [s.title] : []),
    ];

    const seenThemesInSummary = new Set<string>();

    for (const raw of rawTopics) {
      if (!raw || typeof raw !== 'string') continue;
      const canonicalTheme = normalizeThemeName(raw);

      if (!seenThemesInSummary.has(canonicalTheme)) {
        seenThemesInSummary.add(canonicalTheme);

        if (!themeMap.has(canonicalTheme)) {
          themeMap.set(canonicalTheme, {
            sessionCount: 0,
            dates: [],
            insights: [],
            subTopics: new Set<string>(),
            conversationIds: new Set<string>(),
          });
        }

        const entry = themeMap.get(canonicalTheme)!;
        entry.sessionCount += 1;
        if (s.createdAt) entry.dates.push(s.createdAt);
        if (s.conversationId) entry.conversationIds.add(s.conversationId);
        entry.subTopics.add(raw);

        if (s.keyInsights && s.keyInsights.length > 0) {
          entry.insights.push(...s.keyInsights);
        }
      }
    }
  }

  const result: PatternTheme[] = [];

  for (const [name, data] of themeMap.entries()) {
    // Sort dates descending
    const sortedDates = [...data.dates].sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );
    const latestDate = sortedDates[0] || new Date().toISOString();

    // Pick representative insight
    let repInsight =
      data.insights.length > 0
        ? data.insights[0]
        : `Reflected on ${name.toLowerCase()} and related decisions.`;

    // Try to pick a substantial insight with good character count
    const bestInsight = data.insights.find((ins) => ins.length > 25 && ins.length < 180);
    if (bestInsight) repInsight = bestInsight;

    result.push({
      name,
      sessionCount: data.sessionCount,
      lastOccurrenceDate: latestDate,
      lastOccurrenceRelative: getRelativeTimeDisplay(latestDate),
      representativeInsight: repInsight,
      relatedTopics: Array.from(data.subTopics).slice(0, 4),
      conversationIds: Array.from(data.conversationIds),
    });
  }

  // Sort by session count descending, then by date descending
  return result.sort((a, b) => {
    if (b.sessionCount !== a.sessionCount) {
      return b.sessionCount - a.sessionCount;
    }
    return new Date(b.lastOccurrenceDate).getTime() - new Date(a.lastOccurrenceDate).getTime();
  });
}

/**
 * Builds chronological pattern timeline from authenticated user's summaries
 */
export function buildPatternTimeline(summaries: JournalSummary[]): PatternTimelineEvent[] {
  if (!summaries || summaries.length === 0) return [];

  // Sort oldest to newest or newest to oldest
  const sorted = [...summaries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return sorted.map((s) => {
    const dateObj = new Date(s.createdAt);
    const displayDate = dateObj.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });

    const themes = (s.importantTopics && s.importantTopics.length > 0)
      ? s.importantTopics.slice(0, 3).map((t) => normalizeThemeName(t))
      : ['Personal Reflection'];

    return {
      date: s.createdAt,
      displayDate,
      title: s.title || 'Reflection Session',
      themes: Array.from(new Set(themes)),
      mood: s.moodAnalysis,
      summaryId: s.id,
      conversationId: s.conversationId,
    };
  });
}

/**
 * Aggregates mood snapshot across authenticated user's summaries
 */
export function aggregateMoodSnapshot(summaries: JournalSummary[]): MoodSnapshotItem[] {
  if (!summaries || summaries.length === 0) return [];

  const moodCounts = new Map<string, number>();

  for (const s of summaries) {
    let mood = (s.moodAnalysis || 'Reflective').trim();
    // Normalize common mood phrases
    if (/thoughtful|pensive|contemplative/i.test(mood)) mood = 'Thoughtful';
    else if (/clarity|seeking|inquiring|curious/i.test(mood)) mood = 'Seeking Clarity';
    else if (/peace|calm|grounded|serene/i.test(mood)) mood = 'Peaceful & Grounded';
    else if (/grateful|appreciative|thankful/i.test(mood)) mood = 'Grateful';
    else if (/anxious|tense|stressed|overwhelmed/i.test(mood)) mood = 'Processing Tension';
    else if (/optimistic|energized|hopeful/i.test(mood)) mood = 'Optimistic & Open';

    moodCounts.set(mood, (moodCounts.get(mood) || 0) + 1);
  }

  const total = summaries.length;
  const result: MoodSnapshotItem[] = [];

  for (const [mood, count] of moodCounts.entries()) {
    result.push({
      mood,
      count,
      percentage: Math.round((count / total) * 100),
    });
  }

  return result.sort((a, b) => b.count - a.count);
}

/**
 * Extracts action items that recur across reflections
 */
export function extractRepeatedActions(summaries: JournalSummary[]): RepeatedAction[] {
  if (!summaries || summaries.length === 0) return [];

  // Group similar action items
  const actionMap = new Map<
    string,
    { count: number; lastDate: string; canonical: string }
  >();

  for (const s of summaries) {
    if (!s.actionItems || !Array.isArray(s.actionItems)) continue;

    for (const act of s.actionItems) {
      if (!act || typeof act !== 'string') continue;
      const clean = act.trim();
      if (clean.length < 5) continue;

      // Extract simplified key by removing leading verbs/articles
      const simplifiedKey = clean
        .toLowerCase()
        .replace(/^(continue to|spend time|make time to|focus on|practice|remember to|start|commit to)\s+/i, '')
        .slice(0, 45);

      if (!actionMap.has(simplifiedKey)) {
        actionMap.set(simplifiedKey, {
          count: 1,
          lastDate: s.createdAt || new Date().toISOString(),
          canonical: clean,
        });
      } else {
        const entry = actionMap.get(simplifiedKey)!;
        entry.count += 1;
        if (s.createdAt && new Date(s.createdAt) > new Date(entry.lastDate)) {
          entry.lastDate = s.createdAt;
          entry.canonical = clean;
        }
      }
    }
  }

  const result: RepeatedAction[] = [];
  for (const [, data] of actionMap.entries()) {
    result.push({
      action: data.canonical,
      occurrenceCount: data.count,
      lastMentionedDate: data.lastDate,
    });
  }

  // Return items with highest frequency first
  return result.sort((a, b) => b.occurrenceCount - a.occurrenceCount).slice(0, 6);
}

/**
 * Computes deterministic local pattern synthesis as an instant fallback
 */
export function computeLocalInsightSynthesis(summaries: JournalSummary[]): GeneratedInsight {
  if (!summaries || summaries.length === 0) {
    return {
      insight: 'Your Insight Map begins forming as you log and synthesize reflection sessions.',
      supportingThemes: ['Personal Reflection'],
      reflectionQuestion: 'What is one meaningful thought you would like to explore today?',
    };
  }

  const themes = extractRecurringThemes(summaries);
  const topThemes = themes.slice(0, 3).map((t) => t.name);
  const dominantTheme = themes[0]?.name || 'Personal Growth';
  const recentAction = extractRepeatedActions(summaries)[0]?.action;

  let insight = `Across your recent reflection sessions, your attention recurrently centers on ${dominantTheme.toLowerCase()}.`;
  if (themes[1]) {
    insight += ` There is a subtle connection between your exploration of ${dominantTheme.toLowerCase()} and your questions around ${themes[1].name.toLowerCase()}.`;
  }
  if (recentAction) {
    insight += ` Notice how you continuously return to the intention to "${recentAction.toLowerCase()}".`;
  }

  return {
    insight,
    supportingThemes: topThemes.length > 0 ? topThemes : ['Personal Clarity'],
    reflectionQuestion: `In your next journaling session, what is one layer deeper you can explore about ${dominantTheme.toLowerCase()}?`,
    generatedAt: new Date().toISOString(),
  };
}
