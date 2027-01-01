#!/usr/bin/env python3
"""Create a harmless static Pages preview probe, never deploy it."""
import argparse
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

HTML = ('<!doctype html><html lang="en"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<title>Access test only</title><h1>Access test only</h1>'
        '<p>Fictional hosting probe. No application or records.</p></html>\n')
FILES = {name: HTML for name in ('index.html', 'beta-start.html',
         'reference.html', 'system-path.html', 'testing.html')}
FILES.update({name: '// Access test only\n' for name in
              ('beta-local-guard.js', 'structured-system-records.js')})
FILES['styles.css'] = '/* Access test only */\n'
FILES['_headers'] = ('/*\n  Cache-Control: no-store\n'
                     "  Content-Security-Policy: default-src 'none'; frame-ancestors 'none'\n"
                     '  X-Content-Type-Options: nosniff\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='new ZIP path; no existing file')
    args = parser.parse_args()
    with ZipFile(args.output, 'x', ZIP_DEFLATED) as z:
        for name, content in sorted(FILES.items()):
            z.writestr(name, content)
    with ZipFile(args.output) as z:
        assert z.testzip() is None
        assert set(z.namelist()) == set(FILES)
        assert all(z.read(name) == content.encode('utf-8') for name, content in FILES.items())
    print(f'Validated {len(FILES)} files; no application assets. {args.output}')


if __name__ == '__main__':
    main()
