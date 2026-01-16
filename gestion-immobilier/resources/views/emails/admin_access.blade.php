<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Bienvenue sur NestGuard</title>
</head>
<body style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f5; margin: 0; padding: 0;">
    <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
        <!-- Header -->
        <div style="background-color: #4f46e5; padding: 40px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">Accès Administrateur</h1>
            <p style="color: rgba(255, 255, 255, 0.8); margin: 8px 0 0; font-size: 14px;">Votre espace de gestion est prêt</p>
        </div>

        <!-- Content -->
        <div style="padding: 40px;">
            <p style="margin-bottom: 24px; font-size: 16px;">Bonjour,</p>
            <p style="margin-bottom: 24px; color: #52525b;">
                Un compte administrateur a été créé pour vous sur la plateforme <strong>NestGuard Core</strong> pour la gestion de l'entreprise <strong>{{ $companyName }}</strong>.
            </p>
            
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 32px;">
                <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: 700;">Identifiant</p>
                <p style="margin: 0 0 20px; font-size: 16px; font-family: monospace; color: #0f172a;">{{ $email }}</p>
                
                <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: 700;">Mot de passe temporaire</p>
                <p style="margin: 0; font-size: 24px; font-family: monospace; font-weight: 700; color: #4f46e5; letter-spacing: 2px;">{{ $password }}</p>
            </div>

            <p style="color: #52525b; font-size: 15px; margin-bottom: 32px;">
                Pour des raisons de sécurité, nous vous recommandons de modifier ce mot de passe dès votre première connexion.
            </p>

            <div style="text-align: center;">
                <a href="{{ config('app.url') }}" style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 12px; font-weight: bold; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); transition: all 0.2s;">
                    Accéder à mon tableau de bord
                </a>
            </div>
        </div>

        <!-- Footer -->
        <div style="background-color: #fafafa; padding: 32px 40px; text-align: center; border-top: 1px solid #f4f4f5;">
            <p style="margin: 0; font-size: 12px; color: #a1a1aa;">
                © {{ date('Y') }} {{ config('app.name') }}. Tous droits réservés.<br>
                Ceci est un message automatique, merci de ne pas répondre.
            </p>
        </div>
    </div>
</body>
</html>
