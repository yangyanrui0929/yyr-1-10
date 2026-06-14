import type { Snack, AromaProfile, AromaState, AromaType, Story } from '@/types'

const AROMA_TYPES: AromaType[] = ['清雅', '甜暖', '辛烈', '幽冷']

const STORY_AROMA_MATCH: Record<string, AromaType[]> = {
  爱情: ['甜暖', '清雅'],
  神怪: ['幽冷', '辛烈'],
  历史: ['清雅', '幽冷'],
  江湖: ['辛烈', '甜暖'],
  武侠: ['辛烈', '幽冷'],
  热血: ['辛烈', '甜暖'],
  婉约: ['清雅', '甜暖'],
  悬疑: ['幽冷', '辛烈'],
  战争: ['辛烈', '幽冷'],
  谋略: ['清雅', '幽冷'],
  灵异: ['幽冷', '辛烈'],
  成长: ['清雅', '甜暖'],
  世情: ['甜暖', '清雅'],
  讽刺: ['辛烈', '幽冷'],
  官场: ['幽冷', '辛烈'],
  冒险: ['辛烈', '清雅'],
  励志: ['甜暖', '辛烈'],
  义气: ['甜暖', '辛烈'],
  才子佳人: ['清雅', '甜暖'],
}

export function createEmptyAromaProfile(): AromaProfile {
  return {
    清雅: 0,
    甜暖: 0,
    辛烈: 0,
    幽冷: 0,
  }
}

export function createEmptyAromaState(): AromaState {
  return {
    blendedSnacks: {},
    currentAroma: createEmptyAromaProfile(),
    totalConcentration: 0,
    dominantAroma: null,
    moodBonus: {},
    patiencePenalty: 0,
    rainDiffusion: 1,
  }
}

export function calculateAromaProfile(
  blendedSnacks: Record<string, number>,
  snacks: Snack[],
  weather: string
): { profile: AromaProfile; totalConcentration: number; rainDiffusion: number } {
  const profile = createEmptyAromaProfile()
  let totalConcentration = 0

  const rainDiffusion = weather === '雨' ? 1.5 : 1

  for (const [snackId, qty] of Object.entries(blendedSnacks)) {
    const snack = snacks.find((s) => s.id === snackId)
    if (!snack || qty <= 0) continue

    for (const aromaType of AROMA_TYPES) {
      const aromaValue = snack.aroma[aromaType] || 0
      const contribution = aromaValue * qty * rainDiffusion
      profile[aromaType] += contribution
      totalConcentration += contribution
    }
  }

  return { profile, totalConcentration, rainDiffusion }
}

export function findDominantAroma(profile: AromaProfile): AromaType | null {
  let maxValue = 0
  let dominant: AromaType | null = null

  for (const aromaType of AROMA_TYPES) {
    if (profile[aromaType] > maxValue) {
      maxValue = profile[aromaType]
      dominant = aromaType
    }
  }

  return maxValue > 0 ? dominant : null
}

export function calculateMoodBonus(
  profile: AromaProfile,
  story: Story | null
): Record<string, number> {
  const bonus: Record<string, number> = {}

  if (!story) return bonus

  const allTags = [...story.tags]
  if (story.branches) {
    for (const branch of story.branches) {
      allTags.push(...branch.tags)
    }
  }

  const uniqueTags = [...new Set(allTags)]

  for (const tag of uniqueTags) {
    const matchingAromas = STORY_AROMA_MATCH[tag]
    if (!matchingAromas) continue

    let tagBonus = 0
    for (const aromaType of matchingAromas) {
      tagBonus += profile[aromaType] * 2
    }
    bonus[tag] = Math.min(30, tagBonus)
  }

  return bonus
}

export function calculatePatiencePenalty(totalConcentration: number): number {
  const threshold = 30
  if (totalConcentration <= threshold) return 0
  return Math.min(20, (totalConcentration - threshold) * 0.8)
}

export function calculateAroma(
  blendedSnacks: Record<string, number>,
  snacks: Snack[],
  weather: string,
  story: Story | null
): AromaState {
  const { profile, totalConcentration, rainDiffusion } = calculateAromaProfile(
    blendedSnacks,
    snacks,
    weather
  )
  const dominantAroma = findDominantAroma(profile)
  const moodBonus = calculateMoodBonus(profile, story)
  const patiencePenalty = calculatePatiencePenalty(totalConcentration)

  return {
    blendedSnacks,
    currentAroma: profile,
    totalConcentration,
    dominantAroma,
    moodBonus,
    patiencePenalty,
    rainDiffusion,
  }
}

export function getTotalAromaBonus(moodBonus: Record<string, number>): number {
  return Object.values(moodBonus).reduce((sum, val) => sum + val, 0)
}

export function getAromaEmoji(aromaType: AromaType): string {
  const emojis: Record<AromaType, string> = {
    清雅: '🍃',
    甜暖: '🌸',
    辛烈: '🔥',
    幽冷: '🌙',
  }
  return emojis[aromaType]
}

export function getAromaDescription(aromaType: AromaType): string {
  const descriptions: Record<AromaType, string> = {
    清雅: '清香淡雅，如沐春风',
    甜暖: '甜蜜温暖，沁人心脾',
    辛烈: '辛香浓烈，荡气回肠',
    幽冷: '幽深清冷，意味绵长',
  }
  return descriptions[aromaType]
}

export function getConcentrationLevel(totalConcentration: number): {
  level: string
  color: string
  description: string
} {
  if (totalConcentration === 0) {
    return { level: '无香', color: 'text-gray-400', description: '店内尚未调配香气' }
  } else if (totalConcentration < 10) {
    return { level: '微香', color: 'text-tea', description: '香气若有若无' }
  } else if (totalConcentration < 20) {
    return { level: '淡香', color: 'text-tea', description: '清香宜人' }
  } else if (totalConcentration < 30) {
    return { level: '浓香', color: 'text-gold', description: '香气馥郁' }
  } else if (totalConcentration < 40) {
    return { level: '烈香', color: 'text-gold', description: '香气浓烈，需注意' }
  } else {
    return { level: '过浓', color: 'text-cinnabar', description: '香气过盛，有损耐心' }
  }
}
