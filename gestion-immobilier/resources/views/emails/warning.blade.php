<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Avertissement Système - NestGuard</title>
</head>
<body style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f5; margin: 0; padding: 0;">
    <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
        <!-- Header -->
        <div style="background-color: #e11d48; padding: 32px 40px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Avertissement</h1>
            <p style="color: rgba(255, 255, 255, 0.9); margin: 8px 0 0; font-size: 14px;">Notification de sécurité / conformité</p>
        </div>

        <!-- Content -->
        <div style="padding: 40px;">
            <p style="margin-bottom: 24px; font-size: 16px;">Bonjour <strong>{{ $nom }}</strong>,</p>
            
            <div style="background-color: #fff1f2; border-left: 4px solid #e11d48; padding: 20px; border-radius: 4px; margin-bottom: 24px;">
                <p style="margin: 0; color: #be123c; font-weight: 500;">
                    {{ $message_body }}
                </p>
            </div>

            <p style="color: #52525b; font-size: 15px;">
                Cette notification requiert votre attention immédiate. Si vous avez des questions ou si vous pensez qu'il s'agit d'une erreur, veuillez contacter le support administrateur immédiatement.
            </p>

            <div style="margin-top: 32px; text-align: center;">
                <a href="{{ config('app.url') }}" style="display: inline-block; background-color: #18181b; color: #ffffff; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-weight: bold; font-size: 14px;">
                    Accéder à mon Espace Admin
                </a>
            </div>
        </div>

        <!-- Footer -->
        <div style="background-color: #fafafa; padding: 24px 40px; text-align: center; border-top: 1px solid #f4f4f5;">
            <p style="margin: 0; font-size: 12px; color: #a1a1aa;">
                © {{ date('Y') }} {{ config('app.name') }}. Tous droits réservés.<br>
                Ceci est un message automatique, merci de ne pas répondre.
            </p>
        </div>
    </div>
</body>
</html>
