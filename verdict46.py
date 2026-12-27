"""Check the native finale in Playwright WebKit with Web Audio unavailable.

Run python3 verdict46.py. Only the game clock is stepped. The MP3 decoder,
native playhead, pause and replay run in real time.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

from cues45 import TestHandler
from mobileaudio43 import PROBE, tap


def exercise(page, url):
    requests, errors = [], []
    page.set_default_timeout(10000)
    page.add_init_script(PROBE)
    page.add_init_script('window.AudioContext=window.webkitAudioContext=undefined')
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('request', lambda r: requests.append(r.resource_type)
            if 'verdict39.mp3' in r.url else None)
    page.goto(url + '?finale=1')

    def playing(duration, offset, previous=None):
        first = page.wait_for_function("""([duration, offset, old]) =>
            mediaNow().find(a => a.src !== old && Math.abs(duration-a.duration)<.2 &&
              a.at>offset+.05 && a.at<offset+4)
        """, arg=[duration, offset, previous], polling=50).json_value()
        later = page.wait_for_function("""start =>
            mediaNow().find(a => a.src===start.src && a.at>start.at+.4)
        """, arg=first, polling=50).json_value()
        print(f"Cut {offset:.2f} progressed from {first['at']:.2f} to {later['at']:.2f}")
        return later['src']

    tap(page, 'go')
    playing(60.05, 0)
    assert page.evaluate('stepShot(30)') == ['play', 'tail']
    playing(62.064, 0)
    assert page.evaluate('stepShot(30)') == ['final', 'done']
    playing(62.064, 30.98)
    tap(page, 'freeze')
    page.wait_for_function('mediaNow().length===0')
    tap(page, 'freeze')
    film = playing(62.064, 30.98)
    tap(page, 'rewind')
    playing(62.064, 30.98, film)
    assert requests == ['fetch'], requests
    assert not errors, errors


if __name__ == '__main__':
    handler = partial(TestHandler, directory=Path(__file__).resolve().parent)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.webkit.launch()
        try:
            page = browser.new_page(**pw.devices['iPhone 13'], locale='en-US',
                                    reduced_motion='reduce')
            exercise(page, f'http://127.0.0.1:{server.server_port}/')
        finally:
            browser.close()
            server.shutdown()
