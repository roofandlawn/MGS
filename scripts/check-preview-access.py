#!/usr/bin/env python3
"""Credential-free MGS Pages preview smoke check. Never follows redirects.
A pass is not authorization approval; complete the manual runbook checks.
"""
import argparse
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROUTES = ('/', '/index.html', '/beta-start.html', '/reference.html',
          '/system-path.html', '/testing.html', '/beta-local-guard.js',
          '/styles.css', '/structured-system-records.js')
MARKERS = (b'Access test only', b'Medical Gas Systems', b'MGS PHONE BETA',
           b'MGS_SUPABASE_CONFIG')
LABEL = r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?'


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def verdict(status, location, body, team):
    if any(marker.lower() in body.lower() for marker in MARKERS):
        return False, 'application or probe marker exposed'
    if status not in (302, 303, 307, 308):
        return False, 'expected Access login redirect; manual investigation required'
    try:
        target = urlsplit(location or '')
        valid = (target.scheme == 'https' and target.netloc == team and
                 target.path.startswith('/cdn-cgi/access/login/'))
    except ValueError:
        valid = False
    return (True, 'expected Access login redirect') if valid else (False, 'unexpected redirect')


def check(opener, host, path, team):
    try:
        req = Request('https://' + host + path, headers={'Accept': 'text/html',
                      'Cache-Control': 'no-cache', 'User-Agent': 'MGS-private-beta-smoke/1'})
        try:
            response = opener.open(req, timeout=15)
        except HTTPError as exc:
            response = exc
        with response:
            status = response.code
            body = response.read(65536)
            ok, reason = verdict(status, response.headers.get('Location'), body, team)
        print(f'{"PASS" if ok else "FAIL"} {host}{path} HTTP {status}: {reason}')
        return ok
    except (OSError, URLError, ValueError):
        print(f'FAIL {host}{path}: network or response error')
        return False


def self_test():
    team = 'example.cloudflareaccess.com'
    good = 'https://' + team + '/cdn-cgi/access/login/preview?secret=ignored'
    cases = [(302, good, b'', True), (200, '', b'Access test only', False),
             (302, good, b'MGS PHONE BETA', False), (403, '', b'', False),
             (404, '', b'', False), (302, good.replace(team, team + '.evil.test'), b'', False),
             (302, 'https://' + team + '/other', b'', False),
             (302, good.replace('https:', 'http:'), b'', False),
             (302, good.replace(team, team + '@evil.test'), b'', False),
             (302, 'https://[invalid', b'', False)]
    for status, location, body, expected in cases:
        if verdict(status, location, body, team)[0] != expected:
            raise RuntimeError('self-test failed')
    print(f'{len(cases)} classifier self-tests passed (no network).')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project')
    parser.add_argument('--deployment', help='unique preview hostname prefix, not the branch alias')
    parser.add_argument('--team', help='exact team hostname, e.g. example.cloudflareaccess.com')
    parser.add_argument('--self-test', action='store_true')
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return 0
    if not (args.project and re.fullmatch(LABEL, args.project) and
            args.deployment and re.fullmatch(LABEL, args.deployment) and
            args.deployment != 'phone-beta' and args.team and
            re.fullmatch(LABEL + r'\.cloudflareaccess\.com', args.team)):
        parser.error('provide project, distinct deployment prefix and exact team hostname')
    hosts = [f'{prefix}.{args.project}.pages.dev' for prefix in ('phone-beta', args.deployment)]
    opener = build_opener(NoRedirect())
    results = [check(opener, host, path, args.team) for host in hosts for path in ROUTES]
    print(f'{sum(results)}/{len(results)} anonymous redirect checks passed.')
    print('Manual checks still required: allowed and denied identities, bare production URL,')
    print('all alternative hostnames, authenticated headers, and physical iPhone acceptance.')
    return 0 if all(results) else 1


if __name__ == '__main__':
    sys.exit(main())
