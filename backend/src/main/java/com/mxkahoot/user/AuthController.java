package com.mxkahoot.user;

import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.security.JwtTokenProvider;
import com.mxkahoot.security.UserPrincipal;
import com.mxkahoot.user.dto.AuthResponse;
import com.mxkahoot.user.dto.LoginRequest;
import com.mxkahoot.user.dto.RegisterRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Auth", description = "Register and login")
public class AuthController extends BaseController {

    private final UserService userService;
    private final AuthenticationManager authManager;
    private final JwtTokenProvider tokenProvider;

    public AuthController(UserService userService,
                          AuthenticationManager authManager,
                          JwtTokenProvider tokenProvider) {
        this.userService = userService;
        this.authManager = authManager;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new user")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        var user = userService.register(request);
        var principal = UserPrincipal.from(user);
        var token = tokenProvider.generate(principal);
        return created(AuthResponse.of(token, user));
    }

    @PostMapping("/login")
    @Operation(summary = "Login and receive JWT")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        Authentication auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        var principal = (UserPrincipal) auth.getPrincipal();
        var user = userService.findByEmail(principal.getUsername());
        var token = tokenProvider.generate(principal);
        return ok(AuthResponse.of(token, user));
    }
}
