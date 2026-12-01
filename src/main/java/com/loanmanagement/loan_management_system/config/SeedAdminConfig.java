package com.loanmanagement.loan_management_system.config;

import com.loanmanagement.loan_management_system.entity.Role;
import com.loanmanagement.loan_management_system.entity.User;
import com.loanmanagement.loan_management_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class SeedAdminConfig {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner seedAdmin(
            @Value("${app.seed-admin.email}") String email,
            @Value("${app.seed-admin.password}") String password) {
        return args -> {
            if (userRepository.existsByRole(Role.ADMIN)) {
                return;
            }
            if (userRepository.existsByEmail(email)) {
                throw new IllegalStateException("Seed admin email is already used by a non-admin account");
            }
            if (password.length() < 8) {
                throw new IllegalStateException("Seed admin password must be at least 8 characters");
            }
            User admin = User.builder()
                    .fullName("SecureFlow Admin")
                    .email(email)
                    .password(passwordEncoder.encode(password))
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin);
        };
    }
}
