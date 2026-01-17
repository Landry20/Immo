<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Décompte de Gestion - {{ $id }}</title>
    <style>
        @page { margin: 0cm 0cm; }
        body { 
            font-family: 'Helvetica', sans-serif; 
            color: #1e293b; 
            line-height: 1.6; 
            margin: 0;
            padding: 2cm;
            background: #fff;
        }
        .watermark {
            position: fixed;
            bottom: 5cm;
            left: 2cm;
            width: 100%;
            z-index: -1000;
            opacity: 0.05;
            transform: rotate(-45deg);
            font-size: 80px;
            font-weight: bold;
            color: #000;
            text-align: center;
        }
        .header { 
            position: relative;
            margin-bottom: 30px; 
            border-bottom: 4px solid #2563eb; 
            padding-bottom: 20px; 
        }
        .agency-name { 
            font-size: 26px; 
            font-weight: 900; 
            color: #2563eb; 
            text-transform: uppercase;
        }
        .title-box {
            text-align: center;
            margin-bottom: 30px;
        }
        .title { 
            font-size: 22px; 
            font-weight: 800; 
            color: #1e293b;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .period { color: #2563eb; font-weight: bold; }

        .info-table { width: 100%; margin-bottom: 30px; }
        .info-table td { vertical-align: top; padding: 10px; background: #f8fafc; border-radius: 10px; }

        .data-table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 30px; 
            font-size: 13px;
        }
        .data-table th { 
            background: #2563eb; 
            color: white; 
            padding: 12px; 
            text-align: left;
            border: 1px solid #2563eb;
        }
        .data-table td { 
            padding: 12px; 
            border: 1px solid #e2e8f0;
        }
        .total-row { 
            background: #f1f5f9; 
            font-weight: bold;
        }

        .summary-wrapper {
            float: right;
            width: 320px;
            margin-top: 20px;
        }
        .summary-card {
            background: #eff6ff;
            border: 2px solid #2563eb;
            padding: 20px;
            border-radius: 15px;
        }
        .summary-item { margin-bottom: 10px; overflow: hidden; }
        .summary-label { float: left; font-weight: bold; color: #64748b; }
        .summary-value { float: right; font-weight: bold; }
        .net-to-pay { 
            margin-top: 15px;
            padding-top: 15px;
            border-top: 2px dashed #2563eb;
            font-size: 18px;
            color: #1e40af;
        }

        .signature-section { margin-top: 80px; clear: both; }
        .sign-area {
            border: 1px dashed #cbd5e1;
            height: 100px;
            margin-top: 10px;
            border-radius: 10px;
        }
        .clear { clear: both; }

        .footer { 
            position: fixed;
            bottom: 1cm;
            left: 2cm;
            right: 2cm;
            font-size: 9px; 
            text-align: center; 
            color: #94a3b8; 
            border-top: 1px solid #f1f5f9;
            padding-top: 10px;
        }
    </style>
</head>
<body>
    <div class="watermark">DÉCOMPTE DE GESTION</div>

    <div class="header">
        <div class="agency-name">{{ $agence_nom }}</div>
    </div>

    <div class="title-box">
        <div class="title">Rapport de Gestion Périodique</div>
        <div class="period">Période : {{ $periode }}</div>
    </div>

    <table class="info-table">
        <tr>
            <td width="55%">
                <strong style="color: #64748b; font-size: 11px; text-transform: uppercase;">Propriétaire</strong><br>
                <span style="font-size: 18px; font-weight: bold;">{{ $proprietaire_nom }}</span><br>
                {{ $proprietaire_adresse }}
            </td>
            <td width="45%" align="right">
                <strong style="color: #64748b; font-size: 11px; text-transform: uppercase;">Détails</strong><br>
                Date : <strong>{{ $date }}</strong><br>
                Réf : <strong>#DEC-{{ $id }}</strong>
            </td>
        </tr>
    </table>

    <table class="data-table">
        <thead>
            <tr>
                <th>Bien Immobilier</th>
                <th>Locataire</th>
                <th align="right">Loyer Encaissé</th>
                <th align="right">Commissions</th>
                <th align="right">Net</th>
            </tr>
        </thead>
        <tbody>
            @foreach($items as $item)
            <tr>
                <td>{{ $item['bien'] }}</td>
                <td>{{ $item['locataire'] }}</td>
                <td align="right">{{ number_format($item['loyer'], 0, ',', ' ') }}</td>
                <td align="right">{{ number_format($item['com_agence'], 0, ',', ' ') }}</td>
                <td align="right"><strong>{{ number_format($item['net'], 0, ',', ' ') }}</strong></td>
            </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr class="total-row">
                <td colspan="2">TOTAUX GÉNÉRAUX</td>
                <td align="right">{{ number_format($total_loyer, 0, ',', ' ') }}</td>
                <td align="right">{{ number_format($total_com, 0, ',', ' ') }}</td>
                <td align="right" style="color: #2563eb;">{{ number_format($total_net, 0, ',', ' ') }}</td>
            </tr>
        </tfoot>
    </table>

    <div class="summary-wrapper" style="float: right;">
        <div class="summary-card">
            <div class="summary-item">
                <span class="summary-label">Total Recettes :</span>
                <span class="summary-value">{{ number_format($total_loyer, 0, ',', ' ') }} FCFA</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Honoraires Gestion :</span>
                <span class="summary-value" style="color: #ef4444;">- {{ number_format($total_com, 0, ',', ' ') }} FCFA</span>
            </div>
            <div class="summary-item net-to-pay">
                <span class="summary-label">NET À REVERSER :</span>
                <span class="summary-value">{{ number_format($total_net, 0, ',', ' ') }} FCFA</span>
            </div>
        </div>
    </div>

    <div class="signature-section">
        <div style="float: right; width: 250px; text-align: center;">
            <strong style="color: #2563eb;">La Direction</strong>
            <div class="sign-area"></div>
            <span style="font-size: 9px; color: #94a3b8;">Cachet et Signature autorisée</span>
        </div>
        <div class="clear"></div>
    </div>

    <div class="footer">
        Document confidentiel édité par {{ $agence_nom }}. L'exactitude des données est garantie sous réserve de vérification bancaire.
        <br>
        Plateforme Saas Immobilière - Propulsé par Black Agence.
    </div>
</body>
</html>
