import { validateLetters } from './letters.ts'
import type { LettersContent, Scenario } from './types.ts'
import { validateScenario, type ValidationResult } from './validate.ts'

export interface LoadedScenario {
  /** File name without extension, used as a stable key even if the JSON is broken. */
  file: string
  scenario: Scenario | null
  validation: ValidationResult
}

// Vite bundles every JSON file in content/scenarios at build time.
// Adding a new era = adding a new file. No code changes needed.
const modules = import.meta.glob('../../content/scenarios/*.json', {
  eager: true,
  import: 'default',
})

// Optional Town Meeting Letters content, one file per scenario ID. Kept out of
// the scenario JSON so "npm run convert" (which rewrites that file) never wipes it.
const letterModules = import.meta.glob('../../content/letters/*.json', {
  eager: true,
  import: 'default',
})

function lettersFile(scenarioId: string): unknown {
  return letterModules[`../../content/letters/${scenarioId}.json`]
}

export function loadScenarios(): LoadedScenario[] {
  return Object.entries(modules)
    .map(([path, raw]) => {
      const file = path.split('/').pop()!.replace(/\.json$/, '')
      const validation = validateScenario(raw)
      let scenario = validation.errors.length === 0 ? (raw as Scenario) : null
      const letters = scenario ? lettersFile(scenario.id) : undefined
      if (scenario && letters !== undefined) {
        const issues = validateLetters(letters, scenario)
        // A broken letters file only turns off the letters step; the scenario still plays.
        if (issues.length > 0) validation.warnings.push(...issues)
        else scenario = { ...scenario, letters: letters as LettersContent }
      }
      return { file, scenario, validation }
    })
    .sort((a, b) => a.file.localeCompare(b.file))
}
