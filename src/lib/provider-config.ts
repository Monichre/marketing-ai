export function getEnabledProviders(): { name: string }[] {
  return [
    { name: 'OpenAI' },
    { name: 'Anthropic' },
    { name: 'Google' },
    { name: 'Perplexity' },
  ];
}

export function getConfiguredProviders() {
  return getEnabledProviders();
}

