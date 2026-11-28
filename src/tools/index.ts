// Rejestr wszystkich narzędzi MCP (kolejność = kolejność w tools/list: od wyszukiwania do sprawdzania kodu).
import checkTemplate from './check-template.ts'
import findToken from './find-token.ts'
import { getExample, listExamples } from './examples.ts'
import getComponent from './get-component.ts'
import getComposable from './get-composable.ts'
import getDemoSource from './get-demo-source.ts'
import getDirective from './get-directive.ts'
import getGuideline from './get-guideline.ts'
import getLocaleKeys from './get-locale-keys.ts'
import getSetup from './get-setup.ts'
import getTokens from './get-tokens.ts'
import getType from './get-type.ts'
import listComponents from './list-components.ts'
import listComposables from './list-composables.ts'
import listGuidelines from './list-guidelines.ts'
import { getRecipe, listRecipes } from './recipes.ts'
import searchIcons from './search-icons.ts'
import search from './search.ts'
import type { ToolDefinition } from '../tool.ts'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyTool = ToolDefinition<any>

export const allTools: AnyTool[] = [
  search,
  listComponents,
  getComponent,
  listComposables,
  getComposable,
  getDirective,
  getType,
  getTokens,
  findToken,
  listGuidelines,
  getGuideline,
  listRecipes,
  getRecipe,
  listExamples,
  getExample,
  getDemoSource,
  searchIcons,
  getSetup,
  getLocaleKeys,
  checkTemplate,
]
