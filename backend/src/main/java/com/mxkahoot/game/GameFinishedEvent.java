package com.mxkahoot.game;

import com.mxkahoot.game.model.GameSession;
import org.springframework.context.ApplicationEvent;

public class GameFinishedEvent extends ApplicationEvent {

    private final GameSession session;

    public GameFinishedEvent(GameSession session) {
        super(session);
        this.session = session;
    }

    public GameSession getSession() { return session; }
}
