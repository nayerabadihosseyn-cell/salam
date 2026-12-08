"""Render the line laboratory using the mathematical core."""
from html import escape
from pathlib import Path
from urllib.parse import parse_qs

from math_core.line import direction, line_value, number

ROOT = Path(__file__).resolve().parent.parent


def display(n):
    return f'{n:g}'


def graph(m, b):
    # Coordinate plane: -5..5 horizontally and vertically, clipped to the viewport.
    x1, y1 = 0, 150 - 30 * line_value(m, b, -5)
    x2, y2 = 300, 150 - 30 * line_value(m, b, 5)
    grid = ''.join(f'<line x1="{i}" y1="0" x2="{i}" y2="300"/><line x1="0" y1="{i}" x2="300" y2="{i}"/>' for i in range(0, 301, 30))
    return f'''<svg viewBox="0 0 300 300" role="img" aria-label="نمودار خط با شیب {display(m)} و عرض از مبدأ {display(b)}"><defs><clipPath id="clip"><rect width="300" height="300" rx="12"/></clipPath></defs><g clip-path="url(#clip)"><rect width="300" height="300" fill="#101d3c"/><g stroke="#27385b" stroke-width=".7">{grid}</g><path d="M150 0V300 M0 150H300" stroke="#7181a4" stroke-width="1.4"/><line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#74e7d4" stroke-width="3"/><circle cx="150" cy="{150-30*b}" r="4" fill="#ffcc7b"/></g></svg>'''


def render(query):
    params = parse_qs(query)
    m = number(params.get('m', ['1'])[0], 1)
    b = number(params.get('b', ['2'])[0], 2)
    sign = '+' if b >= 0 else '−'
    template = (ROOT / 'templates' / 'index.html').read_text(encoding='utf-8')
    replacements = {'{{M}}': display(m), '{{B}}': display(b), '{{EQUATION}}': f'y = {display(m)}x {sign} {display(abs(b))}', '{{DIRECTION}}': direction(m), '{{GRAPH}}': graph(m, b)}
    for key, value in replacements.items():
        template = template.replace(key, value if key == '{{GRAPH}}' else escape(value))
    return template
