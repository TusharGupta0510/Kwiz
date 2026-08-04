package com.mxkahoot.game.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record JoinGameRequest(
        @NotBlank @Pattern(regexp = "\\d{6}") String pin,
        @NotBlank @Size(min = 2, max = 30) String nickname,
        // Required for guest players; logged-in players' account email is used
        // instead (see GameRestController.join), so this may be blank for them.
        @Email @Size(max = 255) String email
) {}
