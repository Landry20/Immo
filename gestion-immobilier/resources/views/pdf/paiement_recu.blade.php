<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Reçu de Paiement</title>
    <style>
        body { font-family: 'Helvetica', sans-serif; font-size: 12px; color: #333; }
        .header { text-align: center; margin-bottom: 40px; }
        .logo { font-size: 24px; font-weight: bold; color: #1a56db; text-transform: uppercase; }
        .title { font-size: 18px; font-weight: bold; margin-top: 10px; margin-bottom: 5px; }
        .ref { color: #888; font-size: 10px; }
        
        .box { border: 1px solid #ddd; padding: 15px; border-radius: 5px; background: #fafafa; margin-bottom: 20px; }
        .row { display: flex; justify-content: space-between; margin-bottom: 5px; }
        .label { font-weight: bold; color: #555; }
        
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { background: #1a56db; color: white; padding: 10px; text-align: left; }
        td { padding: 10px; border-bottom: 1px solid #eee; }
        
        .total-box { margin-top: 30px; float: right; width: 40%; }
        .total-row { display: flex; justify-content: space-between; padding: 5px 0; }
        .grand-total { font-size: 16px; font-weight: bold; border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; color: #1a56db; }
        
        .footer { position: fixed; bottom: 0; left: 0; right: 0; text-align: center; font-size: 10px; color: #aaa; border-top: 1px solid #eee; padding-top: 10px; }
        .stamp { text-align: center; margin-top: 50px; border: 2px dashed #1a56db; color: #1a56db; padding: 10px; width: 150px; transform: rotate(-5deg); font-weight: bold; float: right; border-radius: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">AGENCE RIAD IMMOBILIER</div>
        <div class="title">REÇU DE PAIEMENT</div>
        <div class="ref">Réf: PAY-{{ str_pad($prestation->id, 6, '0', STR_PAD_LEFT) }}-{{ now()->format('Y') }}</div>
    </div>

    <table style="width: 100%; margin-bottom: 30px;">
        <tr>
            <td style="width: 50%; vertical-align: top; border: none;">
                <div class="box">
                    <div style="font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">LOCATAIRE</div>
                    <div>{{ $prestation->lokataire->nom_complet }}</div>
                    <div>{{ $prestation->lokataire->contact }}</div>
                    <div>{{ $prestation->lokataire->email }}</div>
                </div>
            </td>
            <td style="width: 50%; vertical-align: top; border: none;">
                <div class="box">
                    <div style="font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">PROPRIÉTÉ</div>
                    <div>{{ $prestation->logement->titre }}</div>
                    <div>{{ $prestation->logement->ville }}, {{ $prestation->logement->commune }}</div>
                    <div>Propriétaire: {{ $prestation->proprietaire->nom_complet }}</div>
                </div>
            </td>
        </tr>
    </table>

    <div class="box">
        <table>
            <thead>
                <tr>
                    <th>Désignation</th>
                    <th style="text-align: right;">Montant</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>{{ $prestation->libelle_prestation }}</td>
                    <td style="text-align: right;">{{ number_format($prestation->montant, 0, ',', ' ') }} FCFA</td>
                </tr>
                @if($prestation->tax_amount > 0)
                <tr>
                    <td>Taxes incluses</td>
                    <td style="text-align: right;">{{ number_format($prestation->tax_amount, 0, ',', ' ') }} FCFA</td>
                </tr>
                @endif
                @if($prestation->commission_amount > 0)
                <tr>
                    <td>Commission Agence ({{ $prestation->commission_percentage }}%)</td>
                    <td style="text-align: right;">{{ number_format($prestation->commission_amount, 0, ',', ' ') }} FCFA</td>
                </tr>
                @endif
            </tbody>
        </table>
    </div>

    <div class="total-box">
        <div class="total-row">
            <span class="label">Sous-total :</span>
            <span>{{ number_format($prestation->montant, 0, ',', ' ') }} FCFA</span>
        </div>
        <div class="total-row grand-total">
            <span class="label">TOTAL PAYÉ :</span>
            <span>{{ number_format($prestation->montant + ($prestation->commission_amount ?? 0) - ($prestation->commission_amount ?? 0), 0, ',', ' ') }} FCFA</span> 
            {{-- Le total payé par le locataire est généralement le montant du loyer. La commission est souvent incluse ou déduite côté proprio, ou en sus? 
                 Selon la demande: "10% dans le loyer pour la commission". Donc la commission est une part du loyer, pas en plus pour le locataire.
                 Le locataire paie le Montant. 
                 Si les taxes sont "à payer dans les loyers", c'est inclus ou en plus ?
                 On va assumer que le montant affiché au locataire est le montant total versé.
            --}}
        </div>
        <div style="font-size: 10px; margin-top: 5px; font-style: italic; text-align: right;">
            Date de paiement: {{ \Carbon\Carbon::parse($prestation->date_entree)->format('d/m/Y') }}
        </div>
    </div>

    <div class="stamp">
        PAYÉ
        <div style="font-size: 10px; margin-top: 5px;">{{ now()->format('d/m/Y') }}</div>
    </div>

    <div class="footer">
        AGENCE RIAD IMMOBILIER - Gestion Locative & Transactions<br>
        Merci de votre confiance.
    </div>
</body>
</html>
