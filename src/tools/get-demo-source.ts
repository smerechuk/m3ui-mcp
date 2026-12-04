import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import { callString, commonShape, errorResult, formatOf, jsonResult, limitOf, text } from '../format.ts'
import { defineTool, findComponent, findValue, suggestComponents } from '../tool.ts'

const DOCS_REPO = 'm3ui-vue-docs'

export default defineTool({
  name: 'get_demo_source',
  title: 'Read the upstream demo page source',
  description:
    'Source of the official demo page for a component, composable or directive, read from the local working copy in .cache/ (created by `npm run fetch-sources`). The docs repository has no license: read it for reference only, never copy it into your project; write your own code from get_api. When the cache is missing returns the GitHub/m3ui.dev links and how to fetch it. Long pages are paged with `offset`.',
  shape: {
    component: z.string().min(1).describe('Component, composable or directive name, e.g. "MDataTable", "useToast", "vRipple".'),
    offset: z.number().int().min(0).optional().describe('Character offset for paging long pages (from the previous response).'),
    ...commonShape,
  },
  handler(args, ctx) {
    const format = formatOf(args)
    const max = limitOf(args)
    const c = findComponent(ctx.store, args.component)
    const v = c ? undefined : findValue(ctx.store, args.component)
    if (!c && !v) {
      return errorResult(format, 'not_found', `Not found: ${args.component}.`, suggestComponents(ctx.store, args.component, ctx))
    }
    const name = (c ?? v)!.name
    const page = c?.demo?.page ?? v?.demo?.page ?? null
    const github = c?.demo?.github ?? null
    const site = c?.demo?.site ?? v?.demo?.site ?? null
    const host = c?.demo?.host ?? null
    const sha = ctx.store.manifest()?.repositories?.[DOCS_REPO] ?? /blob\/([0-9a-f]{40})\//.exec(github ?? '')?.[1] ?? null
    if (!page) {
      return errorResult(format, 'not_found', `${name} has no demo page in the docs${site ? ` (see ${site})` : ''}.`)
    }
    const docsRoot = path.resolve(ctx.store.cacheDir, DOCS_REPO)
    const file = path.resolve(docsRoot, ...page.split('/'))
    if (file !== docsRoot && !file.startsWith(docsRoot + path.sep)) {
      return errorResult(format, 'invalid_input', `Demo page for ${name} points outside ${DOCS_REPO}. Rebuild the data and source cache.`)
    }
    if (!fs.existsSync(file)) {
      const links = [github, site].filter(Boolean).join(' · ')
      const message = `Local copy of ${DOCS_REPO} is missing (${file}). Run \`npm run fetch-sources\` in the m3ui-mcp directory, then call again. Online: ${links || 'https://m3ui.dev'}`
      if (format === 'json') {
        return text(JSON.stringify({ ok: false, error: { code: 'cache_missing', message, suggestions: [] }, links: { github, site, page } }, null, 1), true)
      }
      return text(message, true)
    }
    const resolvedDocsRoot = fs.realpathSync(docsRoot)
    const resolvedFile = fs.realpathSync(file)
    if (!resolvedFile.startsWith(resolvedDocsRoot + path.sep)) {
      return errorResult(format, 'invalid_input', `Demo page for ${name} resolves outside ${DOCS_REPO}. Rebuild the source cache.`)
    }
    const source = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
    const offset = Math.min(args.offset ?? 0, source.length)
    const notice = `Upstream demo page, ${DOCS_REPO}@${sha ? sha.slice(0, 7) : '?'}:${page}${host ? ` (hosted on ${host}'s page)` : ''}. No license: for reading only, do not copy it into the repository.`
    // Measures the finished response (JSON escaping and links included) and returns the longest page that fits
    const render = (len: number) => {
      let chunk = source.slice(offset, offset + len)
      if (offset + len < source.length) {
        const nl = chunk.lastIndexOf('\n')
        if (nl > len * 0.5) chunk = chunk.slice(0, nl + 1)
      }
      const end = offset + chunk.length
      const nextArgs = { name, sections: ['demo-source'], offset: end, ...(format === 'json' ? { format } : {}), ...(args.maxChars ? { maxChars: args.maxChars } : {}) }
      const next = end < source.length ? { tool: 'get_api', args: nextArgs } : null
      if (format === 'json') {
        return jsonResult('demo-source', { name, page, sha, github, site, offset, length: source.length, source: chunk, notice }, next ? { omitted: [`source[${end}..${source.length}]`], next } : null)
      }
      let out = `# Demo: ${name}\n${notice}\n${github ? `GitHub: ${github}\n` : ''}\n\`\`\`vue\n${chunk.trimEnd()}\n\`\`\``
      if (next) out += `\n\n---\nTruncated (${source.length - end} more chars). Next: ${callString(next)}`
      return text(out)
    }
    const fits = (len: number) => render(len).content[0]!.text.length <= max
    let lo = 0
    let hi = source.length - offset
    if (fits(hi)) return render(hi)
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2)
      if (fits(mid)) lo = mid
      else hi = mid - 1
    }
    if (lo === 0) return errorResult(format, 'too_large', `The demo page header for ${name} does not fit within maxChars=${max}. Raise maxChars.`)
    return render(lo)
  },
})
