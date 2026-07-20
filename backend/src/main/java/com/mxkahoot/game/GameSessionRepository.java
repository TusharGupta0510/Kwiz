package com.mxkahoot.game;

import com.mxkahoot.game.model.GameSession;
import org.springframework.data.repository.CrudRepository;

import java.util.Optional;

public interface GameSessionRepository extends CrudRepository<GameSession, String> {

    Optional<GameSession> findByPin(String pin);
}
