<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Liste des Logements - Riad Immo</title>
    <style>
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            font-size: 12px;
            color: #333;
        }
        .header {
            width: 100%;
            border-bottom: 2px solid #5a4fcf; /* Primary Color */
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #5a4fcf;
            text-transform: uppercase;
        }
        .company-info {
            float: right;
            text-align: right;
            font-size: 10px;
            color: #666;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }
        th {
            background-color: #f4f4f4;
            color: #5a4fcf;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 10px;
        }
        .image-cell {
            width: 80px;
            text-align: center;
        }
        .img-preview {
            width: 60px;
            height: 40px;
            object-fit: cover;
            border-radius: 4px;
        }
        .footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 50px;
            text-align: center;
            font-size: 10px;
            color: #999;
            border-top: 1px solid #ddd;
            padding-top: 10px;
        }
        .watermark {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 100px;
            color: rgba(90, 79, 207, 0.05);
            font-weight: bold;
            z-index: -1000;
            white-space: nowrap;
        }
        .badge {
            padding: 3px 6px;
            border-radius: 4px;
            color: white;
            font-size: 9px;
            font-weight: bold;
        }
        .badge-libre { background-color: #22c55e; }
        .badge-occupe { background-color: #ef4444; }
        .badge-vendu { background-color: #3b82f6; }
    </style>
</head>
<body>
    <div class="watermark">RIAD IMMOBILIER</div>

    <div class="header">
        <div class="logo">RIAD IMMOBILIER</div>
        <div class="company-info">
            Riad Immobilier SA<br>
            Abidjan, Côte d'Ivoire<br>
            contact@riad-immo.com<br>
            +225 07 07 07 07 07
        </div>
        <div style="clear: both;"></div>
    </div>

    <h2 style="color: #5a4fcf; margin-bottom: 5px;">Liste des Logements</h2>
    <p style="font-size: 10px; color: #666; margin-bottom: 20px;">
        Généré le {{ date('d/m/Y à H:i') }}
    </p>

    <table>
        <thead>
            <tr>
                <th>Réf</th>
                <th>Image</th>
                <th>Désignation</th>
                <th>Localisation</th>
                <th>Type</th>
                <th>Superficie</th>
                <th>Prix / Loyer</th>
                <th>Statut</th>
            </tr>
        </thead>
        <tbody>
            @foreach($logements as $logement)
            <tr>
                <td>#{{ $logement->id }}</td>
                <td class="image-cell">
                    @if($logement->image)
                        <img src="{{ public_path('storage/' . $logement->image) }}" class="img-preview" alt="">
                    @else
                        <span style="color: #ccc; font-size: 9px;">Aucune image</span>
                    @endif
                </td>
                <td>
                    <b>{{ $logement->titre }}</b><br>
                    <span style="font-size: 9px; color: #666;">{{ ucfirst($logement->categorie) }}</span>
                </td>
                <td>
                    {{ $logement->ville }}<br>
                    <span style="font-size: 9px; color: #666;">{{ $logement->commune }}</span>
                </td>
                <td>{{ $logement->type_maison }}</td>
                <td>{{ $logement->superficie }} m²</td>
                <td style="font-weight: bold; color: #5a4fcf;">
                    {{ number_format($logement->prix, 0, ',', ' ') }} FCFA
                </td>
                <td>
                    <span class="badge badge-{{ $logement->statut }}">
                        {{ strtoupper($logement->statut) }}
                    </span>
                </td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Riad Immobilier - Gestion Immobilière Professionnelle<br>
        Document généré automatiquement. © {{ date('Y') }} Riad Immo.
    </div>
</body>
</html>
