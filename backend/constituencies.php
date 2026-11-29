<?php
declare(strict_types=1);

function constituencyBoundaries(): array
{
    static $boundaries;
    return $boundaries ??= json_decode(gzdecode(file_get_contents(__DIR__ . '/data/tamil-nadu-assembly.json.gz')), true, flags: JSON_THROW_ON_ERROR);
}

function insideRing(array $ring, float $longitude, float $latitude): bool
{
    $inside = false;
    for ($i = 0, $j = count($ring) - 1; $i < count($ring); $j = $i++) {
        [$x1, $y1] = $ring[$i];
        [$x2, $y2] = $ring[$j];
        if (($y1 > $latitude) !== ($y2 > $latitude)
            && $longitude < ($x2 - $x1) * ($latitude - $y1) / ($y2 - $y1) + $x1) {
            $inside = !$inside;
        }
    }
    return $inside;
}

function constituencyAt(float $latitude, float $longitude): ?int
{
    $matches = [];
    foreach (constituencyBoundaries() as $boundary) {
        [$west, $south, $east, $north] = $boundary['bounds'];
        if ($latitude < $south || $latitude > $north || $longitude < $west || $longitude > $east) continue;
        foreach ($boundary['polygons'] as $polygon) {
            if (!insideRing($polygon[0], $longitude, $latitude)) continue;
            foreach (array_slice($polygon, 1) as $hole) {
                if (insideRing($hole, $longitude, $latitude)) continue 2;
            }
            $matches[] = $boundary['number'];
            break;
        }
    }
    return count($matches) === 1 ? $matches[0] : null;
}
