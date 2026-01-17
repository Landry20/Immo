<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Quittance de Loyer - {{ $numero }}</title>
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
            font-size: 100px;
            font-weight: bold;
            color: #000;
            text-align: center;
        }
        .header { 
            position: relative;
            margin-bottom: 40px; 
            border-bottom: 4px solid #7c3aed; 
            padding-bottom: 20px; 
        }
        .logo-container {
            float: left;
            width: 70%;
        }
        .agency-info {
            float: right;
            width: 30%;
            text-align: right;
            font-size: 11px;
            color: #64748b;
        }
        .agency-name { 
            font-size: 28px; 
            font-weight: 900; 
            color: #7c3aed; 
            text-transform: uppercase;
            letter-spacing: -1px;
        }
        .title-box {
            background: #f8fafc;
            padding: 20px;
            text-align: center;
            border-radius: 15px;
            margin-bottom: 30px;
            border: 1px solid #e2e8f0;
        }
        .title { 
            font-size: 24px; 
            font-weight: 800; 
            color: #1e293b;
            margin-bottom: 5px;
        }
        .ref { font-size: 14px; color: #7c3aed; font-weight: bold; }
        
        .content { margin-bottom: 40px; font-size: 15px; }
        .section { margin-bottom: 25px; }
        .highlight-box {
            background: #f5f3ff;
            border-left: 5px solid #7c3aed;
            padding: 20px;
            margin: 20px 0;
            border-radius: 0 10px 10px 0;
        }
        .label { font-weight: bold; color: #64748b; width: 160px; display: inline-block; }
        
        .table-totals {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
        }
        .table-totals td { padding: 12px; border-bottom: 1px solid #f1f5f9; }
        .total-row { font-size: 18px; font-weight: bold; color: #7c3aed; background: #fdfeff; }

        .signature-section {
            margin-top: 60px;
            width: 100%;
        }
        .sign-box {
            float: right;
            width: 250px;
            text-align: center;
        }
        .sign-area {
            border: 1px dashed #cbd5e1;
            height: 120px;
            margin-top: 10px;
            border-radius: 10px;
            background: #fafafa;
        }
        .clear { clear: both; }

        .footer { 
            position: fixed;
            bottom: 1.5cm;
            left: 2cm;
            right: 2cm;
            border-top: 1px solid #e2e8f0; 
            padding-top: 15px; 
            font-size: 10px; 
            text-align: center; 
            color: #94a3b8; 
        }
    </style>
</head>
<body>
    <div class="watermark">QUITTANCE ORIGINAL</div>

    <div class="header">
        <div class="logo-container">
            <div class="agency-name">{{ $agence_nom }}</div>
        </div>
        <div class="agency-info">
            {{ $agence_adresse }}<br>
            Contact: {{ $agence_contact }}
        </div>
        <div class="clear"></div>
    </div>

    <div class="title-box">
        <div class="title">QUITTANCE DE LOYER</div>
        <div class="ref">N° {{ $numero }}</div>
    </div>

    <div class="content">
        <p>Je soussigné, <strong>{{ $agence_nom }}</strong>, certifie avoir reçu de :</p>
        
        <div class="highlight-box">
            M/Mme <span style="font-size: 20px; font-weight: bold; color: #7c3aed;">{{ $locataire_nom }}</span>
        </div>

        <p>La somme totale de : <strong>{{ number_format($montant, 0, ',', ' ') }} FCFA</strong></p>
        <p>Au titre du loyer et des charges pour la période du : <strong>{{ $periode }}</strong></p>

        <div class="section">
            <table class="table-totals">
                <tr>
                    <td class="label">Adresse du bien</td>
                    <td><strong>{{ $bien_adresse }}</strong></td>
                </tr>
                <tr>
                    <td class="label">Loyer Principal (nu)</td>
                    <td>{{ number_format($loyer_nu, 0, ',', ' ') }} FCFA</td>
                </tr>
                <tr>
                    <td class="label">Charges / Provision</td>
                    <td>{{ number_format($charges, 0, ',', ' ') }} FCFA</td>
                </tr>
                <tr class="total-row">
                    <td>TOTAL PAYÉ</td>
                    <td>{{ number_format($montant, 0, ',', ' ') }} FCFA</td>
                </tr>
            </table>
        </div>

        <p style="font-size: 12px; font-style: italic; color: #64748b;">
            Cette quittance annule tout reçu à valoir qui aurait pu être délivré précédemment pour la même période. 
            Elle ne libère pas le locataire d'éventuels loyers antérieurs impayés.
        </p>
    </div>

    <div class="signature-section">
        <div style="float: left; font-size: 13px;">
            Fait à {{ $ville }},<br>
            Le {{ $date }}
        </div>
        <div class="sign-box">
            <strong style="color: #7c3aed;">Le Gestionnaire</strong>
            <div class="sign-area">
                <br><br>
                <span style="font-size: 10px; color: #cbd5e1;">(Cachet et Signature)</span>
            </div>
        </div>
        <div class="clear"></div>
    </div>

    <div class="footer">
        Document généré par la plateforme {{ $agence_nom }} - Solution de Gestion Immobilière Innovante.
        <br>
        © {{ date('Y') }} Tous droits réservés.
    </div>
</body>
</html>
