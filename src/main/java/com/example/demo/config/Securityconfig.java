package com.example.demo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class Securityconfig {

    // Used by userService for password hashing
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Spring Security configuration
    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            // Disable CSRF because authentication is handled
            // using our JWT cookie + custom AuthenticationFilter
            .csrf(csrf -> csrf.disable())

            // CORS is handled by our AuthenticationFilter
            .cors(cors -> cors.disable())

            // IMPORTANT:
            // Our AuthenticationFilter handles authentication
            // and role checking.
            .authorizeHttpRequests(auth -> auth
                    .anyRequest().permitAll()
            )

            // Disable default Spring Security login
            .formLogin(form -> form.disable())

            // Disable HTTP Basic authentication
            .httpBasic(basic -> basic.disable());

        return http.build();
    }
}