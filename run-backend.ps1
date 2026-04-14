# Script pour demarrer Config Server, Eureka, Event Service, API Gateway
# Prerequis: MySQL (port 3306) demarre pour auth-service et ride-service.

$ErrorActionPreference = "Stop"
$ProjectRoot = $PSScriptRoot
Set-Location $ProjectRoot

# Definir JAVA_HOME si absent
if (-not $env:JAVA_HOME) {
    $javaCmd = Get-Command java -ErrorAction SilentlyContinue
    if ($javaCmd) {
        $javaDir = (Get-Item $javaCmd.Source).Directory.Parent.FullName
        $env:JAVA_HOME = $javaDir
        Write-Host "JAVA_HOME defini: $env:JAVA_HOME"
    } else {
        Write-Host "Java non trouve. Definissez JAVA_HOME."
        exit 1
    }
}

$WrapperZip = "https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper-distribution/3.3.4/maven-wrapper-distribution-3.3.4-bin.zip"
$WrapperDir = ".mvn\wrapper"
$MvnwCmd = "mvnw.cmd"

# Installer Maven Wrapper si manquant
if (-not (Test-Path $MvnwCmd) -or -not (Test-Path "$WrapperDir\maven-wrapper.jar")) {
    Write-Host "Maven Wrapper non trouve. Telechargement..."
    $zipPath = Join-Path $env:TEMP "maven-wrapper-distribution-3.3.4-bin.zip"
    try {
        Invoke-WebRequest -Uri $WrapperZip -OutFile $zipPath -UseBasicParsing
    } catch {
        Write-Host "Erreur telechargement: $_"
        Write-Host "Installez Maven et ajoutez-le au PATH, puis lancez:"
        Write-Host "  mvn -pl backend/config-server spring-boot:run"
        Write-Host "  mvn -pl backend/eureka-server spring-boot:run"
        Write-Host "  mvn -pl backend/event-service spring-boot:run"
        Write-Host "  mvn -pl backend/api-gateway spring-boot:run"
        exit 1
    }
    Expand-Archive -Path $zipPath -DestinationPath $ProjectRoot -Force
    Remove-Item $zipPath -ErrorAction SilentlyContinue
    Write-Host "Maven Wrapper installe."
}

# Verifier Java
if (-not $env:JAVA_HOME) {
    $javaCmd = Get-Command java -ErrorAction SilentlyContinue
    if (-not $javaCmd) {
        Write-Host "Java non trouve. Definissez JAVA_HOME ou ajoutez java au PATH."
        exit 1
    }
}

$mvnExe = Join-Path $ProjectRoot $MvnwCmd
if (-not (Test-Path $mvnExe)) {
    Write-Host "mvnw.cmd introuvable apres extraction."
    exit 1
}

Write-Host "Demarrage des services (chaque dans une fenetre)..."
Write-Host ""

# Lancer en arriere-plan dans des processus separes
$services = @(
    @{ Name = "Config Server"; Pl = "backend/config-server"; Port = 8888 },
    @{ Name = "Eureka Server"; Pl = "backend/eureka-server"; Port = 8761 },
    @{ Name = "Event Service"; Pl = "backend/event-service"; Port = 8081 },
    @{ Name = "Auth Service"; Pl = "backend/auth-service"; Port = 8082 },
    @{ Name = "Ride Service"; Pl = "backend/ride-service"; Port = 8083 },
    @{ Name = "API Gateway"; Pl = "backend/api-gateway"; Port = 8080 }
)

foreach ($svc in $services) {
    Write-Host "Demarrage $($svc.Name) (port $($svc.Port))..."
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = "cmd.exe"
    $psi.Arguments = "/c `"cd /d `"$ProjectRoot`" && $MvnwCmd -pl $($svc.Pl) spring-boot:run`""
    $psi.UseShellExecute = $true
    $psi.WorkingDirectory = $ProjectRoot
    $psi.CreateNoWindow = $false
    [System.Diagnostics.Process]::Start($psi) | Out-Null
    Start-Sleep -Seconds 8
}

Write-Host ""
Write-Host "Tous les demarrages ont ete lances."
Write-Host "  Config Server : http://localhost:8888"
Write-Host "  Eureka        : http://localhost:8761"
Write-Host "  Event Service : http://localhost:8081"
Write-Host "  Auth Service  : http://localhost:8082"
Write-Host "  Ride Service  : http://localhost:8083"
Write-Host "  API Gateway   : http://localhost:8080"
Write-Host ""
Write-Host "Attendez 1-2 minutes que les services soient pret."
Write-Host "Auth/Ride : MySQL (ride_db)."
