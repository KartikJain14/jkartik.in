import { createHash, randomUUID } from 'node:crypto';
import { SEARCH_QUERY_MAX_LENGTH } from '../src/lib/agent-search.mjs';

const site = 'https://jkartik.in';
const maxBodyBytes = 16 * 1024;
const mcpVersion = '2026-07-28';
const legacyMcpVersions = ['2025-11-25', '2025-06-18', '2025-03-26'];
const mcpVersions = [mcpVersion, ...legacyMcpVersions];
const a2aVersion = '1.0';
const title = 'Kartik Jain Portfolio Search';
const description = 'Search Kartik Jain’s public projects, writing, research, and freelance services.';
const serverInfo = { name: 'in.jkartik/portfolio-search', title, version: '1.0.0' };
const searchTool = {
  name: 'search_portfolio',
  title: 'Search the portfolio',
  description,
  inputSchema: {
    type: 'object',
    properties: { query: { type: 'string', minLength: 1, maxLength: SEARCH_QUERY_MAX_LENGTH } },
    required: ['query'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};
const cards = new Map([
  ['/mcp/server-card', {
    type: 'application/mcp-server-card+json',
    data: {
      $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
      ...serverInfo,
      description,
      websiteUrl: site,
      remotes: [{ type: 'streamable-http', url: `${site}/mcp`, supportedProtocolVersions: mcpVersions }],
    },
  }],
  ['/.well-known/agent-card.json', {
    type: 'application/a2a-agent-card+json',
    data: {
      name: title,
      description: 'Find published portfolio pages by keyword and return links and summaries.',
      version: serverInfo.version,
      provider: { organization: 'Kartik Jain', url: site },
      supportedInterfaces: [{ url: `${site}/a2a`, protocolBinding: 'JSONRPC', protocolVersion: a2aVersion }],
      capabilities: { streaming: false, pushNotifications: false },
      defaultInputModes: ['text/plain'],
      defaultOutputModes: ['text/plain', 'application/json'],
      skills: [{
        id: 'search-portfolio',
        name: searchTool.title,
        description,
        tags: ['search', 'portfolio', 'projects', 'writing'],
        examples: ['backend projects', 'research', 'freelance services'],
      }],
    },
  }],
]);
for (const card of cards.values()) {
  card.body = JSON.stringify(card.data);
  card.etag = `"${createHash('sha256').update(card.body).digest('base64url')}"`;
}

function json(res, status, data, type = 'application/json') {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function rpcError(res, status, id, code, message, data) {
  json(res, status, { jsonrpc: '2.0', id, error: { code, message, data } });
}

function rpcResult(res, id, result) {
  json(res, 200, { jsonrpc: '2.0', id, result });
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validId(value) {
  return typeof value === 'string' || Number.isFinite(value);
}

function validQuery(query) {
  return typeof query === 'string' && query.trim().length > 0 && [...query].length <= SEARCH_QUERY_MAX_LENGTH;
}

function resultText(results) {
  return results.length
    ? results.map(({ title, url, description }) => `${title}\n${url}\n${description}`).join('\n\n')
    : 'No matching portfolio pages.';
}

function decodeHeader(value) {
  const encoded = /^=\?base64\?([\w+/=]+)\?=$/.exec(value);
  return encoded ? Buffer.from(encoded[1], 'base64').toString('utf8') : value;
}

function handleMcp(req, res, message, search) {
  const { id, method, params } = message;
  const headerVersion = req.headers['mcp-protocol-version'];
  const metadata = params?._meta;
  const bodyVersion = metadata?.['io.modelcontextprotocol/protocolVersion'];
  const legacy = !bodyVersion && (!headerVersion || legacyMcpVersions.includes(headerVersion));

  if (!legacy) {
    if (id === undefined) {
      return rpcError(res, 400, null, -32600, 'MCP request ID required');
    }
    if (!headerVersion || headerVersion !== bodyVersion || req.headers['mcp-method'] !== method) {
      return rpcError(res, 400, id, -32020, 'MCP request headers must match the message');
    }
    if (headerVersion !== mcpVersion) {
      return rpcError(res, 400, id, -32022, 'Unsupported protocol version', {
        supported: mcpVersions,
        requested: headerVersion,
      });
    }
    if (!isObject(metadata?.['io.modelcontextprotocol/clientCapabilities'])) {
      return rpcError(res, 400, id, -32602, 'Client capabilities metadata required');
    }
    if (method === 'tools/call' && (!req.headers['mcp-name'] || decodeHeader(req.headers['mcp-name']) !== params.name)) {
      return rpcError(res, 400, id, -32020, 'Mcp-Name must match the tool name');
    }
  }

  if (id === undefined) {
    if (method.startsWith('notifications/')) return res.writeHead(202).end();
    return rpcError(res, 400, null, -32600, 'MCP request ID required');
  }

  const complete = legacy ? {} : {
    resultType: 'complete',
    _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo },
  };

  switch (method) {
    case 'initialize': {
      if (!legacy) break;
      if (typeof params?.protocolVersion !== 'string') {
        return rpcError(res, 400, id, -32602, 'Client protocol version required');
      }
      const protocolVersion = legacyMcpVersions.includes(params.protocolVersion)
        ? params.protocolVersion
        : legacyMcpVersions[0];
      return rpcResult(res, id, { protocolVersion, capabilities: { tools: {} }, serverInfo });
    }
    case 'server/discover':
      if (legacy) break;
      return rpcResult(res, id, { ...complete, supportedVersions: mcpVersions, capabilities: { tools: {} } });
    case 'ping':
      if (!legacy) break;
      return rpcResult(res, id, {});
    case 'tools/list':
      if (params?.cursor != null) return rpcError(res, 400, id, -32602, 'Invalid cursor');
      return rpcResult(res, id, { ...complete, tools: [searchTool] });
    case 'tools/call': {
      if (params?.name !== searchTool.name) return rpcError(res, 400, id, -32602, 'Unknown tool');
      const { arguments: args } = params;
      if (!isObject(args) || !validQuery(args.query) || Object.keys(args).length !== 1) {
        const text = `Provide a nonempty query up to ${SEARCH_QUERY_MAX_LENGTH} characters.`;
        return rpcResult(res, id, { ...complete, isError: true, content: [{ type: 'text', text }] });
      }
      const results = search(args.query.trim());
      const structured = !legacy || legacyMcpVersions.slice(0, 2).includes(headerVersion);
      return rpcResult(res, id, {
        ...complete,
        content: [{ type: 'text', text: structured ? JSON.stringify({ results }) : resultText(results) }],
        ...(structured ? { structuredContent: { results } } : {}),
      });
    }
  }

  return rpcError(res, legacy ? 200 : 404, id, -32601, 'Method not found');
}

function handleA2a(req, res, message, search, url) {
  const { id, method, params } = message;
  const version = req.headers['a2a-version'] ?? url.searchParams.get('A2A-Version');
  if (id === undefined) return rpcError(res, 400, null, -32600, 'A2A request ID required');
  if (version !== a2aVersion) return rpcError(res, 400, id, -32009, 'Supported A2A version: 1.0');

  switch (method) {
    case 'SendMessage': {
      const input = params?.message;
      if (!isObject(input) || input.role !== 'ROLE_USER' || typeof input.messageId !== 'string' || !input.messageId ||
          !Array.isArray(input.parts) || input.parts.length === 0 ||
          (input.contextId !== undefined && typeof input.contextId !== 'string')) {
        return rpcError(res, 200, id, -32602, 'Provide a user message with a message ID and parts');
      }
      if (input.taskId) return rpcError(res, 200, id, -32001, 'Task not found');
      if (params.configuration?.taskPushNotificationConfig) {
        return rpcError(res, 200, id, -32003, 'Push notifications are unavailable');
      }
      if (input.parts.some((part) => !part || typeof part.text !== 'string' ||
          part.url !== undefined || part.raw !== undefined || part.data !== undefined ||
          (part.mediaType !== undefined && part.mediaType !== 'text/plain'))) {
        return rpcError(res, 200, id, -32005, 'Use text/plain for search messages');
      }

      const query = input.parts.map(({ text }) => text).join(' ').trim();
      if (!validQuery(query)) {
        return rpcError(res, 200, id, -32602, `Provide a nonempty query up to ${SEARCH_QUERY_MAX_LENGTH} characters`);
      }

      const modes = params.configuration?.acceptedOutputModes;
      if (modes !== undefined && (!Array.isArray(modes) || modes.some((mode) => typeof mode !== 'string'))) {
        return rpcError(res, 200, id, -32602, 'Accepted output modes must be an array of media types');
      }
      const plain = !modes?.length || modes.includes('text/plain');
      const structured = modes?.includes('application/json');
      if (!plain && !structured) {
        return rpcError(res, 200, id, -32005, 'Use text/plain or application/json for the search response');
      }

      const results = search(query);
      const parts = [];
      if (plain) parts.push({ text: resultText(results), mediaType: 'text/plain' });
      if (structured) parts.push({ data: { results }, mediaType: 'application/json' });
      return rpcResult(res, id, {
        message: { role: 'ROLE_AGENT', messageId: randomUUID(), contextId: input.contextId || randomUUID(), parts },
      });
    }
    case 'GetTask':
    case 'CancelTask':
      if (typeof params?.id !== 'string' || !params.id) {
        return rpcError(res, 200, id, -32602, 'Task ID required');
      }
      return rpcError(res, 200, id, -32001, 'Task not found');
    case 'ListTasks': {
      const pageSize = params?.pageSize ?? 50;
      if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100 || params?.pageToken) {
        return rpcError(res, 200, id, -32602, 'Invalid task pagination');
      }
      return rpcResult(res, id, { tasks: [], totalSize: 0, nextPageToken: '', pageSize });
    }
    case 'SendStreamingMessage':
    case 'SubscribeToTask':
      return rpcError(res, 200, id, -32004, 'Streaming is unavailable');
    case 'CreateTaskPushNotificationConfig':
    case 'GetTaskPushNotificationConfig':
    case 'ListTaskPushNotificationConfigs':
    case 'DeleteTaskPushNotificationConfig':
      return rpcError(res, 200, id, -32003, 'Push notifications are unavailable');
    case 'GetExtendedAgentCard':
      return rpcError(res, 200, id, -32004, 'Extended agent card is unavailable');
    default:
      return rpcError(res, 200, id, -32601, 'Method not found');
  }
}

export async function handleAgentProtocol(req, res, search) {
  const url = new URL(req.url, site);
  const card = cards.get(url.pathname);
  const mcp = url.pathname === '/mcp';
  if (!card && !mcp && url.pathname !== '/a2a') return false;

  if (card && (req.method === 'GET' || req.method === 'HEAD')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('ETag', card.etag);
    const validators = req.headers['if-none-match']?.split(',').map((value) => value.trim().replace(/^W\//, ''));
    if (validators?.includes('*') || validators?.includes(card.etag)) {
      res.writeHead(304).end();
    } else {
      res.writeHead(200, { 'Content-Type': card.type, 'Content-Length': Buffer.byteLength(card.body) });
      res.end(req.method === 'HEAD' ? undefined : card.body);
    }
    return true;
  }

  res.setHeader('Cache-Control', 'no-store');
  if (mcp && req.headers.origin !== undefined && req.headers.origin !== site) {
    res.writeHead(403).end();
    return true;
  }
  if (card || req.method !== 'POST') {
    res.writeHead(405, { Allow: card ? 'GET, HEAD' : 'POST' }).end();
    return true;
  }
  if (req.headers['content-type']?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
    rpcError(res, 415, null, -32600, 'Content-Type must be application/json');
    return true;
  }

  let size = 0;
  const chunks = [];
  try {
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > maxBodyBytes) {
        req.resume();
        rpcError(res, 413, null, -32600, 'Request body is too large');
        return true;
      }
      chunks.push(chunk);
    }
  } catch {
    if (!res.destroyed) rpcError(res, 400, null, -32600, 'Incomplete request body');
    return true;
  }

  let message;
  try {
    message = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
  } catch {
    rpcError(res, 400, null, -32700, 'Invalid JSON payload');
    return true;
  }
  const id = validId(message?.id) ? message.id : null;
  if (!isObject(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string' ||
      (id === null && message.id !== undefined) || (message.params !== undefined && !isObject(message.params))) {
    rpcError(res, 400, id, -32600, 'Invalid JSON-RPC request');
    return true;
  }

  if (mcp) handleMcp(req, res, message, search);
  else handleA2a(req, res, message, search, url);
  return true;
}
