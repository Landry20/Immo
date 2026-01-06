<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport d'État des Lieux #{{ $etat->id }}</title>
    <style>
        body { font-family: sans-serif; color: #333; line-height: 1.6; }
        .header { text-align: center; margin-bottom: 30px; }
        .header h1 { margin: 0; color: #1a56db; }
        .section { margin-bottom: 20px; }
        .section-title { font-weight: bold; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px; text-transform: uppercase; font-size: 14px; }
        .grid { display: block; }
        .col { width: 48%; display: inline-block; vertical-align: top; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        table th, table td { border: 1px solid #eee; padding: 10px; text-align: left; }
        table th { background-color: #f9fafb; font-weight: bold; }
        .totals { margin-top: 20px; text-align: right; }
        .totals-row { margin-bottom: 5px; }
        .totals-label { font-weight: bold; display: inline-block; width: 250px; }
        .totals-value { display: inline-block; width: 120px; }
        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #666; }
        .highlight { color: #1a56db; font-weight: bold; font-size: 18px; }
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
        .badge-entree { background-color: #def7ec; color: #03543f; }
        .badge-sortie { background-color: #fde8e8; color: #9b1c1c; }
    </style>
</head>
<body>
    <div class="header">
        <h1>CONSTAT D'ÉTAT DES LIEUX</h1>
        <p>Rapport #{{ $etat->id }} - Type: <span class="badge badge-{{ $etat->type }}">{{ $etat->type }}</span></p>
        <p>Date du constat: {{ $etat->date_constat->format('d/m/Y') }}</p>
    </div>

    <div class="section">
        <div class="col">
            <div class="section-title">Logement</div>
            <p>
                <strong>{{ $etat->logement->titre }}</strong><br>
                {{ $etat->logement->adresse }}<br>
                {{ $etat->logement->commune }}, {{ $etat->logement->ville }}
            </p>
        </div>
        <div class="col" style="margin-left: 4%">
            <div class="section-title">Locataire</div>
            <p>
                <strong>{{ $etat->lokataire->nom_complet }}</strong><br>
                Contact: {{ $etat->lokataire->numero }}<br>
                Propriétaire: {{ $etat->logement->proprietaire->nom_complet ?? 'N/A' }}
            </p>
        </div>
    </div>

    @if($etat->commentaire)
    <div class="section">
        <div class="section-title">Observations générales</div>
        <p>{{ $etat->commentaire }}</p>
    </div>
    @endif

    <div class="section">
        <div class="section-title">Détails de l'inspection</div>
        <table>
            <thead>
                <tr>
                    <th>Pièce / Élément</th>
                    <th>État</th>
                    <th>Observations</th>
                    <th style="text-align: right;">Réparation (FCFA)</th>
                </tr>
            </thead>
            <tbody>
                @foreach($etat->items as $item)
                <tr>
                    <td>{{ $item['piece'] }}</td>
                    <td>{{ $item['etat'] }}</td>
                    <td>{{ $item['commentaire'] ?? '-' }}</td>
                    <td style="text-align: right;">{{ isset($item['prix_arrangement']) ? number_format($item['prix_arrangement'], 0, ',', ' ') : '0' }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="totals">
        <div class="totals-row">
            <span class="totals-label">Total des réparations à effectuer :</span>
            <span class="totals-value">{{ number_format($etat->montant_total_reparation, 0, ',', ' ') }} FCFA</span>
        </div>
        
        @php
            $location = $etat->location;
            $caution = $location ? ($location->montant_loyer * ($etat->logement->mois_caution ?? 0)) : ($etat->logement->prix * ($etat->logement->mois_caution ?? 0));
        @endphp

        <div class="totals-row">
            <span class="totals-label">Caution versée initialement :</span>
            <span class="totals-value">{{ number_format($caution, 0, ',', ' ') }} FCFA</span>
        </div>

        @if($etat->caution_remboursee)
        <div class="totals-row">
            <span class="totals-label" style="color: #057a55;">Caution déjà remboursée :</span>
            <span class="totals-value" style="color: #057a55;">OUI</span>
        </div>
        @else
        <div class="totals-row" style="margin-top: 10px; border-top: 2px solid #1a56db; padding-top: 10px;">
            @if($etat->reste_a_payer > 0)
                <span class="totals-label highlight">Reste à payer par le locataire :</span>
                <span class="totals-value highlight">{{ number_format($etat->reste_a_payer, 0, ',', ' ') }} FCFA</span>
            @else
                <span class="totals-label highlight" style="color: #057a55;">Caution à restituer (net) :</span>
                <span class="totals-value highlight" style="color: #057a55;">{{ number_format(abs($etat->reste_a_payer), 0, ',', ' ') }} FCFA</span>
            @endif
        </div>
        @endif
    </div>

    <div class="footer">
        <p>Ce rapport d'état des lieux constitue un document contractuel faisant foi entre les parties.</p>
        <p>Fait à {{ $etat->logement->ville }}, le {{ date('d/m/Y') }}</p>
    </div>
</body>
</html>
