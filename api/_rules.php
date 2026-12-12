<?php
declare(strict_types=1);
require_once __DIR__ . '/_db.php';

// Helper: all grading rules live here. Never called directly.
// Scale: 1.0 is the best grade, 5.0 is failing.

const GRADE_BEST = 1.0;
const GRADE_FAIL = 5.0;
const LATIN_HONORS_MAX_SUBJECT_GRADE = 2.0;

function validate_grade(mixed $grade): float {
    if (!is_numeric($grade)) {
        json_response(422, ['error' => 'Grade must be a number from 1.0 to 5.0 with at most one decimal place.']);
    }
    $value = (float)$grade;
    if (!is_finite($value) || $value < GRADE_BEST || $value > GRADE_FAIL
        || abs($value * 10 - round($value * 10)) > 0.0000001) {
        json_response(422, ['error' => 'Grade must be a number from 1.0 to 5.0 with at most one decimal place.']);
    }
    return round($value, 1);
}

function validate_units(mixed $units): int {
    if (!is_numeric($units)) {
        json_response(422, ['error' => 'Units must be a positive whole number.']);
    }
    $value = (float)$units;
    if (!is_finite($value) || $value <= 0 || floor($value) !== $value || $value > PHP_INT_MAX) {
        json_response(422, ['error' => 'Units must be a positive whole number.']);
    }
    return (int)$value;
}

function student_exists(int $studentId): bool {
    $stmt = db()->prepare('SELECT 1 FROM students WHERE student_id = ?');
    $stmt->execute([$studentId]);
    return (bool)$stmt->fetchColumn();
}

// GWA = sum(units x grade) / sum(units)
function compute_gwa(array $grades): float {
    $totalUnits = 0;
    $weighted = 0.0;
    foreach ($grades as $g) {
        $totalUnits += (int)$g['units'];
        $weighted   += (int)$g['units'] * (float)$g['grade'];
    }
    return $totalUnits > 0 ? round($weighted / $totalUnits, 1) : 0.0;
}

// Returns the highest honor the student qualifies for, or the reasons they do not.
function evaluate_honors(array $grades, array $criteria): array {
    if (count($grades) === 0) {
        return ['gwa' => 0.0, 'honor' => null, 'eligible' => false,
                'reasons' => ['No grades have been recorded yet.']];
    }
    if (count($criteria) === 0) {
        return ['gwa' => compute_gwa($grades), 'honor' => null, 'eligible' => false,
                'reasons' => ['The Registrar has not set any honors criteria.']];
    }

    $gwa = compute_gwa($grades);

    $honorOrder = ['Summa Cum Laude', 'Magna Cum Laude', 'Cum Laude'];
    $orderedCriteria = [];
    foreach ($honorOrder as $honorName) {
        foreach ($criteria as $criterion) {
            if (strcasecmp(trim((string)$criterion['honor_name']), $honorName) === 0) {
                $orderedCriteria[] = $criterion;
                break;
            }
        }
    }

    if (count($orderedCriteria) === 0) {
        return [
            'gwa' => $gwa,
            'honor' => null,
            'eligible' => false,
            'reasons' => ['The Registrar has not configured Summa Cum Laude, Magna Cum Laude, or Cum Laude criteria.'],
        ];
    }

    $reasonsForCriterion = static function (array $criterion) use ($gwa, $grades): array {
        $min = (float)$criterion['minimum_gwa'];
        $max = (float)$criterion['maximum_gwa'];
        $lowest = LATIN_HONORS_MAX_SUBJECT_GRADE;
        $reasons = [];

        if ($gwa < $min || $gwa > $max) {
            $gwaDisplay = number_format($gwa, 1, '.', '');
            $minDisplay = number_format($min, 1, '.', '');
            $maxDisplay = number_format($max, 1, '.', '');
            $reasons[] = "Your GWA is equal to $gwaDisplay, which is outside the range of $minDisplay to $maxDisplay to qualify for {$criterion['honor_name']}.";
        }
        foreach ($grades as $grade) {
            if ((float)$grade['grade'] > $lowest) {
                $gradeDisplay = number_format((float)$grade['grade'], 1, '.', '');
                $lowestDisplay = number_format($lowest, 1, '.', '');
                $reasons[] = "Your {$grade['subject']} subject has a grade of $gradeDisplay, which exceeds the lowest grade allowed $lowestDisplay to qualify for Latin Honors.";
            }
        }
        return $reasons;
    };

    $bestReasons = null;
    $closestRangeDistance = INF;
    foreach ($orderedCriteria as $criterion) {
        $reasons = $reasonsForCriterion($criterion);
        if (count($reasons) === 0) {
            return ['gwa' => $gwa, 'honor' => $criterion['honor_name'], 'eligible' => true, 'reasons' => []];
        }

        $min = (float)$criterion['minimum_gwa'];
        $max = (float)$criterion['maximum_gwa'];
        $rangeDistance = $gwa < $min ? $min - $gwa : ($gwa > $max ? $gwa - $max : 0.0);
        if ($rangeDistance < $closestRangeDistance
            || ($rangeDistance === $closestRangeDistance && count($reasons) < count($bestReasons ?? []))) {
            $closestRangeDistance = $rangeDistance;
            $bestReasons = $reasons;
        }
    }

    return ['gwa' => $gwa, 'honor' => null, 'eligible' => false, 'reasons' => $bestReasons];
}