package com.mxkahoot.game;

import com.mxkahoot.game.dto.LeaderboardEntry;
import com.mxkahoot.game.model.GameSession;
import com.mxkahoot.game.model.PlayerSession;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class LeaderboardService {

    private static final int TOP_N = 5;

    public List<LeaderboardEntry> getTopN(GameSession session) {
        return getTopN(session, TOP_N);
    }

    public List<LeaderboardEntry> getTopN(GameSession session, int n) {
        var rank = new AtomicInteger(1);
        return session.getPlayers().values().stream()
                .filter(PlayerSession::isConnected)
                .sorted(Comparator.comparingLong(PlayerSession::getTotalScore).reversed())
                .limit(n)
                .map(p -> new LeaderboardEntry(
                        rank.getAndIncrement(),
                        p.getPlayerId(),
                        p.getNickname(),
                        p.getTotalScore()))
                .toList();
    }

    public int getRank(GameSession session, String playerId) {
        var rank = new AtomicInteger(1);
        for (var entry : getTopN(session, session.getPlayers().size())) {
            if (entry.playerId().equals(playerId)) return entry.rank();
            rank.incrementAndGet();
        }
        return rank.get();
    }
}
