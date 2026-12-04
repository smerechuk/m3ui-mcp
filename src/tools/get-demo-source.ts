import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import { errorResult, text } from '../format.ts'
import { defineTool, findComponent, findValue, suggestComponents } from '../tool.ts'

const DOCS_REPO = 'm3ui-vue-docs'

export default defineTool({
  name: 'get_demo_source',
  title: 'Read the upstream demo page source',
  description:
    'Source of the official demo page for a component, composable or directive, read from the local working copy in .cache/ (created by `npm run fetch-sources`). The docs repository has no license: read it for reference only, never copy it into your project; write your own code from get_api. When the cache is missing returns the GitHub/m3ui.dev links and how to fetch it.',
  shape: {
    component: z.string().min(1).describe('Component, composable or directive name, e.g. "MDataTable", "useToast", "vRipple".'),
  },
  handler(args, ctx) {
    const c = findComponent(ctx.store, args.component)
    const v = c ? undefined : findValue(ctx.store, args.component)
    if (!c && !v) {
      return errorResult('not_found', `Not found: ${args.component}.`, suggestComponents(ctx.store, args.component, ctx))
    }
    const name = (c ?? v)!.name
    const page = c?.demo?.page ?? v?.demo?.page ?? null
    const github = c?.demo?.github ?? null
    const site = c?.demo?.site ?? v?.demo?.site ?? null
    const host = c?.demo?.host ?? null
    const sha = ctx.store.manifest()?.repositories?.[DOCS_REPO] ?? /blob\/([0-9a-f]{40})\//.exec(github ?? '')?.[1] ?? null
    if (!page) {
      return errorResult('not_found', `${name} has no demo page in the docs${site ? ` (see ${site})` : ''}.`)
    }
    const docsRoot = path.resolve(ctx.store.cacheDir, DOCS_REPO)
    const file = path.resolve(docsRoot, ...page.split('/'))
    if (file !== docsRoot && !file.startsWith(docsRoot + path.sep)) {
      return errorResult('invalid_input', `Demo page for ${name} points outside ${DOCS_REPO}. Rebuild the data and source cache.`)
    }
    if (!fs.existsSync(file)) {
      const links = [github, site].filter(Boolean).join(' · ')
      const message = `No local copy of ${DOCS_REPO} (${file}); read the demo online: ${links || 'https://m3ui.dev'}. A local copy needs a clone of m3ui-mcp with \`npm run fetch-sources\`, or M3UI_MCP_CACHE pointing at a directory that holds ${DOCS_REPO}.`
      return errorResult('cache_missing', message)
    }
    const resolvedDocsRoot = fs.realpathSync(docsRoot)
    const resolvedFile = fs.realpathSync(file)
    if (!resolvedFile.startsWith(resolvedDocsRoot + path.sep)) {
      return errorResult('invalid_input', `Demo page for ${name} resolves outside ${DOCS_REPO}. Rebuild the source cache.`)
    }
    const source = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
    const notice = `Upstream demo page, ${DOCS_REPO}@${sha ? sha.slice(0, 7) : '?'}:${page}${host ? ` (hosted on ${host}'s page)` : ''}. No license: for reading only, do not copy it into the repository.`
    return text(`# Demo: ${name}\n${notice}\n${github ? `GitHub: ${github}\n` : ''}\n\`\`\`vue\n${source.trimEnd()}\n\`\`\``)
  },
})
