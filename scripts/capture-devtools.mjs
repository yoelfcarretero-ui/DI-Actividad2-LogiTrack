// Captura real de Chrome con DevTools abiertas (modo dispositivo + panel elegido).
// Usa la API PrintWindow de Windows: captura solo la ventana de Chrome aunque esté tapada.
// Uso: node scripts/capture-devtools.mjs <console|elements> <salida.png>
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const panel = process.argv[2] ?? 'console';
const out = resolve(process.argv[3] ?? `docs/capturas/devtools-${panel}.png`);
const title = 'LogiTrack Express';

// Perfil temporal con preferencias de DevTools: modo dispositivo (iPhone 12 Pro), dock a la derecha y panel.
const profile = mkdtempSync(join(tmpdir(), 'lt-devtools-'));
mkdirSync(join(profile, 'Default'), { recursive: true });
const pref = (v) => JSON.stringify(v);
writeFileSync(
  join(profile, 'Default', 'Preferences'),
  JSON.stringify({
    devtools: {
      preferences: {
        inspectorVersion: '47',
        currentDockState: pref('right'),
        'panel-selected-tab': pref(panel),
        'panel-selectedTab': pref(panel),
        'emulation.show-device-mode': pref(true),
        'emulation.showDeviceMode': pref(true),
        'emulation.device-mode-value': pref({ device: 'iPhone 12 Pro', orientation: 'vertical', mode: 'default' }),
        'emulation.deviceModeValue': pref({ device: 'iPhone 12 Pro', orientation: 'vertical', mode: 'default' }),
        'emulation.device-scale': pref(1),
        'inspector-view.split-view-state': pref({ vertical: { size: 820 } }),
        'elements.styles.sidebar.width': pref({ vertical: { size: 0, showMode: 'OnlyMain' } }),
        'disable-locale-info-bar': pref(true),
      },
    },
  }),
);

const ctx = await chromium.launchPersistentContext(profile, {
  channel: 'chrome',
  headless: false,
  viewport: null,
  colorScheme: 'dark',
  locale: 'es-ES',
  ignoreDefaultArgs: ['--no-sandbox', '--enable-automation'],
  args: ['--auto-open-devtools-for-tabs', '--lang=es-ES', '--disable-infobars', '--window-position=0,0', '--window-size=1600,960'],
});
const page = ctx.pages()[0] ?? (await ctx.newPage());
await page.goto('http://localhost:8100/home', { waitUntil: 'networkidle' });
await new Promise((r) => setTimeout(r, 5000));

const ps = `
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices; using System.Text;
public class W {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint f);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
}
"@
$target = [IntPtr]::Zero
[W]::EnumWindows({ param($h,$l) $sb = New-Object System.Text.StringBuilder 512; [void][W]::GetWindowText($h,$sb,512);
  if ([W]::IsWindowVisible($h) -and $sb.ToString().StartsWith('${title}')) { $script:target = $h; return $false }; return $true }, [IntPtr]::Zero) | Out-Null
if ($target -eq [IntPtr]::Zero) { throw 'Ventana no encontrada' }
$r = New-Object W+RECT; [void][W]::GetWindowRect($target, [ref]$r)
$bmp = New-Object System.Drawing.Bitmap ($r.R - $r.L), ($r.B - $r.T)
$g = [System.Drawing.Graphics]::FromImage($bmp); $hdc = $g.GetHdc()
[void][W]::PrintWindow($target, $hdc, 2); $g.ReleaseHdc($hdc)
$bmp.Save('${out.replace(/\\/g, '\\\\')}', [System.Drawing.Imaging.ImageFormat]::Png)
"$($r.R - $r.L)x$($r.B - $r.T)"
`;
const size = execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { encoding: 'utf8' }).trim();
await ctx.close();
console.log('OK', out, size);
