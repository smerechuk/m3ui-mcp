// Registry of the public MCP tools (order = order in tools/list: from search to code validation). The other modules in
// this directory are internal tools that these eight delegate to.
import checkTemplate from './check-template.ts'
import { getApi, getExample, getGuideline, getRecipe, getSetup, search, tokens } from './public.ts'
import type { ToolDefinition } from '../tool.ts'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyTool = ToolDefinition<any>

export const allTools: AnyTool[] = [search, getApi, getGuideline, getRecipe, getExample, tokens, getSetup, checkTemplate]
