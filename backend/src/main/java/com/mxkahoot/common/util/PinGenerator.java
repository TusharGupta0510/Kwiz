package com.mxkahoot.common.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
public class PinGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int PIN_LENGTH = 6;

    public String generate() {
        int bound = (int) Math.pow(10, PIN_LENGTH);
        int pin = RANDOM.nextInt(bound);
        return String.format("%0" + PIN_LENGTH + "d", pin);
    }
}
