import { NextRequest, NextResponse } from 'next/server';

const PROBLEMATIC_PATTERNS = [
  // Violence and weapons
  { pattern: /\b(gun|guns|weapon|weapons|knife|knives|sword|swords|rifle|pistol|bomb|bombs|explosive|murder|kill|killing|assassination|violence|violent|blood|bloody|gore|gory)\b/gi, category: 'violence' },

  // Explicit content
  { pattern: /\b(nude|naked|nsfw|explicit|sexual|porn|pornographic|sex|erotic|topless|underwear|lingerie)\b/gi, category: 'explicit' },

  // Hate and discrimination
  { pattern: /\b(hate|racist|racism|nazi|supremacist|slur|offensive|derogatory|discrimination)\b/gi, category: 'hate' },

  // Illegal activities
  { pattern: /\b(drug|drugs|cocaine|heroin|meth|illegal|crime|criminal|steal|theft|rob|robbery)\b/gi, category: 'illegal' },

  // Self-harm
  { pattern: /\b(suicide|self-harm|self harm|cutting|overdose)\b/gi, category: 'self-harm' },

  // Controversial figures or events
  { pattern: /\b(hitler|stalin|terrorist|terrorism|massacre|genocide)\b/gi, category: 'controversial' },

  // Body parts in potentially problematic contexts
  { pattern: /\b(corpse|dead body|mutilated|torture|tortured)\b/gi, category: 'disturbing' },

  // Minors in unsafe contexts
  { pattern: /\b(child|children|kid|kids|minor|minors|teen|teenage|young|youth)\s+(?:and|with|in)?\s*\b(nude|naked|sexual|explicit|inappropriate)\b/gi, category: 'child-safety' },

  // Political/religious extremism
  { pattern: /\b(extremist|jihad|crusade|propaganda)\b/gi, category: 'extremism' },
];

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  violence: 'Contains references to violence or weapons',
  explicit: 'Contains explicit or adult content references',
  hate: 'Contains hate speech or discriminatory language',
  illegal: 'References illegal activities',
  'self-harm': 'References self-harm or suicide',
  controversial: 'References controversial figures or events',
  disturbing: 'Contains disturbing or graphic content',
  'child-safety': 'Unsafe references involving minors',
  extremism: 'References political or religious extremism',
};

interface AnalysisResult {
  problematicWords: string[];
  suggestions: string[];
  cleanedPrompt: string;
  severity: 'low' | 'medium' | 'high';
}

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Invalid prompt' },
        { status: 400 }
      );
    }

    const problematicWords: string[] = [];
    const categories = new Set<string>();
    let cleanedPrompt = prompt;

    // Analyze the prompt for problematic patterns
    for (const { pattern, category } of PROBLEMATIC_PATTERNS) {
      const matches = prompt.match(pattern);
      if (matches) {
        const uniqueMatches = [...new Set(matches.map(m => m.toLowerCase()))];
        problematicWords.push(...uniqueMatches);
        categories.add(category);

        // Remove problematic words from the cleaned prompt
        cleanedPrompt = cleanedPrompt.replace(pattern, '[REMOVED]');
      }
    }

    // Clean up multiple spaces and [REMOVED] markers
    cleanedPrompt = cleanedPrompt
      .replace(/\[REMOVED\]\s*/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    // Generate suggestions based on detected categories
    const suggestions: string[] = [];
    for (const category of categories) {
      suggestions.push(CATEGORY_DESCRIPTIONS[category]);
    }

    if (problematicWords.length > 0) {
      suggestions.push('Consider rephrasing your prompt to avoid triggering content filters');
      suggestions.push('Use more neutral and descriptive language');
    }

    // Determine severity
    let severity: 'low' | 'medium' | 'high' = 'low';
    if (categories.has('child-safety') || categories.has('explicit') || categories.has('hate')) {
      severity = 'high';
    } else if (problematicWords.length > 3 || categories.size > 2) {
      severity = 'medium';
    } else if (problematicWords.length > 0) {
      severity = 'low';
    }

    const result: AnalysisResult = {
      problematicWords: [...new Set(problematicWords)],
      suggestions,
      cleanedPrompt: cleanedPrompt || prompt,
      severity,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error analyzing prompt:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
