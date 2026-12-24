"""Word copy of every resume version, for job sites that ask for a .docx.

    python scripts/tailored-resumes.py

The text comes from lib/resume.ts, the same as the website and the PDFs
(`npm run resume:pdf`). The general one goes in the project folder, the others
in resumes/. Needs python-docx, and Microsoft Word to count the pages.
"""
import json
import pathlib
import subprocess

from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

ROOT = pathlib.Path(__file__).resolve().parent.parent

# Runs the two TypeScript files in Node and prints what they export
DUMP = r"""
const ts = require('typescript'), fs = require('fs')
const load = (file) => {
  const module = { exports: {} }
  const js = ts.transpile(fs.readFileSync(file, 'utf8'), { module: ts.ModuleKind.CommonJS })
  new Function('module', 'exports', js)(module, module.exports)
  return module.exports
}
process.stdout.write(JSON.stringify({ ...load('lib/resume.ts'), ...load('lib/site.ts') }))
"""


def load():
    done = subprocess.run(['node', '-e', DUMP], cwd=ROOT, capture_output=True, encoding='utf-8', check=True)
    return json.loads(done.stdout)


# One column, real headings, no tables, images or text boxes. Sizes match globals.css.
def build(data, version, path):
    person = data['person']
    doc = Document()
    page = doc.sections[0]
    page.page_width, page.page_height = Inches(8.5), Inches(11)
    page.top_margin = page.bottom_margin = Inches(0.5)
    page.left_margin = page.right_margin = Inches(0.7)

    def style(name, size, line, bold=False, before=0, after=0):
        s = doc.styles[name]
        s.font.name, s.font.size, s.font.bold = 'Arial', Pt(size), bold
        s.font.color.rgb = RGBColor(0, 0, 0)
        # Word's own letter spacing makes PDFs read "Full -Stack"
        for tag in ('w:spacing', 'w:kern'):
            for old in s.element.get_or_add_rPr().findall(qn(tag)):
                old.getparent().remove(old)
        fonts = s.element.get_or_add_rPr().get_or_add_rFonts()
        for key in [k for k in fonts.attrib if 'heme' in k]:
            del fonts.attrib[key]
        for key in ('w:ascii', 'w:hAnsi', 'w:eastAsia', 'w:cs'):
            fonts.set(qn(key), 'Arial')
        f = s.paragraph_format
        f.space_before, f.space_after, f.line_spacing = Pt(before), Pt(after), Pt(line)

    style('Normal', 10, 13)
    style('Title', 20, 24, True)
    style('Subtitle', 12, 16, after=3)
    style('Heading 1', 12, 15, True, before=9, after=3)
    style('Heading 2', 10, 13, True, before=6)
    style('List Bullet', 10, 13)
    doc.styles['Subtitle'].font.italic = False
    border = doc.styles['Title'].element.find('.//' + qn('w:pBdr'))
    if border is not None:
        border.getparent().remove(border)

    def link(par, text, url):
        h = OxmlElement('w:hyperlink')
        kind = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink'
        h.set(qn('r:id'), par.part.relate_to(url, kind, is_external=True))
        run, node = OxmlElement('w:r'), OxmlElement('w:t')
        if par.style.name == 'Heading 2':
            props, off = OxmlElement('w:rPr'), OxmlElement('w:b')
            off.set(qn('w:val'), '0')
            props.append(off)
            run.append(props)
        node.text = text
        run.append(node)
        h.append(run)
        par._p.append(h)

    def line(*parts):
        """Parts joined by bars; a (text, url) part becomes a link."""
        par = doc.add_paragraph()
        for i, part in enumerate(parts):
            if i:
                par.add_run(' | ')
            if isinstance(part, tuple):
                link(par, *part)
            else:
                par.add_run(part)

    def section(text):
        par = doc.add_heading(text, 1)
        box, rule = OxmlElement('w:pBdr'), OxmlElement('w:bottom')
        for key, value in (('val', 'single'), ('sz', '6'), ('space', '1'), ('color', '000000')):
            rule.set(qn('w:' + key), value)
        box.append(rule)
        par._p.get_or_add_pPr().insert_element_before(
            box, 'w:shd', 'w:tabs', 'w:suppressAutoHyphens', 'w:spacing', 'w:ind', 'w:jc', 'w:outlineLvl')

    def brief(item):
        par = doc.add_paragraph()
        par.add_run(item['title'] + ':').bold = True
        par.add_run(f" {item['bullets'][0]} ({', '.join(item['facts'])})")
        if item.get('link'):
            par.add_run(' | ')
            link(par, item['link']['label'], item['link']['href'])

    def entry(item, compact=False, first=False):
        head = doc.add_heading(item['title'], 2)
        if first:
            head.paragraph_format.space_before = Pt(0)
        par = head
        if compact:
            par.add_run(' | ').bold = False
        else:
            par = doc.add_paragraph()
            par.paragraph_format.keep_with_next = True
        par.add_run(' | '.join(item['facts'])).bold = False
        if item.get('link'):
            par.add_run(' | ').bold = False
            link(par, item['link']['label'], item['link']['href'])
        for bullet in item['bullets']:
            doc.add_paragraph(bullet, 'List Bullet')

    def entries(items, compact=False):
        for i, item in enumerate(items):
            entry(item, compact, first=i == 0)

    doc.add_paragraph(person['name'], 'Title')
    doc.add_paragraph(version['title'], 'Subtitle')
    phone = 'tel:' + person['phone'].replace(' ', '')
    line((person['email'], 'mailto:' + person['email']), (person['phone'], phone), person['location'], person['availability'])
    line(
        (data['siteLabel'], data['siteUrl']),
        (person['linkedin'].replace('https://www.', ''), person['linkedin']),
        (person['githubLabel'], person['github']),
    )

    section('Professional Summary')
    doc.add_paragraph(version['summary'])

    section('Technical Skills')
    for group in version['skills']:
        par = doc.add_paragraph()
        par.add_run(group['label'] + ':').bold = True
        par.add_run(' ' + group['items'])

    section('Work Experience')
    entries(version['experience'])
    section('Projects')
    if version.get('brief'):
        for item in version['projects']:
            brief(item)
    else:
        entries(version['projects'], compact=True)
    section('Education')
    entries([data['education']])

    info = doc.core_properties
    info.title, info.author, info.comments = f"{person['name']} - {version['title']}", person['name'], ''
    path.parent.mkdir(exist_ok=True)
    doc.save(path)


COUNT = r'''
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
  foreach ($f in %s) {
    $d = $word.Documents.Open($f, $false, $true)
    $d.ComputeStatistics(2)
    $d.Close([ref]0)
  }
} finally { $word.Quit([ref]0) }
'''

if __name__ == '__main__':
    data = load()
    paths = []
    for version in data['versions']:
        folder = ROOT / 'resumes' if version['slug'] else ROOT
        paths.append(folder / (version['file'] + '.docx'))
        build(data, version, paths[-1])
    files = ', '.join(f"'{p}'" for p in paths)
    done = subprocess.run(['powershell', '-NoProfile', '-Command', COUNT % files], capture_output=True, text=True)
    pages = done.stdout.split()
    for path, count in zip(paths, pages):
        print(f'{path.name}: {count} page(s)')
    if pages != ['1'] * len(paths):
        raise SystemExit(done.stderr or 'Every version must be one page.')
