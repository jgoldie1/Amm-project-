// Server-side only. Honor the existing production key alias during migration.
export function holoGptOpenAIKey(env = process.env) {
  return [env.OPENAI_API_KEY, env.open_ai_keys, env.TRYAMM_AI_API_KEY, env.TRYAMM_AI_PROVIDER_KEY]
    .find(value => typeof value === 'string' && value.trim())?.trim() ?? ''
}
