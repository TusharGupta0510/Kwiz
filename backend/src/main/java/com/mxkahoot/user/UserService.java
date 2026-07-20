package com.mxkahoot.user;

import com.mxkahoot.common.exception.ResourceNotFoundException;
import com.mxkahoot.common.service.BaseService;
import com.mxkahoot.user.dto.RegisterRequest;
import com.mxkahoot.user.dto.UserProfileDto;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mxkahoot.security.UserPrincipal;

import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class UserService extends BaseService<User, UserRepository> implements UserDetailsService {

    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository repository, PasswordEncoder passwordEncoder) {
        super(repository);
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(RegisterRequest request) {
        if (repository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already registered: " + request.email());
        }
        var user = new User(
                request.email(),
                passwordEncoder.encode(request.password()),
                request.displayName(),
                Role.CREATOR
        );
        return repository.save(user);
    }

    public User findByEmail(String email) {
        return repository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    public UserProfileDto getProfile(UUID id) {
        return UserProfileDto.from(findById(id));
    }

    @Transactional
    public UserProfileDto updateDisplayName(UUID id, String displayName) {
        var user = findById(id);
        user.setDisplayName(displayName);
        return UserProfileDto.from(repository.save(user));
    }

    // UserDetailsService — used by JwtAuthFilter (loads by UUID string)
    @Override
    public UserDetails loadUserByUsername(String idOrEmail) throws UsernameNotFoundException {
        try {
            UUID id = UUID.fromString(idOrEmail);
            return UserPrincipal.from(findById(id));
        } catch (IllegalArgumentException ex) {
            return UserPrincipal.from(findByEmail(idOrEmail));
        }
    }

    @Override
    protected String getEntityName() { return "User"; }
}
