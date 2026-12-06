"""Convert a fragment of the approved prototype HTML into JSX (dev helper for the redesign port).
usage: python scripts/html2jsx.py <html-file> <start-marker> <end-marker>   (prints JSX to stdout)
Handles class/for/style/svg attribute names, void tags and comments. Review the output; it is a starting point.
"""
import re
import sys

ATTR = {
    'class': 'className', 'for': 'htmlFor', 'tabindex': 'tabIndex', 'autocomplete': 'autoComplete', 'crossorigin': 'crossOrigin',
    'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'stroke-opacity': 'strokeOpacity',
    'stroke-dasharray': 'strokeDasharray', 'stroke-dashoffset': 'strokeDashoffset', 'fill-opacity': 'fillOpacity', 'fill-rule': 'fillRule',
    'clip-rule': 'clipRule', 'clip-path': 'clipPath', 'font-family': 'fontFamily', 'font-size': 'fontSize', 'font-weight': 'fontWeight',
    'text-anchor': 'textAnchor', 'stop-color': 'stopColor', 'stop-opacity': 'stopOpacity', 'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink',
    'vector-effect': 'vectorEffect', 'letter-spacing': 'letterSpacing', 'dominant-baseline': 'dominantBaseline', 'color-interpolation-filters': 'colorInterpolationFilters',
    'flood-color': 'floodColor', 'flood-opacity': 'floodOpacity', 'fetchpriority': 'fetchPriority', 'srcset': 'srcSet', 'readonly': 'readOnly',
    'maxlength': 'maxLength', 'contenteditable': 'contentEditable', 'spellcheck': 'spellCheck', 'enterkeyhint': 'enterKeyHint',
}
VOID = ['img', 'input', 'br', 'hr', 'source', 'meta', 'link', 'feMorphology', 'feComposite', 'feFlood', 'feGaussianBlur', 'feOffset', 'feMerge', 'feMergeNode']


def style_obj(css):
    parts = []
    for decl in css.split(';'):
        if ':' not in decl:
            continue
        k, v = decl.split(':', 1)
        k, v = k.strip(), v.strip().replace("'", "\\'")
        if not k.startswith('--'):
            k = re.sub(r'-([a-z])', lambda m: m.group(1).upper(), k)
            parts.append(f"{k}: '{v}'")
        else:
            parts.append(f"'{k}': '{v}'")
    return '{{ ' + ', '.join(parts) + ' }}'


def convert(h):
    h = re.sub(r'<!--(.*?)-->', lambda m: '{/*' + m.group(1).replace('*/', '') + '*/}', h, flags=re.S)
    h = re.sub(r'\sstyle="([^"]*)"', lambda m: ' style=' + style_obj(m.group(1)), h)
    for a, b in sorted(ATTR.items(), key=lambda x: -len(x[0])):
        h = re.sub(r'(\s)' + re.escape(a) + r'=', r'\1' + b + '=', h)
    for t in VOID:
        h = re.sub(r'<(' + t + r')(\b[^>]*?)(?<!/)>', r'<\1\2 />', h)
    h = re.sub(r'\s(\w[\w-]*)(?=[\s/>])(?![=\w-])', lambda m: ' ' + m.group(1) if m.group(1) not in ('crossorigin',) else ' crossOrigin', h)
    return h


if __name__ == '__main__':
    src, a, b = sys.argv[1], sys.argv[2], sys.argv[3]
    s = open(src, encoding='utf-8').read()
    i = s.index(a)
    j = s.index(b, i + len(a))
    sys.stdout.reconfigure(encoding='utf-8')
    print(convert(s[i:j]))
