import type { Suggestion } from '@kit/react/suggestion-menu'
import {
  Bookmark,
  FileText,
  GitPullRequest,
  MessageSquare,
  ListTree,
  Languages,
  ClipboardList,
  ScanText,
  FileOutput,
  BookOpen,
  PenLine,
  Accessibility,
  Palette,
  ChartColumn,
  Boxes,
} from 'lucide'

function context(group: string, icon: Suggestion['icon'], color: string, entries: string[][]): Suggestion[] {
  return entries.map(([value, title, detail]) => ({
    trigger: '@',
    id: value,
    value,
    label: value + '  ' + title,
    detail,
    group,
    icon,
    color,
  }))
}
function action(trigger: string, group: string, icon: Suggestion['icon'], id: string, detail: string) {
  return { id, value: trigger + id, label: trigger + id, detail, trigger, group, icon }
}
const command = (icon: Suggestion['icon'], id: string, detail: string) =>
  action('/', 'Commands', icon, id, detail)
const skill = (icon: Suggestion['icon'], id: string, detail: string) =>
  action('$', 'Skills', icon, id, detail)
export const suggestions: Suggestion[] = [
  ...context('Issues', Bookmark, 'light-dark(#8941b8,#d49afb)', [
    ['MAP-24', 'Add a city filter', 'Atlas'],
    ['MAP-38', 'Remember saved places', 'Atlas'],
    ['WEB-16', 'Improve keyboard navigation', 'Orchard'],
  ]),
  ...context('Pull requests', GitPullRequest, 'light-dark(#087657,#51d5ab)', [
    ['#42', 'Group photos by location', 'Atlas'],
    ['#57', 'Add a weekly summary', 'Orchard'],
    ['#63', 'Update the welcome screen', 'Harbor'],
  ]),
  ...context('Documents', FileText, 'light-dark(#2064ab,#8bbcfa)', [
    ['Brief', 'Spring launch', 'Planning'],
    ['Roadmap', 'Summer milestones', 'Planning'],
  ]),
  ...context('Threads', MessageSquare, 'light-dark(#ac4d18,#ffa978)', [
    ['Onboarding', 'First visit checklist', 'Design'],
    ['Feedback', 'Usability notes', 'Research'],
  ]),
  command(ListTree, 'outline', 'Turn an idea into a plan'),
  command(ClipboardList, 'recap', 'List the key decisions'),
  command(Languages, 'translate', 'Translate a passage'),
  command(ScanText, 'extract', 'Find dates and action items'),
  command(FileOutput, 'export', 'Prepare a Markdown file'),
  command(BookOpen, 'explain', 'Explain a concept with examples'),
  skill(PenLine, 'proofread', 'Check wording and punctuation'),
  skill(Accessibility, 'accessibility', 'Review a page for accessibility'),
  skill(Palette, 'color-palette', 'Build a palette from a photo'),
  skill(ChartColumn, 'charts', 'Visualize a dataset'),
  skill(Boxes, 'prototyping', 'Sketch an interactive flow'),
]
