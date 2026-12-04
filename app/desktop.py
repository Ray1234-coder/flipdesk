"""FlipDesk's native Windows window; local monitor continues when this window closes."""
import ctypes
from ctypes import wintypes
import json
import os
from pathlib import Path
import shutil
import subprocess
import time
import traceback
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
URL = 'http://127.0.0.1:'+os.environ.get('FLIP_PORT','4318')
STATE = Path(os.environ.get('FLIP_STATE', str(ROOT.parent/'state')))

def ready():
    try:
        with urlopen(URL+'/api/state', timeout=1) as response:
            return 'listings' in json.load(response)
    except Exception:
        return False

def main():
    kernel = ctypes.WinDLL('kernel32', use_last_error=True)
    kernel.CreateMutexW.argtypes = [ctypes.c_void_p, wintypes.BOOL, wintypes.LPCWSTR]
    kernel.CreateMutexW.restype = wintypes.HANDLE
    mutex = kernel.CreateMutexW(None, False, 'Local\\RayFlipDeskDesktop')
    if ctypes.get_last_error() == 183:
        user = ctypes.windll.user32
        user.FindWindowW.argtypes = [wintypes.LPCWSTR, wintypes.LPCWSTR]
        user.FindWindowW.restype = wintypes.HWND
        window = user.FindWindowW(None, 'FlipDesk')
        if window:
            user.ShowWindow(window, 9)
            user.SetForegroundWindow(window)
        return
    try:
        STATE.mkdir(parents=True, exist_ok=True)
        if not ready():
            node = os.environ.get('FLIP_NODE') or shutil.which('node')
            if not node:
                raise RuntimeError('Node is missing. FlipDesk needs the installed Node runtime.')
            env = os.environ.copy()
            env['FLIP_INBOX'] = str(STATE/'flip-inbox')
            with (STATE/'flipdesk.log').open('a',encoding='utf-8') as out, (STATE/'flipdesk-errors.log').open('a',encoding='utf-8') as err:
                subprocess.Popen([node,str(ROOT/'server.mjs')],cwd=ROOT,env=env,stdout=out,stderr=err,creationflags=subprocess.CREATE_NO_WINDOW)
            for _ in range(60):
                if ready():
                    break
                time.sleep(.25)
            else:
                raise RuntimeError('FlipDesk could not start. See flipdesk-errors.log in the monitor state folder.')
        import webview
        webview.settings['OPEN_EXTERNAL_LINKS_IN_BROWSER'] = True
        webview.create_window('FlipDesk',URL,width=1440,height=940,min_size=(950,680),background_color='#101216',text_select=True)
        webview.start(gui='edgechromium',private_mode=False,storage_path=str(ROOT/'data'/'desktop-browser'),icon=str(ROOT/'FlipDesk.ico'))
    finally:
        kernel.CloseHandle.argtypes = [wintypes.HANDLE]
        kernel.CloseHandle(mutex)

if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        (ROOT/'data').mkdir(exist_ok=True)
        (ROOT/'data'/'desktop-errors.log').write_text(traceback.format_exc(),encoding='utf-8')
        ctypes.windll.user32.MessageBoxW(None,str(exc)+'\n\nYou can also open '+URL,'FlipDesk could not open',0x10)
