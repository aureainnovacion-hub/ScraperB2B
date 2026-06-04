# ============================================
# deploy.ps1 - Desplegar ScraperB2B en scraper.aureainnovacion.com
# ============================================

$ErrorActionPreference = "Stop"

# ============================================
# CONFIGURACION
# ============================================
$ServidorFTP = "aureainnovacion-com.espacioseguro.com"
$PuertoFTP = 21
$UsuarioFTP = "scraper-ftp"
$PasswordFTP = "Aurea#101@Ssh894"
$RutaRemota = "/www/scraper/"

# Rutas del proyecto
$ProyectoRaiz = $PSScriptRoot
$FrontendDir = Join-Path $ProyectoRaiz "frontend"
$DistDir = Join-Path $ProyectoRaiz "dist"

# ============================================
# FUNCIONES
# ============================================

function Write-Step {
    param([string]$Mensaje, [string]$Color = "Cyan")
    Write-Host ''
    Write-Host "============================================" -ForegroundColor $Color
    Write-Host "  $Mensaje" -ForegroundColor $Color
    Write-Host "============================================" -ForegroundColor $Color
    Write-Host ''
}

function Limpiar-Dist {
    Write-Step "Limpiando carpeta dist..."
    if (Test-Path $DistDir) {
        Remove-Item -Recurse -Force $DistDir
    }
    New-Item -ItemType Directory -Path $DistDir | Out-Null
    New-Item -ItemType Directory -Path (Join-Path $DistDir "frontend") | Out-Null
    New-Item -ItemType Directory -Path (Join-Path $DistDir "backend") | Out-Null
}

function Build-Frontend {
    Write-Step "Compilando frontend (Next.js)..." "Green"

    Set-Location $FrontendDir

    if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
        Write-Host "Instalando dependencias del frontend..." -ForegroundColor Yellow
        npm install
    }

    Write-Host "Ejecutando npm run build (modo estatico)..." -ForegroundColor Yellow
    npm run build

    $frontendDist = Join-Path $DistDir "frontend"
    if (Test-Path (Join-Path $FrontendDir "out")) {
        Copy-Item -Path (Join-Path $FrontendDir "out\*") -Destination $frontendDist -Recurse -Force
        Write-Host "Frontend exportado como estatico (out/)" -ForegroundColor Green
    }

    Set-Location $ProyectoRaiz
    Write-Host "Frontend compilado correctamente!" -ForegroundColor Green
}

function Preparar-Backend {
    Write-Step "Preparando backend (FastAPI)..." "Green"

    $backendDist = Join-Path $DistDir "backend"

    $archivos = @(
        "main.py", "fase1_prospeccion.py", "fase2_enriquecimiento.py",
        "fase3_borme.py", "fase4_subvenciones.py", "fase5_cualificacion.py",
        "requirements.txt"
    )

    foreach ($archivo in $archivos) {
        $origen = Join-Path $ProyectoRaiz $archivo
        if (Test-Path $origen) {
            Copy-Item -Path $origen -Destination $backendDist -Force
        }
    }

    # Copiar templates
    $templatesOrigen = Join-Path $ProyectoRaiz "templates"
    if (Test-Path $templatesOrigen) {
        Copy-Item -Path $templatesOrigen -Destination $backendDist -Recurse -Force
    }

    Write-Host "Backend preparado correctamente!" -ForegroundColor Green
}

function Preparar-ServerJS {
    Write-Step "Copiando server.js..." "Green"
    Copy-Item -Path (Join-Path $ProyectoRaiz "server.js") -Destination $DistDir -Force
    Write-Host "server.js copiado!" -ForegroundColor Green
}

function Subir-Archivo-FTP {
    param([string]$Archivo, [string]$Remoto)

    $ftpUri = "ftp://${ServidorFTP}"
    $nombreArchivo = Split-Path $Archivo -Leaf

    try {
        $request = [System.Net.FtpWebRequest]::Create("${ftpUri}${Remoto}")
        $request.Credentials = New-Object System.Net.NetworkCredential($UsuarioFTP, $PasswordFTP)
        $request.Method = [System.Net.WebRequestMethods+Ftp]::UploadFile
        $request.UseBinary = $true
        $request.UsePassive = $true

        $fileBytes = [System.IO.File]::ReadAllBytes($Archivo)
        $request.ContentLength = $fileBytes.Length

        $requestStream = $request.GetRequestStream()
        $requestStream.Write($fileBytes, 0, $fileBytes.Length)
        $requestStream.Close()

        $response = $request.GetResponse()
        Write-Host "  OK: $nombreArchivo" -ForegroundColor Green
        $response.Close()
    } catch {
        Write-Host "  ERROR: $nombreArchivo - $_" -ForegroundColor Red
    }
}

function Crear-Directorio-FTP {
    param([string]$Ruta)

    $ftpUri = "ftp://${ServidorFTP}"

    try {
        $request = [System.Net.FtpWebRequest]::Create("${ftpUri}${Ruta}")
        $request.Credentials = New-Object System.Net.NetworkCredential($UsuarioFTP, $PasswordFTP)
        $request.Method = [System.Net.WebRequestMethods+Ftp]::MakeDirectory
        $request.UsePassive = $true

        $response = $request.GetResponse()
        $response.Close()
    } catch {
        # Ignorar error 550 = directorio ya existe
    }
}

function Subir-Carpeta-FTP {
    param([string]$CarpetaLocal, [string]$RutaRemota)

    if (-not (Test-Path $CarpetaLocal)) {
        Write-Host "  Carpeta no existe: $CarpetaLocal" -ForegroundColor Red
        return
    }

    $archivos = Get-ChildItem -Path $CarpetaLocal -Recurse -File
    $total = $archivos.Count
    $actual = 0

    foreach ($archivo in $archivos) {
        $actual++
        $rutaRelativa = $archivo.FullName.Replace($CarpetaLocal, "").TrimStart('\', '/')
        $rutaDestino = "${RutaRemota}/$rutaRelativa"
        $rutaDirectorio = Split-Path $rutaDestino -Parent

        Crear-Directorio-FTP -Ruta $rutaDirectorio

        try {
            $ftpUri = "ftp://${ServidorFTP}"
            $request = [System.Net.FtpWebRequest]::Create("${ftpUri}${rutaDestino}")
            $request.Credentials = New-Object System.Net.NetworkCredential($UsuarioFTP, $PasswordFTP)
            $request.Method = [System.Net.WebRequestMethods+Ftp]::UploadFile
            $request.UseBinary = $true
            $request.UsePassive = $true

            $fileBytes = [System.IO.File]::ReadAllBytes($archivo.FullName)
            $request.ContentLength = $fileBytes.Length

            $requestStream = $request.GetRequestStream()
            $requestStream.Write($fileBytes, 0, $fileBytes.Length)
            $requestStream.Close()

            $response = $request.GetResponse()
            $response.Close()

            $porcentaje = [math]::Round(($actual / $total) * 100)
            Write-Host "  [$actual/$total] ($porcentaje%) $rutaRelativa" -ForegroundColor Gray
        } catch {
            Write-Host "  ERROR: $rutaRelativa - $_" -ForegroundColor Red
        }
    }
}

function Subir-FTP {
    Write-Step "Subiendo archivos al servidor via FTP..." "Magenta"

    Write-Host "Subiendo frontend..." -ForegroundColor Yellow
    Subir-Carpeta-FTP -CarpetaLocal (Join-Path $DistDir "frontend") -RutaRemota "${RutaRemota}frontend"

    Write-Host "Subiendo backend..." -ForegroundColor Yellow
    Subir-Carpeta-FTP -CarpetaLocal (Join-Path $DistDir "backend") -RutaRemota "${RutaRemota}backend"

    Write-Host "Subiendo server.js..." -ForegroundColor Yellow
    Subir-Archivo-FTP -Archivo (Join-Path $DistDir "server.js") -Remoto "${RutaRemota}server.js"

    Write-Host "Archivos subidos correctamente!" -ForegroundColor Green
}

# ============================================
# EJECUCION PRINCIPAL
# ============================================

Write-Host ''
Write-Host '=== DEPLOY: ScraperB2B -> scraper.aureainnovacion.com ===' -ForegroundColor Cyan

try {
    Limpiar-Dist
    Build-Frontend
    Preparar-Backend
    Preparar-ServerJS
    Subir-FTP

    Write-Host ''
    Write-Host 'DEPLOY COMPLETADO!' -ForegroundColor Green
    Write-Host ''
    Write-Host 'Ahora en el servidor ejecuta:' -ForegroundColor Yellow
    Write-Host '  cd /scraper.aureainnovacion.com' -ForegroundColor White
    Write-Host '  pip3 install --user -r backend/requirements.txt' -ForegroundColor White
    Write-Host '  nohup python3 backend/main.py > backend.log 2>&1 &' -ForegroundColor White
    Write-Host '  nohup node server.js > server.log 2>&1 &' -ForegroundColor White
    Write-Host ''

} catch {
    Write-Host ''
    Write-Host 'ERROR DURANTE EL DEPLOY:' -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Write-Host 'Pulsa cualquier tecla para salir...'
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')
