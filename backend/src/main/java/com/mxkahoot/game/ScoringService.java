package com.mxkahoot.game;

import org.springframework.stereotype.Service;

@Service
public class ScoringService {

    private static final long MAX_POINTS = 1000L;
    private static final long MIN_POINTS = 100L;

    /**
     * Speed-weighted scoring: full points for instant answer, minimum points at time limit.
     * Wrong answers always score 0.
     */
    public long calculate(boolean correct, long elapsedMs, int timeLimitSeconds) {
        if (!correct) return 0L;

        long timeLimitMs = timeLimitSeconds * 1000L;
        if (elapsedMs <= 0) return MAX_POINTS;
        if (elapsedMs >= timeLimitMs) return MIN_POINTS;

        double ratio = 1.0 - ((double) elapsedMs / timeLimitMs);
        return MIN_POINTS + Math.round(ratio * (MAX_POINTS - MIN_POINTS));
    }
}
