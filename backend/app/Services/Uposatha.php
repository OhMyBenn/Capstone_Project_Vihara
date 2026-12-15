<?php

namespace App\Services;

use Carbon\CarbonImmutable;

class Uposatha
{
    /** Cue It and Cap Go follow the first and fifteenth lunar dates, including leap months. */
    public static function dates(string $start): array
    {
        $today = CarbonImmutable::today();
        $from = max($start, $today->subYear()->startOfYear()->toDateString());
        $until = $today->addYears(2)->endOfYear()->toDateString();
        $months = json_decode(file_get_contents(database_path('cue-it.json')), true, flags: JSON_THROW_ON_ERROR);
        $dates = [];
        $earliest = CarbonImmutable::parse($from)->subDays(14)->toDateString();
        foreach ($months as $first) {
            if ($first < $earliest) {
                continue;
            }
            if ($first > $until) {
                break;
            }
            $fifteenth = CarbonImmutable::parse($first)->addDays(14)->toDateString();
            foreach ([$first => 'Cue It', $fifteenth => 'Cap Go'] as $date => $phase) {
                if ($date >= $from && $date <= $until) {
                    $dates[] = compact('date', 'phase');
                }
            }
        }

        return $dates;
    }
}
