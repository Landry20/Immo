<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; }
        .header { text-align: center; padding-bottom: 20px; border-bottom: 2px solid #f8f9fa; }
        .header h1 { color: #4f46e5; margin: 0; }
        .content { padding: 30px 0; }
        .credentials { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4f46e5; }
        .credentials p { margin: 5px 0; font-family: monospace; font-size: 16px; }
        .footer { text-align: center; color: #6b7280; font-size: 14px; padding-top: 20px; border-top: 1px solid #eee; }
        .btn { display: inline-block; padding: 12px 24px; background-color: #4f46e5; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{{ $companyName }}</h1>
        </div>
        <div class="content">
            <p>Bonjour **{{ $userName }}**,</p>
            
            @if($type === 'password_reset')
                <p>Votre mot de passe a été réinitialisé par votre administrateur. Voici vos nouveaux identifiants :</p>
            @else
                <p>Bienvenue sur la plateforme ! Votre entreprise **{{ $companyName }}** vous a créé un accès. Voici vos identifiants de connexion :</p>
            @endif

            <div class="credentials">
                <p><strong>Email :</strong> {{ $email }}</p>
                <p><strong>Mot de passe :</strong> {{ $password }}</p>
            </div>

            <p>Nous vous conseillons de changer votre mot de passe dès votre première connexion dans votre espace profil.</p>

            <a href="http://localhost:5173/login" class="btn">Se connecter à la plateforme</a>
        </div>
        <div class="footer">
            <p>&copy; 2026 Riad Immo Express. Tous droits réservés.</p>
        </div>
    </div>
</body>
</html>
