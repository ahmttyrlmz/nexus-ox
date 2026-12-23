# Install pinned x64 dependencies, then compile the launcher.
[CmdletBinding()]
param([string]$CacheDir = (Join-Path $PSScriptRoot ".cache"))
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
Add-Type -AssemblyName System.IO.Compression.FileSystem
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
[void][IO.Directory]::CreateDirectory($CacheDir)
$CacheDir = (Resolve-Path -LiteralPath $CacheDir).Path

function Get-NexusArchive {
    param([string]$Name, [string[]]$Urls, [string]$Hash)
    $path = Join-Path $CacheDir $Name
    if (-not (Test-Path -LiteralPath $path)) {
        Write-Host "Downloading $Name"
        $temp = "$path.part"
        foreach ($url in $Urls) {
            try {
                Invoke-WebRequest -Uri $url -OutFile $temp -UseBasicParsing
                if ((Get-FileHash -LiteralPath $temp -Algorithm SHA256).Hash -ne $Hash) {
                    throw "Unexpected SHA-256 for $Name"
                }
                Move-Item -LiteralPath $temp -Destination $path
                break
            } catch {
                if ($url -eq $Urls[-1]) { throw }
            }
        }
    }
    if ((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash -ne $Hash) {
        throw "SHA-256 mismatch. Check the cached file $path."
    }
    return $path
}

function Install-NexusFiles {
    param([string]$Archive, [string]$Destination, [string[]]$Names)
    $folder = Join-Path $PSScriptRoot $Destination
    [void][IO.Directory]::CreateDirectory($folder)
    $zip = [IO.Compression.ZipFile]::OpenRead($Archive)
    try {
        foreach ($name in $Names) {
            $entry = $zip.GetEntry($name)
            if (!$entry) { throw "Missing $name in $Archive" }
            $path = Join-Path $folder $entry.Name
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $path, $true)
        }
    } finally { $zip.Dispose() }
}

$phpFile = "php-8.4.29-nts-Win32-vs17-x64.zip"
$php = Get-NexusArchive $phpFile @(
    "https://downloads.php.net/~windows/releases/$phpFile",
    "https://downloads.php.net/~windows/releases/archives/$phpFile",
    "https://windows.php.net/downloads/releases/archives/$phpFile"
) "ED349675F2A8D34DD19867285465EE594E24157C4969C1FE7538366892F0EAA6"
$webview = Get-NexusArchive "webview.zip" @(
    "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.4402.50/microsoft.web.webview2.1.0.4402.50.nupkg"
) "CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B"
$llama = Get-NexusArchive "llama.zip" @(
    "https://github.com/ggml-org/llama.cpp/releases/download/b13655/llama-b13655-bin-win-cpu-x64.zip"
) "C54F9AD2789ACAD4CA09F4400195A44321156CB953627D6D836BCE79D55B26E1"

Install-NexusFiles $php "runtime" @("php.exe","php8.dll","license.txt","readme-redist-bins.txt")
Install-NexusFiles $webview "." @(
    "lib/net462/Microsoft.Web.WebView2.Core.dll",
    "lib/net462/Microsoft.Web.WebView2.WinForms.dll",
    "runtimes/win-x64/native/WebView2Loader.dll"
)
$cpu = @("alderlake","cannonlake","cascadelake","cooperlake","haswell","icelake",
    "ivybridge","piledriver","sandybridge","sapphirerapids","skylakex","sse42","x64","zen4")
$files = @("ggml-base.dll","ggml.dll","ggml-rpc.dll","libomp.dll","llama-common.dll",
    "llama.dll","llama-server-impl.dll","llama-server.exe","mtmd.dll","LICENSE-LLVM-OpenMP")
Install-NexusFiles $llama "ai" ($files + @($cpu | ForEach-Object { "ggml-cpu-$_.dll" }))
& (Join-Path $PSScriptRoot "Derle.ps1")
Write-Host "Ready: $(Join-Path $PSScriptRoot 'NexusOX.exe')"

