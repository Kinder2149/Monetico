# Cree la cle de signature de Moneto dans V:\DEV\keys. A lancer par Kinder, une seule fois.
# Le mot de passe est saisi au clavier : il n'est ni affiche, ni envoye, ni range dans le projet.
$ErrorActionPreference = 'Stop'
$keytool = 'C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe'
$cle = 'V:\DEV\keys\moneto-upload.jks'
$reglages = 'V:\DEV\keys\moneto-key.properties'

if ((Test-Path $cle) -or (Test-Path $reglages)) {
    Write-Host 'Une cle Moneto existe deja dans V:\DEV\keys : rien n''est change.'
    exit 1
}
if (-not (Test-Path $keytool)) { Write-Host "Outil introuvable : $keytool"; exit 1 }

function Lire-MotDePasse($invite) {
    $secret = Read-Host $invite -AsSecureString
    [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret))
}

$mdp = Lire-MotDePasse 'Choisissez un mot de passe (8 lettres ou chiffres au moins)'
if ($mdp -notmatch '^[A-Za-z0-9]{8,}$') { Write-Host 'Il faut au moins 8 caracteres, lettres et chiffres seulement.'; exit 1 }
if ($mdp -cne (Lire-MotDePasse 'Retapez-le')) { Write-Host 'Les deux saisies sont differentes.'; exit 1 }

$env:MONETO_MDP = $mdp
try {
    & $keytool -genkeypair -keystore $cle -alias moneto -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Moneto' '-storepass:env' MONETO_MDP '-keypass:env' MONETO_MDP
    if ($LASTEXITCODE -ne 0) { Write-Host 'La cle n''a pas ete creee.'; exit 1 }
    Set-Content -Path $reglages -Encoding Ascii -Value @(
        'storeFile=V:/DEV/keys/moneto-upload.jks',
        "storePassword=$mdp",
        'keyAlias=moneto',
        "keyPassword=$mdp"
    )
    Write-Host ''
    Write-Host 'Cle creee. Empreinte a declarer chez Google (ligne SHA1) :'
    & $keytool -list -v -keystore $cle -alias moneto '-storepass:env' MONETO_MDP | Select-String 'SHA ?1'
    Write-Host ''
    Write-Host 'IMPORTANT : sauvegardez V:\DEV\keys et le mot de passe. Sans eux, l''appli ne pourra plus etre mise a jour.'
} finally {
    Remove-Item Env:\MONETO_MDP
}
