# Reparation MySQL XAMPP - crash au demarrage
# Executer en PowerShell en tant qu'administrateur si necessaire.
# 1. FERMER XAMPP et arreter MySQL avant de lancer ce script.

$mysqlData = "C:\xampp\mysql\data"
$mysqlBackup = "C:\xampp\mysql\backup"

Write-Host "=== Reparation MySQL XAMPP ===" -ForegroundColor Cyan
Write-Host ""

# Verifier que MySQL ne tourne pas (port 3306 libre)
$port = netstat -ano | findstr ":3306"
if ($port) {
    Write-Host "ERREUR: Le port 3306 est encore utilise. Arretez MySQL depuis le panneau XAMPP puis relancez ce script." -ForegroundColor Red
    exit 1
}

Write-Host "Etape 1: Sauvegarde de ton dossier data actuel..." -ForegroundColor Yellow
$backupName = "data_corrupted_$(Get-Date -Format 'yyyyMMdd_HHmm')"
$dataBackup = "C:\xampp\mysql\$backupName"
if (Test-Path $mysqlData) {
    Rename-Item -Path $mysqlData -NewName $backupName -Force
    Write-Host "  OK. Ton ancien data est sauvegarde sous: $backupName" -ForegroundColor Green
} else {
    Write-Host "  Le dossier data n'existe pas." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Etape 2: Copie du dossier backup vers data (installation propre)..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path $mysqlData -Force | Out-Null
Copy-Item -Path "$mysqlBackup\*" -Destination $mysqlData -Recurse -Force
Write-Host "  OK." -ForegroundColor Green

Write-Host ""
Write-Host "=== Termine ===" -ForegroundColor Cyan
Write-Host "Tu peux maintenant demarrer MySQL depuis le panneau XAMPP." -ForegroundColor White
Write-Host ""
Write-Host "ATTENTION: Tes anciennes bases (esprit, linguanova, etc.) sont dans:" -ForegroundColor Yellow
Write-Host "  $dataBackup" -ForegroundColor White
Write-Host "Pour les recuperer plus tard, tu peux copier les dossiers de bases depuis ce dossier vers le nouveau data." -ForegroundColor Gray
Write-Host ""
