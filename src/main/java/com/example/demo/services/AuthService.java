
package com.example.demo.services;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.entity.JWTToken;
import com.example.demo.entity.Users;
import com.example.demo.repository.JWTTokenRepository;
import com.example.demo.repository.userRepository;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

@Service
public class AuthService {

    private final Key signingKey;
    private final userRepository userRepository;
    private final JWTTokenRepository jwtTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final long jwtExpiration;

    public AuthService(
            userRepository userRepository,
            JWTTokenRepository jwtTokenRepository,
            PasswordEncoder passwordEncoder,
            @Value("${jwt.secret}") String jwtSecret,
            @Value("${jwt.expiration:3600000}") long jwtExpiration) {

        if (jwtSecret == null ||
                jwtSecret.getBytes(StandardCharsets.UTF_8).length < 64) {
            throw new IllegalArgumentException(
                    "JWT secret must be at least 64 bytes long"
            );
        }

        if (jwtExpiration <= 0) {
            throw new IllegalArgumentException(
                    "JWT expiration must be greater than zero"
            );
        }

        this.userRepository = userRepository;
        this.jwtTokenRepository = jwtTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtExpiration = jwtExpiration;

        this.signingKey = Keys.hmacShaKeyFor(
                jwtSecret.getBytes(StandardCharsets.UTF_8)
        );
    }

    // AUTHENTICATE USER
    public Users authenticate(String username, String password) {

        Users user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("Invalid username or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        return user;
    }

    // GENERATE OR REUSE JWT
    public String generateToken(Users user) {

        JWTToken existingToken =
                jwtTokenRepository.findByUserId(user.getUser_id());

        if (existingToken != null) {

            boolean databaseTokenValid =
                    existingToken.getExpires_at().isAfter(LocalDateTime.now());

            if (databaseTokenValid &&
                    validateToken(existingToken.getToken())) {

                return existingToken.getToken();
            }

            jwtTokenRepository.delete(existingToken);
        }

        Instant issuedAt = Instant.now();
        Instant expiration = issuedAt.plusMillis(jwtExpiration);

        String token = Jwts.builder()
                .setSubject(user.getUsername())
                .claim("role", user.getRole().name())
                .setIssuedAt(Date.from(issuedAt))
                .setExpiration(Date.from(expiration))
                .signWith(signingKey, SignatureAlgorithm.HS512)
                .compact();

        saveToken(user, token, expiration);

        return token;
    }

    // SAVE TOKEN IN DATABASE
    private void saveToken(
            Users user,
            String token,
            Instant expiration) {

        JWTToken jwtToken = new JWTToken();

        jwtToken.setToken(token);
        jwtToken.setUser_id(user.getUser_id());
        jwtToken.setCreated_at(
                LocalDateTime.ofInstant(
                        Instant.now(),
                        ZoneId.systemDefault()
                )
        );

        jwtToken.setExpires_at(
                LocalDateTime.ofInstant(
                        expiration,
                        ZoneId.systemDefault()
                )
        );

        jwtTokenRepository.save(jwtToken);
    }

    // VALIDATE JWT
    public boolean validateToken(String token) {

        try {
            if (token == null || token.isBlank()) {
                return false;
            }

            // Verify signature and JWT expiration
            Jwts.parserBuilder()
                    .setSigningKey(signingKey)
                    .build()
                    .parseClaimsJws(token);

            // Check database session and expiration
            Optional<JWTToken> jwtToken =
                    jwtTokenRepository.findByToken(token);

            return jwtToken.isPresent()
                    && jwtToken.get().getExpires_at()
                            .isAfter(LocalDateTime.now());

        } catch (Exception e) {
            return false;
        }
    }

    // EXTRACT USERNAME
    public String extractUsername(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    // LOGOUT / REVOKE TOKEN
    public void logout(String token) {

        Optional<JWTToken> jwtToken =
                jwtTokenRepository.findByToken(token);

        jwtToken.ifPresent(jwtTokenRepository::delete);
    }
}
