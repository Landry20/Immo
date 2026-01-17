<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Reçu de Paiement - #{{ $prestation->id }}</title>
    <style>
        @page { margin: 0cm 0cm; }
        body { 
            font-family: 'Helvetica', sans-serif; 
            color: #1e293b; 
            margin: 0;
            padding: 1.5cm;
            background: #fff;
            font-size: 13px;
        }
        .watermark {
            position: fixed;
            bottom: 4cm;
            left: 2cm;
            width: 100%;
            z-index: -1000;
            opacity: 0.04;
            transform: rotate(-30deg);
            font-size: 120px;
            font-weight: bold;
            color: #000;
        }
        .header { 
            border-bottom: 2px solid #7c3aed; 
            padding-bottom: 15px; 
            margin-bottom: 25px;
        }
        .agency-name { 
            font-size: 22px; 
            font-weight: 800; 
            color: #7c3aed; 
            text-transform: uppercase;
        }
        .title-box { text-align: center; margin-bottom: 20px; }
        .title { font-size: 20px; font-weight: bold; color: #1e293b; }
        
        .grid { width: 100%; margin-bottom: 20px; border-collapse: collapse; }
        .grid td { vertical-align: top; padding: 10px; background: #f8fafc; border-radius: 8px; border: 5px solid white; }
        
        .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .table th { background: #7c3aed; color: white; padding: 10px; text-align: left; }
        .table td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
        
        .total-section { float: right; width: 250px; margin-top: 10px; }
        .total-row { padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
        .label { float: left; color: #64748b; font-weight: bold; }
        .value { float: right; font-weight: bold; }
        .grand-total { 
            margin-top: 10px;
            padding: 12px;
            background: #f5f3ff;
            color: #7c3aed;
            font-size: 18px;
            border-radius: 10px;
        }
        
        .stamp {
            float: left;
            margin-top: 20px;
            border: 3px solid #10b981;
            color: #10b981;
            padding: 10px 20px;
            font-weight: 900;
            text-transform: uppercase;
            font-size: 24px;
            transform: rotate(-10deg);
            border-radius: 10px;
        }
        .clear { clear: both; }
        .footer { font-size: 9px; text-align: center; color: #94a3b8; margin-top: 50px; }
    </style>
</head>
<body>
    <div class="watermark">PAIEMENT REÇU</div>

    <div class="header">
        <div class="agency-name">AGENCE RIAD IMMOBILIER</div>
        <div style="font-size: 10px; color: #64748b;">Réf: #{{ str_pad($prestation->id, 6, '0', STR_PAD_LEFT) }}</div>
    </div>

    <div class="title-box">
        <div class="title">REÇU DE PAIEMENT</div>
        <div style="color: #64748b;">Date: {{ \Carbon\Carbon::parse($prestation->date_entree)->format('d/m/Y') }}</div>
    </div>

    <table class="grid">
        <tr>
            <td width="50%">
                <strong style="color: #7c3aed; font-size: 10px; text-transform: uppercase;">Locataire</strong><br>
                <strong>{{ $prestation->lokataire->nom_complet }}</strong><br>
                {{ $prestation->lokataire->contact }}
            </td>
            <td width="50%">
                <strong style="color: #7c3aed; font-size: 10px; text-transform: uppercase;">Logement</strong><br>
                <strong>{{ $prestation->logement->nom }}</strong><br>
                {{ $prestation->logement->adresse }}
            </td>
        </tr>
    </table>

    <table class="table">
        <thead>
            <tr>
                <th>Désignation</th>
                <th align="right">Montant</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>{{ $prestation->libelle_prestation }}</td>
                <td align="right">{{ number_format($prestation->montant, 0, ',', ' ') }} FCFA</td>
            </tr>
            @if($prestation->tax_amount > 0)
            <tr>
                <td style="color: #64748b;">Frais / Taxes inclus</td>
                <td align="right" style="color: #64748b;">{{ number_format($prestation->tax_amount, 0, ',', ' ') }} FCFA</td>
            </tr>
            @endif
        </tbody>
    </table>

    <div class="total-section">
        <div class="grand-total">
            <span style="font-size: 12px; color: #7c3aed; font-weight: bold; display: block; margin-bottom: 5px;">Total Payé</span>
            <strong>{{ number_format($prestation->montant, 0, ',', ' ') }} FCFA</strong>
        </div>
    </div>

    <div class="stamp">VALIDE / PAYÉ</div>
    <div class="clear"></div>

    <div class="footer">
        AGENCE RIAD IMMOBILIER - Document électronique original.<br>
        Merci de votre confiance. Généré le {{ now()->format('d/m/Y à H:i') }}
    </div>
</body>
</html>
