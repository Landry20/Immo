<!DOCTYPE html>
<html>
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Historique des Payouts</title>
    <style>
        body { font-family: sans-serif; font-size: 12px; color: #333; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #ddd; padding-bottom: 10px; }
        .logo { font-size: 20px; font-weight: bold; color: #2563eb; }
        .title { font-size: 18px; font-weight: bold; margin-top: 5px; }
        .filters { margin-bottom: 20px; background: #f3f4f6; padding: 10px; border-radius: 5px; }
        .filter-item { margin-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f3f4f6; font-weight: bold; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .badge { padding: 4px 8px; border-radius: 12px; font-size: 10px; color: white; display: inline-block; }
        .badge-actif { background-color: #10b981; }
        .badge-en_attente { background-color: #f59e0b; }
        .footer { position: fixed; bottom: 0; width: 100%; text-align: center; font-size: 10px; color: #666; padding: 10px 0; border-top: 1px solid #ddd; }
        
        .summary-box { float: right; width: 200px; margin-bottom: 20px; border: 1px solid #ddd; padding: 10px; }
        .summary-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-weight: bold; }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">AGENCE RIAD IMMOBILIER</div>
        <div class="title">HISTORIQUE DES PAYOUTS</div>
        <div>Date d'export: {{ date('d/m/Y H:i') }}</div>
    </div>

    <div class="filters">
        <strong>Filtres appliqués :</strong><br>
        Ville : {{ $filters['ville'] }} | Commune : {{ $filters['commune'] }}<br>
        Période : {{ $filters['periode'] }}<br>
        Statut : {{ $filters['statut'] == 'all' ? 'Tous' : ($filters['statut'] == 'paid' ? 'Payés' : 'Impayés') }}
    </div>

    @php
        $totalMontant = 0;
        $totalCommission = 0;
    @endphp

    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Locataire</th>
                <th>Logement</th>
                <th>Désignation</th>
                <th class="text-right">Montant</th>
                <th class="text-right">Commission</th>
                <th class="text-center">Statut</th>
            </tr>
        </thead>
        <tbody>
            @forelse($prestations as $prestation)
                @php
                    $totalMontant += $prestation->montant;
                    $totalCommission += $prestation->commission_amount ?? 0;
                @endphp
                <tr>
                    <td>{{ \Carbon\Carbon::parse($prestation->date_entree)->format('d/m/Y') }}</td>
                    <td>{{ $prestation->lokataire->nom_complet ?? '-' }}</td>
                    <td>{{ $prestation->logement->titre ?? '-' }} ({{ $prestation->logement->ville ?? '' }})</td>
                    <td>{{ $prestation->libelle_prestation }}</td>
                    <td class="text-right">{{ number_format($prestation->montant, 0, ',', ' ') }} F</td>
                    <td class="text-right">{{ number_format($prestation->commission_amount ?? 0, 0, ',', ' ') }} F</td>
                    <td class="text-center">
                        <span class="badge badge-{{ $prestation->statut }}">
                            {{ $prestation->statut === 'actif' ? 'Payé' : 'En attente' }}
                        </span>
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" class="text-center">Aucune prestation trouvée pour ces critères.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div style="margin-top: 20px; page-break-inside: avoid;">
        <table style="width: 300px; margin-left: auto;">
            <tr>
                <th colspan="2">RÉSUMÉ FINANCIER</th>
            </tr>
            <tr>
                <td>Total Encaissé</td>
                <td class="text-right"><strong>{{ number_format($totalMontant, 0, ',', ' ') }} F</strong></td>
            </tr>
            <tr>
                <td>Total Commissions</td>
                <td class="text-right"><strong>{{ number_format($totalCommission, 0, ',', ' ') }} F</strong></td>
            </tr>
            <tr>
                <td>Nombre de transaction</td>
                <td class="text-right">{{ count($prestations) }}</td>
            </tr>
        </table>
    </div>

    <div class="footer">
        Document généré automatiquement par le système Riad Immobilier.<br>
        Page <span class="page-number"></span>
    </div>

    <script type="text/php">
        if (isset($pdf)) {
            $pdf->page_script('
                $font = $fontMetrics->get_font("Arial, Helvetica, sans-serif", "normal");
                $pdf->text(270, 820, "Page $PAGE_NUM / $PAGE_COUNT", $font, 10);
            ');
        }
    </script>
</body>
</html>
