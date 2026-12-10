import type { ReactNode } from 'react'
import {
  Bank, Blueprint, Brain, Briefcase, Bug, Calculator, ChartLineUp, ChatsCircle, ClockCountdown, Cloud, Coins, Cpu, Cube, Database, Desktop, FileText,
  FirstAidKit, GearSix, Handshake, HardDrives, House, Keyboard, Lightbulb, LinkSimple, Lock, Megaphone, NotePencil, Notebook, PenNib, Scales,
  Scroll, ShareNetwork, ShieldCheck, Storefront, Target, Terminal, TreeStructure, Umbrella, UsersThree, Cards, PiggyBank, type Icon,
} from '@phosphor-icons/react'

// Course thumbnails drawn in code: the course's own tool or topic, a scene that matches it, a short wordmark
// and the level. No stock or generated photos, so there is nothing misspelled or off-topic on a card.

type Scene = (a: string) => ReactNode
const W = '#fff'
const panel = (children: ReactNode) => (
  <g>
    <rect x="152" y="26" width="196" height="140" rx="10" fill={W} />
    <rect x="152" y="26" width="196" height="20" rx="10" fill="#e6ebf2" />
    <rect x="152" y="38" width="196" height="8" fill="#e6ebf2" />
    {[164, 174, 184].map((x) => <circle key={x} cx={x} cy="36" r="3" fill="#aeb9c8" />)}
    {children}
  </g>
)
const line = (x: number, y: number, w: number, c = '#c9d2de', h = 5) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={h / 2} fill={c} />

const SCENES: Record<string, Scene> = {
  sheet: (a) => panel(
    <g>
      {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={162 + c * 34} y={54 + r * 20} width="33" height="19" fill={r === 0 ? a : c === 3 && r < 4 ? `${a}33` : '#f3f6fa'} />))}
      {[1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => line(167 + c * 34, 61 + r * 20, [20, 14, 18, 11][(r + c) % 4])))}
      {[26, 18, 30, 22].map((h, i) => <rect key={i} x={268 + i * 14} y={148 - h} width="9" height={h} rx="2" fill={i === 2 ? a : `${a}88`} />)}
    </g>,
  ),
  pivot: (a) => panel(
    <g>
      <rect x="162" y="54" width="52" height="104" rx="4" fill="#f3f6fa" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x="168" y={62 + i * 18} width="8" height="8" rx="2" fill={i % 2 ? '#c9d2de' : a} />{line(181, 63 + i * 18, 26)}</g>)}
      {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={222 + c * 40} y={54 + r * 26} width="37" height="23" rx="3" fill={r === 0 || c === 0 ? `${a}${r === 0 ? '' : '44'}` : '#f3f6fa'} />))}
    </g>,
  ),
  dashboard: (a) => panel(
    <g>
      {[162, 224, 286].map((x, i) => <g key={x}><rect x={x} y="54" width="54" height="24" rx="4" fill={i === 0 ? a : '#f3f6fa'} />{line(x + 7, 63, 28, i === 0 ? W : '#aeb9c8', 6)}</g>)}
      {[30, 46, 24, 56, 40].map((h, i) => <rect key={i} x={164 + i * 19} y={156 - h} width="13" height={h} rx="3" fill={i === 3 ? a : `${a}77`} />)}
      <circle cx="306" cy="124" r="25" fill="none" stroke="#e6ebf2" strokeWidth="13" />
      <circle cx="306" cy="124" r="25" fill="none" stroke={a} strokeWidth="13" strokeDasharray="98 160" transform="rotate(-90 306 124)" />
    </g>,
  ),
  viz: (a) => panel(
    <g>
      {[[178, 130, 9], [204, 110, 14], [232, 122, 7], [256, 88, 18], [290, 98, 10], [318, 70, 13]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={r > 12 ? a : `${a}66`} />)}
      <path d="M164 148C200 140 220 120 250 112S310 84 338 60" fill="none" stroke={a} strokeWidth="3" strokeLinecap="round" />
      <path d="M164 154H338" stroke="#c9d2de" strokeWidth="2" />
    </g>,
  ),
  slides: (a) => panel(
    <g>
      {[0, 1, 2].map((i) => <rect key={i} x="160" y={54 + i * 36} width="36" height="28" rx="3" fill={i === 1 ? a : '#e6ebf2'} />)}
      <rect x="206" y="54" width="132" height="100" rx="4" fill={`${a}22`} />
      <rect x="218" y="68" width="70" height="10" rx="5" fill={a} />{line(218, 88, 50)}{line(218, 100, 40)}
      <circle cx="308" cy="116" r="20" fill={`${a}55`} /><path d="M308 116V96A20 20 0 0 1 328 116Z" fill={a} />
    </g>,
  ),
  doc: (a) => (
    <g>
      <rect x="196" y="18" width="116" height="150" rx="8" fill="#ffffff66" transform="rotate(6 254 92)" />
      <rect x="188" y="18" width="120" height="152" rx="8" fill={W} />
      <rect x="204" y="36" width="58" height="10" rx="5" fill={a} />
      {[60, 72, 84, 104, 116, 128, 140].map((y, i) => line(204, y, [88, 80, 60, 88, 72, 84, 40][i]))}
    </g>
  ),
  mail: (a) => panel(
    <g>
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x="162" y={54 + i * 27} width="176" height="23" rx="5" fill={i === 0 ? `${a}22` : '#f3f6fa'} /><circle cx="176" cy={65.5 + i * 27} r="7" fill={i === 0 ? a : '#c9d2de'} />{line(190, 60 + i * 27, 60, i === 0 ? a : '#aeb9c8')}{line(190, 69 + i * 27, 110)}</g>)}
    </g>,
  ),
  gantt: (a) => panel(
    <g>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${206 + i * 32} 52V158`} stroke="#e6ebf2" strokeWidth="1.5" />)}
      {[[0, 60], [34, 52], [56, 70], [92, 40]].map(([x, w], i) => <g key={i}>{line(162, 62 + i * 25, 32)}<rect x={206 + x} y={57 + i * 25} width={w} height="14" rx="7" fill={i === 2 ? a : `${a}77`} /></g>)}
    </g>,
  ),
  flow: (a) => panel(
    <g fill="none" stroke="#8796aa" strokeWidth="2">
      <path d="M250 78V94M250 94H196V108M250 94H304V108" />
      <rect x="222" y="54" width="56" height="24" rx="12" fill={a} stroke="none" />
      <path d="M196 106l26 17-26 17-26-17z" fill={`${a}44`} stroke={a} />
      <rect x="276" y="108" width="56" height="30" rx="5" fill="#f3f6fa" stroke={a} />
    </g>,
  ),
  db: (a) => (
    <g>
      <g fill={W}><ellipse cx="210" cy="54" rx="46" ry="16" /><path d="M164 54v76c0 9 20 16 46 16s46-7 46-16V54c0 9-20 16-46 16s-46-7-46-16z" opacity=".9" /></g>
      <path d="M164 80c0 9 20 16 46 16s46-7 46-16M164 106c0 9 20 16 46 16s46-7 46-16" fill="none" stroke={a} strokeWidth="3" />
      <rect x="236" y="84" width="112" height="76" rx="8" fill="#0d1a29" />
      <g fontFamily="ui-monospace,Menlo,monospace" fontSize="11"><text x="247" y="106" fill="#7cc4ff">SELECT</text><text x="294" y="106" fill={W}>name</text><text x="247" y="124" fill="#7cc4ff">FROM</text><text x="282" y="124" fill={W}>sales</text><text x="247" y="142" fill="#7cc4ff">WHERE</text><text x="289" y="142" fill="#ffd479">year</text></g>
    </g>
  ),
  nodes: (a) => (
    <g>
      <path d="M190 96H232M280 70L310 52M280 96H318M280 122L310 142" stroke={W} strokeWidth="3" strokeDasharray="5 5" opacity=".8" />
      <path d="M232 124a24 24 0 0 1-3-47.800 31 31 0 0 1 58-8 23 23 0 0 1 10 45 18 18 0 0 1-11 10.800z" fill={W} />
      <path d="M262 110V88m-9 9 9-9 9 9" stroke={a} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[[176, 96], [322, 46], [332, 96], [322, 148]].map(([x, y]) => <g key={`${x}${y}`}><rect x={x - 15} y={y - 15} width="30" height="30" rx="8" fill="#ffffff38" stroke={W} strokeWidth="2" /><circle cx={x} cy={y} r="5" fill={W} /></g>)}
    </g>
  ),
  pipeline: (a) => (
    <g>
      <path d="M176 94H336" stroke={W} strokeWidth="4" opacity=".6" />
      {[176, 228, 280, 332].map((x, i) => <g key={x}><circle cx={x} cy="94" r="21" fill={i === 2 ? W : '#ffffff30'} stroke={W} strokeWidth="3" /><circle cx={x} cy="94" r="7" fill={i === 2 ? a : W} /></g>)}
      <path d="M228 73V44H280V73M228 115V144H332V115" fill="none" stroke={W} strokeWidth="3" strokeDasharray="5 5" opacity=".75" />
    </g>
  ),
  neural: () => (
    <g>
      {[50, 94, 138].flatMap((y1) => [36, 72, 116, 152].map((y2) => <path key={`${y1}${y2}`} d={`M186 ${y1}L256 ${y2}L326 94`} stroke={W} strokeWidth="1.5" fill="none" opacity=".45" />))}
      {[50, 94, 138].map((y) => <circle key={y} cx="186" cy={y} r="12" fill={W} />)}
      {[36, 72, 116, 152].map((y) => <circle key={y} cx="256" cy={y} r="10" fill="#ffffff70" stroke={W} strokeWidth="2" />)}
      <circle cx="326" cy="94" r="17" fill={W} />
    </g>
  ),
  candles: (a) => panel(
    <g>
      {[[178, 110, 30, 0], [202, 92, 36, 1], [226, 104, 24, 0], [250, 78, 40, 1], [274, 86, 24, 0], [298, 62, 42, 1], [322, 58, 30, 1]].map(([x, y, h, up]) => <g key={x}><path d={`M${x} ${y - 9}V${y + h + 9}`} stroke={up ? a : '#c98b8b'} strokeWidth="2" /><rect x={x - 6} y={y} width="12" height={h} rx="2" fill={up ? a : '#e3b3b3'} /></g>)}
    </g>,
  ),
  ledger: (a) => panel(
    <g>
      {[0, 1, 2, 3, 4].map((i) => <g key={i}>{line(164, 60 + i * 20, 70)}{line(264, 60 + i * 20, 28, i % 2 ? '#c9d2de' : a)}{line(308, 60 + i * 20, 26)}<path d={`M162 ${73 + i * 20}H338`} stroke="#e6ebf2" strokeWidth="1.5" /></g>)}
      <path d="M250 52V158M300 52V158" stroke="#e6ebf2" strokeWidth="1.5" />
    </g>,
  ),
}

/** A code window with a snippet in the course's own language. */
const code = (file: string, lines: [string, string][]): Scene => () => (
  <g>
    <rect x="146" y="24" width="204" height="142" rx="10" fill="#0d1a29" />
    {[160, 170, 180].map((x, i) => <circle key={x} cx={x} cy="38" r="3.500" fill={['#ff6b60', '#ffc04d', '#4fd08a'][i]} />)}
    <text x="336" y="42" textAnchor="end" fontSize="9" fill="#8fa3bd" fontFamily="ui-monospace,Menlo,monospace">{file}</text>
    <g fontFamily="ui-monospace,Menlo,monospace" fontSize="11.500">
      {lines.map(([t, c], i) => <text key={i} x="160" y={64 + i * 18} fill={c} xmlSpace="preserve">{t}</text>)}
    </g>
  </g>
)
const B = '#7cc4ff', G = '#8fe3b0', Y = '#ffd479', T = '#e8eef6', M = '#8fa3bd'

type Art = { word: string; bg: [string, string]; scene?: Scene; icon?: Icon }
// v: a scene name, a scene function, or a Phosphor icon (icons are objects, scenes are functions).
const A = (word: string, bg: string, bg2: string, v: string | Scene | Icon): Art =>
  typeof v === 'string' ? { word, bg: [bg, bg2], scene: SCENES[v] } : typeof v === 'function' ? { word, bg: [bg, bg2], scene: v as Scene } : { word, bg: [bg, bg2], icon: v as Icon }

const RULES: [RegExp, () => Art][] = [
  // Microsoft Office and Excel
  [/vba/, () => A('Excel VBA', '#0f6b46', '#0a4a38', code('Module1.bas', [['Sub CleanData()', B], ['  For Each r In rows', T], ["    ' tidy each row", M], ['    r.Trim', G], ['  Next r', T], ['End Sub', B]]))],
  [/pivot/, () => A('PivotTables', '#157a52', '#0b4f3c', 'pivot')],
  [/list-management/, () => A('Excel lists', '#1a7f6b', '#0c4d4a', 'sheet')],
  [/spreadsheet-analysis/, () => A('Excel analysis', '#0e7560', '#0a4c4a', 'dashboard')],
  [/analysis-with-ms-excel/, () => A('Excel for data', '#12806b', '#0a4f52', 'dashboard')],
  [/excel.*drills/, () => A('Excel drills', '#0f7050', '#0b4a3a', 'pivot')],
  [/excel/, () => A('Excel', '#147a4a', '#0a4f3a', 'sheet')],
  [/power-bi/, () => A('Power BI', '#8a5a00', '#5c3a06', 'dashboard')],
  [/tableau/, () => A('Tableau', '#0f5d8c', '#1c3a6e', 'viz')],
  [/powerpoint/, () => A('PowerPoint', '#b3401f', '#7d2a1c', 'slides')],
  [/word/, () => A('Word', '#1f5fae', '#163f7c', 'doc')],
  [/outlook/, () => A('Outlook', '#0f6cb0', '#123f80', 'mail')],
  [/onenote/, () => A('OneNote', '#6f3a96', '#482569', Notebook)],
  [/microsoft-project/, () => A('Project', '#22703f', '#124a35', 'gantt')],
  [/visio/, () => A('Visio', '#34519c', '#22336d', 'flow')],
  [/access/, () => A('Access', '#8f2f3c', '#5f2030', 'db')],
  [/publisher/, () => A('Publisher', '#0d6f6a', '#0a484c', Cards)],
  [/teams/, () => A('Teams', '#4a4fa8', '#31347a', ChatsCircle)],
  [/sharepoint/, () => A('SharePoint', '#0b6a74', '#0a4656', ShareNetwork)],
  [/microsoft-business/, () => A('Microsoft 365', '#2a5caa', '#1b3a73', Briefcase)],
  // Data and AI
  [/statistics/, () => A('Statistics', '#4a3f9e', '#30296d', 'candles')],
  [/predictive|r-programming/, () => A('R', '#2464a8', '#1a4176', code('model.R', [['library(stats)', B], ['model <- lm(', T], ['  sales ~ price,', Y], ['  data = df)', T], ['predict(model)', G]]))],
  [/sql/, () => A('SQL', '#27527f', '#183656', 'db')],
  [/hadoop/, () => A('Hadoop', '#8a6212', '#5c4110', Database)],
  [/big-data/, () => A('Big Data', '#1d4fa0', '#16336d', Database)],
  [/aws-data-engineer/, () => A('AWS Data', '#b05a12', '#74390f', 'pipeline')],
  [/data-engineering/, () => A('Azure Data', '#1463b5', '#123f7f', 'pipeline')],
  [/data-platform-arch/, () => A('Data platforms', '#0e6a86', '#0f4560', TreeStructure)],
  [/data-platforms/, () => A('Data platforms', '#256a9c', '#1a4469', 'pipeline')],
  [/business-intelligence/, () => A('BI and analytics', '#7a5212', '#513710', 'dashboard')],
  [/data-science/, () => A('Data Science', '#5b3ba8', '#3b2772', 'viz')],
  [/ai-in-finance/, () => A('AI in Finance', '#1f4d7d', '#142f52', Brain)],
  [/artificial/, () => A('AI', '#5a34a4', '#392270', 'neural')],
  // Programming
  [/java-fullstack-with-devops/, () => A('Java and DevOps', '#9a4a1c', '#673114', 'pipeline')],
  [/java/, () => A('Java', '#a04b1b', '#6b3013', code('App.java', [['public class App {', B], ['  void start() {', T], ['    api.listen(8080);', G], ['  }', T], ['}', B]]))],
  [/data-structure.*python/, () => A('Data structures', '#2b5f9e', '#1c3f6b', TreeStructure)],
  [/data-structures?-with-c(plus|$)/, () => A(' Data structures', '#34568f', '#213862', TreeStructure)],
  [/python-for-analytics/, () => A('Python analytics', '#1e6396', '#14405f', code('report.py', [['import pandas as pd', B], ['df = pd.read_csv(f)', T], ['df.groupby("city")', G], ['  .sum()', G], ['  .plot()', Y]]))],
  [/qrangers/, () => A('Python for starters', '#2b78b8', '#1b4f80', code('hello.py', [['name = input()', T], ['for i in range(3):', B], ['  print("Hi", name)', G]]))],
  [/python.*full-stack|full-stack/, () => A('Python web', '#256a8f', '#184660', code('app.py', [['@app.get("/")', Y], ['def home():', B], ['  return page(', T], ['    "index.html")', G]]))],
  [/python/, () => A('Python', '#2a5f9a', '#1a3f69', code('main.py', [['def total(items):', B], ['  return sum(', T], ['    i.price', Y], ['    for i in items)', T], ['', T], ['print(total(cart))', G]]))],
  [/ruby/, () => A('Ruby on Rails', '#9c2438', '#661a2b', code('routes.rb', [['Rails.routes.draw do', B], ['  resources :posts', Y], ['  root "posts#index"', G], ['end', B]]))],
  [/fundamentals-of-cplusplus|c-plus/, () => A('C++', '#2f5597', '#1e3865', code('main.cpp', [['#include <vector>', M], ['int main() {', B], ['  std::vector<int> v;', T], ['  v.push_back(1);', G], ['}', B]]))],
  [/fundamentals-of-c\b/, () => A('C', '#3a5a7c', '#253b54', code('main.c', [['#include <stdio.h>', M], ['int main(void) {', B], ['  printf("Hello");', G], ['  return 0;', T], ['}', B]]))],
  [/web-dev/, () => A('Web developer', '#1b6f7f', '#114856', code('index.html', [['<main>', B], ['  <h1>Hello</h1>', T], ['  <button>Go</button>', G], ['</main>', B]]))],
  [/software-dev/, () => A('Software developer', '#374a92', '#243163', code('build.sh', [['$ git pull', T], ['$ npm test', T], ['12 passed', G], ['$ npm run deploy', T], ['done', G]]))],
  [/minecraft/, () => A('Coding with blocks', '#4b6b2a', '#304619', Cube)],
  [/principles-of-programming/, () => A('Programming basics', '#44558f', '#2c3861', 'flow')],
  [/campus/, () => A('Foundation course', '#2c4a86', '#1c305a', code('lesson.txt', [['1  variables', T], ['2  loops', T], ['3  functions', G], ['4  projects', Y]]))],
  // Cloud and IT
  [/devops/, () => A('DevOps', '#0d6b70', '#0a454d', 'pipeline')],
  [/kubernetes/, () => A('Kubernetes', '#2a56b5', '#1b387a', GearSix)],
  [/az-900/, () => A('Azure', '#0a6cc0', '#0c4585', 'nodes')],
  [/solutions-architect/, () => A('AWS Architect', '#a8560f', '#6e370e', Blueprint)],
  [/networking-and-security/, () => A('AWS networks', '#9a4f1a', '#643211', ShareNetwork)],
  [/aws-database/, () => A('AWS databases', '#8f5712', '#5f3a0e', 'db')],
  [/aws/, () => A('AWS', '#b0600c', '#733d0b', 'nodes')],
  [/linux/, () => A('Linux', '#3b4252', '#252a36', code('terminal', [['$ whoami', T], ['admin', G], ['$ systemctl status', T], ['active (running)', G], ['$ _', Y]]))],
  [/vmware|v-server|virtual/, () => A('Virtual servers', '#4a6274', '#2f414e', HardDrives)],
  [/system-install/, () => A('System setup', '#49586e', '#2f3949', GearSix)],
  [/storages/, () => A('Cloud storage', '#127a94', '#0c4e63', 'nodes')],
  [/cloud-security|systems-security-and-cloud/, () => A('Cloud security', '#3d3d86', '#27275a', Lock)],
  [/cloud-admin/, () => A('Cloud admin', '#0f5f8f', '#0c3f61', Terminal)],
  [/cloud/, () => A('Cloud', '#1574a8', '#0f4a70', Cloud)],
  // Security
  [/ethical-hacker|ceh/, () => A('Ethical hacking', '#7a2745', '#4d1a2f', Bug)],
  [/comptia/, () => A('Security+', '#97302f', '#621f22', ShieldCheck)],
  [/security-analyst/, () => A('Security analyst', '#4c2f78', '#301d4e', Target)],
  [/security|cissp/, () => A(' Cyber security', '#4a3470', '#2e2049', ShieldCheck)],
  [/blockchain/, () => A('Blockchain', '#6b4f26', '#453318', LinkSimple)],
  // Finance
  [/mortgage|lending-and/, () => A('Lending', '#21508a', '#14335b', House)],
  [/estate|legal/, () => A('Tax and estate', '#1b4667', '#112d44', Scroll)],
  [/insurance/, () => A('Insurance', '#175a74', '#0f3a4c', Umbrella)],
  [/retirement/, () => A('Retirement', '#2a5f5a', '#1a3e3b', PiggyBank)],
  [/mutual-fund|investment-fund/, () => A('Funds', '#1f5f7c', '#143f54', 'dashboard')],
  [/securities/, () => A('Securities', '#163f6e', '#0c2747', 'candles')],
  [/portfolio/, () => A('Portfolios', '#23507f', '#153253', 'candles')],
  [/financial-planning|wealth|personal-financial/, () => A('Planning', '#1a4a72', '#102f4b', ChartLineUp)],
  [/compliance/, () => A('Compliance', '#2f4a66', '#1c2f43', Scales)],
  [/banking/, () => A('Banking', '#17406c', '#0d2848', Bank)],
  // Accounting, sales, business
  [/quickbooks/, () => A('QuickBooks', '#24703a', '#164a2a', 'ledger')],
  [/sage/, () => A('Sage', '#1f6b3d', '#12452b', Calculator)],
  [/account/, () => A('Accounting', '#4d4182', '#312a56', 'ledger')],
  [/digital-marketing|online-strateg/, () => A('Digital marketing', '#a13a6b', '#6a2648', Megaphone)],
  [/marketing-plan|research/, () => A('Market planning', '#93444f', '#602c36', Target)],
  [/marketing|branding/, () => A('Marketing', '#a14545', '#692d31', Megaphone)],
  [/sales/, () => A('Sales', '#8f4a27', '#5d3019', ChartLineUp)],
  [/customer-rel/, () => A('Customers', '#7f4f2a', '#54341b', Handshake)],
  [/customer-service/, () => A('Customer service', '#2c6a72', '#1b454c', ChatsCircle)],
  [/business-law/, () => A('Business law', '#57472c', '#392e1c', Scales)],
  [/innovation/, () => A('Innovation', '#8a6a17', '#5a450f', Lightbulb)],
  [/time-management/, () => A('Time management', '#3a5f8a', '#253e5b', ClockCountdown)],
  [/writing/, () => A('Business writing', '#566032', '#383f20', NotePencil)],
  [/conflict/, () => A('Managing conflict', '#7a4b3a', '#503126', Handshake)],
  [/communication/, () => A('Communication', '#2f6670', '#1e434a', ChatsCircle)],
  [/leadership|organizational/, () => A('Leadership', '#3f4f8a', '#29335b', UsersThree)],
  [/business|administration/, () => A('Business', '#5b4c30', '#3b311f', Storefront)],
  [/3d/, () => A('3D animation', '#7a3580', '#4f2254', Cube)],
  [/design/, () => A('Design', '#7a3558', '#4f223a', PenNib)],
  [/medical/, () => A('Medical terms', '#0f6a62', '#0a4641', FirstAidKit)],
  [/typing/, () => A('Typing', '#4c5566', '#313744', Keyboard)],
  [/computer-basics/, () => A('Computer basics', '#2f5f8f', '#1e3f60', Desktop)],
  [/computer-fund/, () => A('Computer skills', '#2d6a86', '#1c465a', Cpu)],
]
const FALLBACK: Record<string, Icon> = { finance: Coins, business: Briefcase, 'professional-skills': ChatsCircle }

const ROMAN: Record<string, string> = { one: '1', two: '2', three: '3', four: '4', five: '5' }
const levelOf = (slug: string) => {
  const m = /level-(one|two|three|four|five|\d)/.exec(slug)?.[1]
  // Only what the course name states: a level number, or an introduction / fundamentals course.
  return m ? `Level ${ROMAN[m] ?? m}` : /^(introduction|intro)-/.test(slug) ? 'Introduction' : /^fundamentals-/.test(slug) ? 'Fundamentals' : /bootcamp/.test(slug) ? 'Bootcamp' : ''
}
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

export function courseArt(slug: string, subject: string): Art {
  const hit = RULES.find(([re]) => re.test(slug))
  return hit ? hit[1]() : A('', '#2f4a6d', '#1c2f48', FALLBACK[subject] ?? FileText)
}

export default function CourseArt({ slug, subject, label, badge, big = false }: { slug: string; subject: string; label?: string; badge?: string; big?: boolean }) {
  const art = courseArt(slug, subject)
  const h = hash(slug)
  const accent = art.bg[0]
  const IconC = art.icon
  const level = levelOf(slug)
  const shift = h % 3
  return (
    <div className="relative isolate size-full overflow-hidden text-white" style={{ background: `linear-gradient(${110 + (h % 5) * 14}deg, ${art.bg[0]}, ${art.bg[1]})` }} aria-hidden>
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 size-full">
        {/* One of three backdrops, so cards that share a topic still differ. */}
        {shift === 0 && <g fill="#fff" opacity=".09"><circle cx="262" cy="92" r="104" /><circle cx="262" cy="92" r="66" /></g>}
        {shift === 1 && <g stroke="#fff" opacity=".13" strokeWidth="16">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${140 + i * 48} 200L${240 + i * 48} -20`} />)}</g>}
        {shift === 2 && <g fill="#fff" opacity=".18">{Array.from({ length: 48 }, (_, i) => <circle key={i} cx={150 + (i % 8) * 24} cy={14 + Math.floor(i / 8) * 30} r="2.200" />)}</g>}
        {art.scene?.(accent)}
      </svg>
      {IconC && (
        <span className="absolute right-[7%] top-1/2 -z-10 flex aspect-square h-[62%] -translate-y-1/2 items-center justify-center rounded-[26%] bg-white shadow-[0_18px_40px_-18px_rgba(0,0,0,.55)]" style={{ transform: `translateY(-50%) rotate(${(h % 4) * 4 - 6}deg)` }}>
          <IconC weight="duotone" className="size-[58%]" style={{ color: accent }} />
        </span>
      )}
      <div className="absolute inset-y-0 left-0 w-[58%]" style={{ background: `linear-gradient(90deg, ${art.bg[0]} 46%, ${art.bg[0]}00)` }} />
      <div className={`absolute inset-y-0 left-0 flex w-[46%] flex-col justify-between ${big ? 'p-7' : 'p-4'}`}>
        <p className={`font-medium leading-tight text-white/90 ${big ? 'text-sm' : 'text-[12px]'}`}>{label}</p>
        <div>
          <p className={`font-semibold leading-[1.05] tracking-tight text-balance ${big ? 'text-3xl sm:text-4xl' : 'text-[1.35rem]'}`}>{art.word.trim()}</p>
          {level && <p className={`mt-1 font-medium text-white/90 ${big ? 'text-lg' : 'text-[13px]'}`}>{level}</p>}
        </div>
      </div>
      {badge && <span className="absolute right-3 top-3 rounded-full bg-[#c9a45c] px-2.5 py-1 text-[11px] font-semibold text-[#0c2340]">{badge}</span>}
    </div>
  )
}
