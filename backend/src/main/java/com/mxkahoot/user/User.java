package com.mxkahoot.user;

import com.mxkahoot.common.entity.BaseEntity;
import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User extends BaseEntity {

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String displayName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.PLAYER;

    @Column(nullable = false)
    private boolean enabled = true;

    // Profile picture: a preset avatar path (/avatars/av-N.svg) or an uploaded
    // media URL. Null = fall back to the initial-letter avatar.
    @Column(name = "avatar_url")
    private String avatarUrl;

    protected User() {}

    public User(String email, String password, String displayName, Role role) {
        this.email = email;
        this.password = password;
        this.displayName = displayName;
        this.role = role;
    }

    public String getEmail() { return email; }

    public String getPassword() { return password; }

    public void setPassword(String password) { this.password = password; }

    public String getDisplayName() { return displayName; }

    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public Role getRole() { return role; }

    public void setRole(Role role) { this.role = role; }

    public boolean isEnabled() { return enabled; }

    public void setEnabled(boolean enabled) { this.enabled = enabled; }

    public String getAvatarUrl() { return avatarUrl; }

    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
}
