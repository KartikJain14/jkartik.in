import { SEARCH_QUERY_MAX_LENGTH } from './agent-search.mjs';

interface ToolInput {
  query: string;
}

interface SearchResult {
  title: string;
  url: string;
  description: string;
}

const name = 'search_portfolio';
const title = 'Search Kartik Jain’s portfolio';
const description = 'Find published projects, articles, research, and hiring information by keyword.';
const inputSchema = {
  type: 'object',
  additionalProperties: false,
  properties: { query: { type: 'string', minLength: 1, maxLength: SEARCH_QUERY_MAX_LENGTH } },
  required: ['query'],
};
const outputSchema = {
  type: 'object',
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          url: { type: 'string', format: 'uri' },
          description: { type: 'string' },
        },
        required: ['title', 'url', 'description'],
      },
    },
  },
  required: ['results'],
};

async function search({ query }: ToolInput, signal?: AbortSignal): Promise<{ results: SearchResult[] }> {
  if (typeof query !== 'string' || !query.trim() || [...query].length > SEARCH_QUERY_MAX_LENGTH) {
    throw new Error(`Enter a query between 1 and ${SEARCH_QUERY_MAX_LENGTH} characters.`);
  }
  const params = new URLSearchParams({ q: query });
  const response = await fetch(`/.well-known/search?${params}`, {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) throw new Error(`Portfolio search returned HTTP ${response.status}.`);
  return response.json();
}

interface LegacyWebMcp {
  modelContext?: { registerTool(tool: object): void };
}

const manager = (window as Window & { toolManager?: { registerTool(tool: object): Promise<void> } }).toolManager;
const legacyContext = (document as Document & LegacyWebMcp).modelContext
  ?? (navigator as Navigator & LegacyWebMcp).modelContext;

async function registerPortfolioTool() {
  if (typeof manager?.registerTool === 'function') {
    await manager.registerTool({
      name,
      naturalLanguageProperties: { title, description, inputSchema, outputSchema, annotations: { effectHint: 'none' } },
      execute: (input: ToolInput, options?: { signal: AbortSignal }) => search(input, options?.signal),
    });
  } else if (typeof legacyContext?.registerTool === 'function') {
    legacyContext.registerTool({
      name, title, description, inputSchema, annotations: { readOnlyHint: true },
      async execute(input: ToolInput) {
        const result = await search(input);
        return { content: [{ type: 'text', text: JSON.stringify(result) }] };
      },
    });
  }
}

void registerPortfolioTool().catch((error) => console.warn('Portfolio WebMCP registration failed', error));
