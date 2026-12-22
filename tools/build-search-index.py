#!/usr/bin/env python3
"""Builds /search-index.js, the list behind every search box on BIZ-OMICS.
Run from the top folder of the site:  python3 tools/build-search-index.py
It reads sitemap.xml for free pages, and the shop pages for paid resources."""
import re, html, json, os, collections
cl = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()
rd = lambda f: re.sub(r'base64,[A-Za-z0-9+/=]+', '', open(f, encoding='utf-8', errors='replace').read())
clip = lambda s, n: s if len(s) <= n else re.sub(r'\s+\S*$', '', s[:n]).rstrip(' ,;:—-') + '…'

SKIP = {'index.html', 'search.html', 'Rise_Drift_and_Reinvention.html', 'economics/Market_and_Price_Allocation_Game.html', 'economics/budget-2026.html'}
TITLE = {  # clearer names than the page's own title
 'economics/index.html':'Economics hub','business/index.html':'Business hub','foundations/index.html':'Foundations hub (KS3)',
 'economics/shop.html':'Economics shop','business/exam-boards.html':'Business shop: choose your exam board','tutoring.html':'Find a tutor',
 'economics/digital-textbook.html':'Economics textbooks: choose your board','economics/3d-learning.html':'Economics 3D Learning','business/3d-learning.html':'Business 3D Learning',
 'economics/economics-museum-3d.html':'Museum of Economic History 3D','economics/macro.html':'Macro diagram cards','economics/micro.html':'Micro diagram cards',
 'economics/adaptive-mcq/index.html':'Adaptive multiple choice: Economics','business/AQA_A-Level_Business_Exam_Technique.html':'Exam technique guide: AQA A-Level Business (7132)',
 'economics/diagrams.html':'Economics diagram cards','business/Business_Diagrams_Bank.html':'Business diagram bank','business/Business_Context.html':'Business in context',
 'business/Business_Key_Terms_Glossary_Bank.html':'Business key terms glossary (A-Level)','business/OCR_GCSE_Business_Glossary.html':'OCR GCSE Business key terms glossary','economics/Economics_Glossary.html':'Economics key terms glossary',
 'business/OCR_GCSE_Business_Crossword_Generator.html':'Crossword generator: OCR GCSE Business','business/paper1-technique-guide.html':'Paper 1 technique guide: AQA Business (7138)',
 'economics/Economics_Checklist.html':'Economics knowledge checklist','business/AQA_Business_Checklist.html':'Business knowledge checklist (AQA 7132)','business/AQA_Business_Checklist_New.html':'Business knowledge checklist (AQA 7138)',
 'economics/Revision_Planner_BizOmics__1_.html':'Economics revision planner','business/Revision_Planner_Business.html':'Business revision planner',
 'business/pit-stop-starters-ocr-gcse-business.html':'Pit Stop Starters: OCR GCSE Business','economics/pit-stop-starters.html':'Pit Stop Starters: Economics',
 'business/starter-bank-ocr-gcse-business.html':'Starter Bank: OCR GCSE Business','economics/starter-bank-economics.html':'Starter Bank: Economics',
 'economics/reading_listening.html':'Reading, listening and watching list','economics/budget-2026/budget-2026-decoded.html':'Budget 2026 Decoded',
 'business/aqa-gcse-textbook.html':'AQA GCSE Business textbook (8132)','business/edexcel-gcse-textbook.html':'Edexcel GCSE Business textbook (1BS0)','business/aqa-new-spec-textbook.html':'AQA A-Level Business textbook (7138)',
 'business/gcse-business-calculation-practice.html':'Calculation practice: AQA GCSE Business','business/edexcel-gcse-calculation-practice.html':'Calculation practice: Edexcel GCSE Business',
 'economics/bank-runs.html':'Bank Runs: Run the Bank','economics/UK_s_Productivity_Puzzle.html':'The UK productivity puzzle','business/3_2_2_Operations_management.html':'Operations management',
 'business/3_1_2_Forms_of_business.html':'Forms of business','business/3_3_4_Change.html':'Change, risk and uncertainty','business/smart-objectives-present.html':'SMART objectives: teacher slides','business/smart-objectives-booklet.html':'SMART objectives: student booklet',
}
DESC = {
 'business/analyse-6-mark-booklet.html':'Step-by-step practice for the 6-mark Analyse question, with worked answers.',
 'business/OCR_Be_the_Examiner_Text_1_Paper_1.html':'Mark real-style student answers and compare your marks with an examiner\'s.','business/OCR_Be_the_Examiner_Text_2_Paper_1.html':'Mark real-style student answers and compare your marks with an examiner\'s.','business/OCR_Be_the_Examiner_Text_3_Paper_1.html':'Mark real-style student answers and compare your marks with an examiner\'s.',
 'business/OCR_Be_the_Examiner_Paper1_Hub.html':'Learn to mark like an examiner, using three practice texts.',
 'economics/adaptive-mcq/index.html':'790 questions that adapt to your weakest topics.','economics/adaptive-mcq/macro-mcq.html':'450 macro questions that adapt to your weakest topics.','economics/adaptive-mcq/micro-mcq.html':'340 micro questions that adapt to your weakest topics.','business/business-y12-mcq.html':'Year 12 questions that adapt to your weakest topics.','business/business-y13-mcq.html':'Year 13 questions that adapt to your weakest topics.',
 'economics/Revision_Planner_BizOmics__1_.html':'Plan your revision sessions around your exam dates.','business/Revision_Planner_Business.html':'Plan your revision sessions around your exam dates.',
 'business/smart-objectives-present.html':'A ready-to-teach SMART objectives lesson for the board.','economics/phillips-machine-3d.html':'Pull the levers on a 3D model of the famous water-powered economy.',
 'economics/bank-runs.html':'See how a bank run spreads in 3D, then try to keep your own bank alive.',
 'business/aqa-business-key-terms.html':'431 terms in spec order, with technical and simple definitions, flashcards and tests.',
 'economics/Economics_Glossary.html':'Searchable definitions, flashcards, a Board Test and printable booklets.',
 'business/Business_Key_Terms_Glossary_Bank.html':'300+ key terms with technical and simple definitions, flashcards and worksheets.',
 'business/OCR_GCSE_Business_Glossary.html':'Every key term on the OCR GCSE (J204) course, with flashcards and a test generator.',
 'economics/Economics_Context.html':'Real-world examples linked to theory, ready to use in essays.','business/Business_Context.html':'231 real company examples across 11 sectors, linked to business theory.',
 'economics/visual-resources.html':'Picture starters and theory posters to print or put on the board.','economics/The_Traitors.html':'Trust, betrayal and Nash equilibrium through the TV game.',
 'business/JIT_Simulator.html':'Run a just-in-time factory and deal with what goes wrong.','business/Cash_Flow.html':'Cash, cash flow forecasts and how to fix a cash flow problem.',
 'business/Production_Types_and_Quality.html':'Job, batch and flow production, and how businesses manage quality.','business/Motivation_and_Recruitment.html':'Financial and non-financial motivation, and how businesses recruit.',
 'business/3_3_3_Strategy_for_Growth.html':'Organic and external growth, mergers, takeovers and franchising.','business/3_3_3_Global_and_Digital_Strategy.html':'How and why businesses expand abroad and go digital.',
 'economics/Economics_News.html':'This month\'s big economic stories, linked to A-Level theory.','business/business-news.html':'This month\'s big business stories, linked to A-Level topics.',
 'business/business_futures.html':'University support for Business: personal statements, degree types, reading and films.','business/Build_Your_Franchise_Empire.html':'Build a franchise business and make the big growth decisions.',
}
# topic words students type that may not appear on the page itself
KEY = {
 'economics/diagrams.html':'graphs supply demand ppf ad as elasticity market failure externalities monopoly perfect competition phillips curve j curve lorenz inflation unemployment',
 'economics/macro.html':'graphs ad as phillips curve ppf j curve inflation unemployment exchange rates','economics/micro.html':'graphs supply demand elasticity externalities monopoly oligopoly perfect competition costs revenue labour market',
 'business/Business_Diagrams_Bank.html':'models ansoff porter maslow herzberg boston matrix break even product life cycle lewin kotter handy',
 'economics/adaptive-mcq/index.html':'mcq quiz test questions multiple choice','economics/adaptive-mcq/macro-mcq.html':'mcq quiz test inflation unemployment growth fiscal monetary policy exchange rates trade',
 'economics/adaptive-mcq/micro-mcq.html':'mcq quiz test elasticity market failure monopoly labour market behavioural','business/business-y12-mcq.html':'mcq quiz test multiple choice year 12','business/business-y13-mcq.html':'mcq quiz test multiple choice year 13',
 'economics/two-minute-economics.html':'videos youtube watch balance of payments','business/business-bites.html':'videos youtube watch','business/business-bites-gcse.html':'videos youtube watch cash flow break even profit margins',
 'economics/economics-museum-3d.html':'history tulip mania great depression bretton woods imf','business/AQA_A-Level_Business_Exam_Technique.html':'past papers essay 25 mark 16 mark 9 mark structure evaluation',
 'business/paper1-technique-guide.html':'past papers 6 mark 9 mark 15 mark analyse assess evaluate','economics/shop.html':'buy price bundle','business/exam-boards.html':'buy price bundle','tutoring.html':'tuition tutor one to one private',
 'business/organisational-structures-3d.html':'span of control hierarchy chain of command delayering','economics/index.html':'economics home','business/index.html':'business home','foundations/index.html':'year 7 year 8 year 9 ks3 key stage 3',
 'economics/bank-runs.html':'northern rock financial crisis liquidity lender of last resort deposit','business/finance-desk.html':'sources of finance loan overdraft shares venture capital',
}
GEN = re.compile(r': an interactive (?:Business|Economics)[^.]*\.?$|^The 3D library|^The quiz uses|^Tick the units|^Creates sessions')

OCRG = re.compile(r'business/(Be_the|OCR_|Business_Growth|Cash_Flow|Enterprise_and|Influences_on|Labour_Leg|Legislation_and|Location_and|Market_Research\.|Marketing_Mix_and|Motivation_and|Ownership__|Production_Types|Profit__ARR|Role_of_HR|The_Finance_Function|The_interdep|Training_and)')
def level(u, t):
    if u.startswith('foundations/'): return ['KS3']
    if 'ib-econ' in u: return ['IB']
    if OCRG.search(u) or re.search(r'gcse', u + ' ' + t, re.I): return ['GCSE']
    if re.search(r'escape-room|escape-rooms|arcade|bingo|wordle|crossword|wordsearch|Franchise|JIT_Sim|Rise__|tutoring|3d-learning|new_coke|toys_r_us|vw_|magazine', u): return ['A-Level', 'GCSE']
    return ['A-Level']
def boards(u, t):
    x = u + ' ' + t
    if OCRG.search(u): return ['OCR']
    b = [n for n, r in (('AQA', r'aqa|^business/3_\d|gcse-business-3|\b7138|\b7132|smart-obj|paper1|lockdown|help-with|analyse-6|finance-desk|y1[23]-mcq'), ('Edexcel', r'edexcel'), ('OCR', r'\bocr|OCR_|ocr-'), ('IB', r'ib-econ')) if re.search(r, x, re.I)]
    return b
FORCE = [(r'(^|/)index\.html$(?<!adaptive-mcq/index.html)', 'Hub'), (r'escape-room\.html|wordle|crossword|wordsearch|bingo|PPP_Sim', 'Game'), (r'toys_r_us|new_coke|vw_diesel|Fiscal_Drag|Lorenz', 'Real world'),
 (r'^business/3_\d_\d_|gcse-business-3|edexcel-gcse-1|Critical_Path|smart-objectives-booklet', 'Notes'), (r'Be_the_Examiner', 'Exam skills'), (r'business/exam-boards|economics/shop\.html|tutoring', 'Shop'), (r'ad-as-suite|schools_of_thought', 'Notes')]
def kind(u, t):
    for r, k in FORCE:
        if re.search(r, u): return k
    if t.endswith(('study guide', 'GCSE notes')): return 'Notes'
    x = (u + ' ' + t).lower()
    for k, r in (('Hub', r'(^|/)index\.html$|/aqa\.html|-spec\.html|/edexcel\.html|(aqa|edexcel|ocr)-gcse\.html|3d-learning|arcade|economics_games|escape-rooms|be_the_examiner_paper1_hub'),
      ('Video', r'two-minute|business-bites'), ('University', r'oxbridge|futures|rankings|competitions|reading_listening'),
      ('Teaching', r'starter|visual-resources|present|triple-lock-lesson|investigation'),
      ('Game', r'game|bingo|wordle|crossword|wordsearch|word search|anagram|connections|higherlower|truefalse|whoami|traitors|escape|franchise|simulator|sim\b|3d|globe|bank-runs|matrix-builder|iphone|finance-desk|rise__|psr_|pizza|surge|tourists|cost_of_living|stock_market|tragedy|pick-winners|wins'),
      ('Exam skills', r'technique|examiner|chains-of|analyse-6|exam'),
      ('Practice', r'mcq|checklist|planner|glossary|key-terms|diagram|flashcard|calculation|macro\.html|micro\.html|help-with'),
      ('Real world', r'context|news|magazine|budget|new_coke|toys_r_us|vw_|crisis|black_wednesday|dot_com|banana|lost_decade|austerity|productivity')):
        if re.search(r, x): return k
    return 'Notes'

out = collections.OrderedDict()
def add(u, t, d, s, l, b, ty, p, k):
    out[u] = dict(t=t, d=clip(d, 125), u='/' + re.sub(r'(^|/)index\.html$', r'\1', u), s=s, l=l, b=b, y=ty, p=p, k=k)
def headings(t, n=420):
    body = re.sub(r'<script.*?</script>|<style.*?</style>|<!--.*?-->', '', t, flags=re.S)
    hs = [cl(x) for x in re.findall(r'<h[23][^>]*>(.*?)</h[23]>', body, re.S)]
    seen, r = set(), []
    for h in hs:
        if 2 < len(h) < 60 and h.lower() not in seen and not re.search(r'^(unit|get in touch|contents|sources|message sent)', h, re.I): seen.add(h.lower()); r.append(h)
    return ' '.join(r)[:n]
def name(u, t):
    if u in TITLE: return TITLE[u]
    b = os.path.basename(u)[:-5]
    m = re.match(r'3_(\d)_(\d)_(.*)', b)
    if m:
        w = m.group(3).replace('__', ', ').replace('_', ' ')
        w = re.sub(r'^(?:Marketing Management|Financial management|People management|Operations management|Strategy|Business and society)\s+(?:regarding|of the|of|with|and)?\s*(?=\w)', '', w) if not re.match(r'(Strategy (Selection|and|for|with)|Business and)', w) else w
        w = {'Place and Promotion':'Place and promotion','Price':'Pricing','Product':'Product and the product life cycle','Demand':'Demand and elasticity','Digital, International, and Ethics':'Digital, international and ethical marketing','Objectives':'Marketing objectives' if m.group(2)=='3' else 'People objectives','Finance':'Sources of finance and financial objectives','Forms of Stakeholders':'Stakeholders'}.get(w, w)
        return '%s: study guide' % (w[0].upper() + w[1:])
    if re.match(r'(OCR )?GCSE Business Studies -|Unit \d', t): return re.sub(r'\bAnd\b', 'and', b.replace('__', ', ').replace('_', ' ')) + ': OCR GCSE notes'
    t = re.sub(r'\s*\|\s*(Business Arcade|OCR GCSE Business)$', r' (\1)', t)
    t = t.replace(' | IB Economics', ' (IB)')
    t = re.sub(r'^[^\w“‘"\']+', '', t)
    if re.match(r'gcse-business-', b): t += ' (AQA GCSE)'
    if re.match(r'edexcel-gcse-\d', b): t += ' (Edexcel GCSE)'
    return t
for x in re.findall(r'<loc>https://biz-omics\.co\.uk/([^<]*)', open('sitemap.xml').read()):
    x = html.unescape(x); u = x if x and not x.endswith('/') else x + 'index.html'
    if u in SKIP: continue
    raw = rd(u); t0 = re.sub(r'\s*\|\s*BIZ-OMICS.*$', '', cl(re.search(r'<title>(.*?)</title>', raw, re.S).group(1)))
    d = re.search(r'<meta name="description" content="([^"]*)"', raw); d = html.unescape(d.group(1)) if d else ''
    t = name(u, t0); d = DESC.get(u, '' if GEN.search(d) else d)
    s = 'eco' if u.startswith('economics/') else 'bus' if u.startswith('business/') else 'ks3' if u.startswith('foundations/') else 'all'
    add(u, t, d, s, level(u, t0), boards(u, t0), kind(u, t), 0, (KEY.get(u, '') + ' ' + ('' if kind(u, t) in ('Hub', 'Shop') else headings(raw))).strip())
# paid: Economics shop
raw = rd('economics/shop.html')
for m in re.finditer(r'<div[^>]*class="shop-card"([^>]*)>(.*?)(?=<(?:div|a)[^>]*class="shop-card"|</main>)', raw, re.S):
    b = m.group(2); un = re.search(r"\],'https://biz-omics\.co\.uk/([^']+)'", b)
    if not un: continue
    g = lambda c: cl(re.search(r'class="' + c + r'"[^>]*>(.*?)</(?:div|p)>', b, re.S).group(1))
    f, t = un.group(1), g('shop-card-title'); k = re.search(r'data-keywords="([^"]*)"', m.group(1))
    ty = 'Game' if re.search(r'game|simulator|wars|bundle|monopoly|briefcase|suite|machine|nudge|calculator|visualiser', t + f, re.I) else 'Notes'
    add(f, t, g('shop-card-desc'), 'eco', ['A-Level'], [], ty, 1, html.unescape(k.group(1)) if k else ''); out[f]['u'] = '/economics/shop.html?find=' + re.sub(r'[^A-Za-z0-9]+', '+', t).strip('+')
# paid: Business boards
for h, bd, lab in (('aqa-new-spec', 'AQA', 'AQA new spec'), ('aqa-current-spec', 'AQA', 'AQA current spec'), ('edexcel', 'Edexcel', 'Edexcel')):
    raw = rd('business/%s.html' % h); res = dict(re.findall(r"'([\w-]+)'\s*:\s*\{\s*pw:\s*'[^']+',\s*file:\s*'([^']+)'", raw))
    for m in re.finditer(r'<div[^>]*class="resource-card[^"]*"[^>]*>(.*?)(?=<div[^>]*class="resource-card|<footer|</main>)', raw, re.S):
        b = m.group(1); pid = re.search(r"checkPW\('([\w-]+)'", b)
        if not pid or pid.group(1) not in res: continue
        g = lambda c: (lambda y: cl(y.group(1)) if y else '')(re.search(r'class="' + c + r'"[^>]*>(.*?)</(?:h3|p|div)>', b, re.S))
        f, t = 'business/' + res[pid.group(1)], g('resource-title'); f = f.replace('Marketing_Mix_Hub_Edexcel', 'Marketing_Mix_Hub'); url = '/business/%s.html?find=%s' % (h, re.sub(r"[^A-Za-z0-9]+", '+', t.replace("'", '')).strip('+') if "'" not in t else re.sub(r"[^A-Za-z0-9]+", '+', t.split("'")[0]).strip('+'))
        if "'" in t: url += '&item=' + re.sub(r'[^A-Za-z0-9]+', '+', t).strip('+')
        if f not in out:
            ty = 'Exam skills' if 'Assessment' in t else 'Teaching' if re.search(r'Starter', t) else 'Game' if re.search(r'game|simulator|wars|challenge|takeover|crisis|suite|calculator|journey', t, re.I) else 'Practice' if 'Hub' in t else 'Notes'
            add(f, t if 'Star' not in t else t + ': Business', g('resource-desc'), 'bus', ['A-Level'], [bd], ty, 1, g('resource-eyebrow')); out[f]['u'] = url; out[f]['a'] = [[lab, url]]
        else:
            e = out[f]; e['k'] += ' ' + g('resource-eyebrow'); e.setdefault('a', []).append([lab, url])
            if bd not in e['b']: e['b'].append(bd)
# paid: Economics textbooks and chapters
DT = rd('economics/digital-textbook.html')
books = [('aqa-alevel-macro-textbook.html', 'AQA A-Level Macro textbook', 'A-Level', 'AQA'), ('aqa-alevel-micro-textbook.html', 'AQA A-Level Micro textbook', 'A-Level', 'AQA'), ('ib-econ-unit3-index.html', 'IB Economics Unit 3 textbook: Macroeconomics', 'IB', 'IB'), ('ib-econ-unit4-index.html', 'IB Economics Unit 4 textbook: The Global Economy', 'IB', 'IB'),
 ('edexcel-theme1-markets-market-failure.html', 'Edexcel Theme 1 textbook: Markets and market failure', 'A-Level', 'Edexcel'), ('edexcel-theme2-uk-economy.html', 'Edexcel Theme 2 textbook: The UK economy', 'A-Level', 'Edexcel'), ('edexcel-theme3-business-labour-market.html', 'Edexcel Theme 3 textbook: Business behaviour and the labour market', 'A-Level', 'Edexcel'), ('edexcel-theme4-global-perspective.html', 'Edexcel Theme 4 textbook: A global perspective', 'A-Level', 'Edexcel'),
 ('ocr-component1-microeconomics.html', 'OCR Component 1 textbook: Microeconomics', 'A-Level', 'OCR'), ('ocr-component2-macroeconomics.html', 'OCR Component 2 textbook: Macroeconomics', 'A-Level', 'OCR')]
for f, t, l, b in books:
    raw = rd('economics/' + f); ch = [c for c in dict.fromkeys(re.findall(r"""['"]([a-z0-9-]+\.html)['"]""", raw)) if re.search(r'guide|aqa-micro-|ib-econ-(sl|hl|\d)', c)]
    add('economics/' + f, t, 'Full interactive textbook with worked examples and exam practice.', 'eco', [l], [b], 'Notes', 1, headings(raw, 1500))
    for c in ch:
        r = rd('economics/' + c); ct = re.sub(r'\s*\|\s*BIZ-OMICS.*$', '', cl(re.search(r'<title>(.*?)</title>', r, re.S).group(1)))
        ct = re.sub(r'^AQA Microeconomics — ', '', ct).replace(' | IB Economics', ' (IB)'); add('economics/' + c, ct, 'Chapter in the ' + t.split(':')[0] + '.', 'eco', [l], [b], 'Notes', 1, headings(r, 500))
L = sorted(out.values(), key=lambda e: (e['s'], e['y'], e['t'].lower()))
for e in L:
    if len(e.get('a', [])) < 2: e.pop('a', None)
with open('search-index.js', 'w', encoding='utf-8') as w:
    w.write('''/* BIZ-OMICS · SEARCH LIST. Every search box on the site reads this file.
   To add a resource by hand, copy a line and change it:
     t title · d short description · u address · s subject (eco, bus, ks3, all) · l levels · b exam boards
     y type (Notes, Practice, Game, Video, Real world, Exam skills, Teaching, University, Hub, Shop)
     p 0 = free, 1 = paid · k extra words people might search for
   Or rebuild the whole list with tools/build-search-index.py */
window.BIZ_INDEX=[\n''' + ',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in L) + '\n];\n')
c = collections.Counter((e['y'], 'paid' if e['p'] else 'free') for e in L)
print(len(L), 'entries', sum(e['p'] for e in L), 'paid', os.path.getsize('search-index.js') // 1024, 'KB'); print(dict(c))
