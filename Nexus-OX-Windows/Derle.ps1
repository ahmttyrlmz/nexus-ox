$ErrorActionPreference = "Stop"
Push-Location -LiteralPath $PSScriptRoot
try {
    & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /codepage:65001 /out:NexusOX.exe /reference:System.Net.Http.dll /reference:System.Windows.Forms.dll /reference:System.Web.Extensions.dll /reference:System.Drawing.dll /reference:Microsoft.Web.WebView2.Core.dll /reference:Microsoft.Web.WebView2.WinForms.dll Nexus.cs
    if ($LASTEXITCODE -ne 0) { throw "Nexus.cs derlenemedi" }
} finally {
    Pop-Location
}
